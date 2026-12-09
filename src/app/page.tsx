"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import {
  daysInMonthUTC,
  generateMonthlyObligations,
} from "@/lib/business-days";
import { calculateRiskOverallProgress } from "@/lib/risk-calculations";
import { TimelineGantt } from "@/components/dashboard/TimelineGantt";
import { cn, formatDateBR, MONTH_NAMES_PT } from "@/lib/utils";
import type { TaskInstance } from "@/lib/types";

export default function DashboardPage() {
  const { data, toggleTaskComplete } = useSaci();

  const now = useMemo(() => new Date(), []);
  const todayISO = now.toISOString().slice(0, 10);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [periodView, setPeriodView] = useState<"month" | "quarter" | "year">("month");
  const [selectedSector, setSelectedSector] = useState<string>("TODOS");
  const [evidenceModalTask, setEvidenceModalTask] = useState<TaskInstance | null>(null);
  const [evidenceInput, setEvidenceInput] = useState("");

  const { rangeStartISO, rangeEndISO, allTasksInRange } = useMemo(() => {
    if (!data) {
      return {
        rangeStartISO: `${currentYear}-${String(currentMonth).padStart(2, "0")}-01`,
        rangeEndISO: `${currentYear}-${String(currentMonth).padStart(2, "0")}-28`,
        allTasksInRange: [] as TaskInstance[],
      };
    }

    let months: number[] = [currentMonth];
    if (periodView === "quarter") {
      const qStart = Math.floor((currentMonth - 1) / 3) * 3 + 1;
      months = [qStart, qStart + 1, qStart + 2];
    } else if (periodView === "year") {
      months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    }

    const startISO = `${currentYear}-${String(months[0]).padStart(2, "0")}-01`;
    const lastM = months[months.length - 1];
    const endISO = `${currentYear}-${String(lastM).padStart(2, "0")}-${String(
      daysInMonthUTC(currentYear, lastM)
    ).padStart(2, "0")}`;

    const generated: TaskInstance[] = [];
    for (const m of months) {
      generated.push(
        ...generateMonthlyObligations(
          data.taskTemplates,
          currentYear,
          m,
          data.holidays,
          data.taskInstances
        )
      );
    }

    const manual = data.taskInstances.filter(
      (t) =>
        !t.template_id &&
        t.status !== "cancelada" &&
        t.due_date >= startISO &&
        t.due_date <= endISO
    );

    const combined = [...generated, ...manual];
    const filteredBySector =
      selectedSector === "TODOS"
        ? combined
        : combined.filter((t) => (t.sector_sigla ?? "").includes(selectedSector));

    return {
      rangeStartISO: startISO,
      rangeEndISO: endISO,
      allTasksInRange: filteredBySector,
    };
  }, [data, currentYear, currentMonth, periodView, selectedSector]);

  const currentMonthTasks = useMemo(() => {
    if (!data) return [];
    const generated = generateMonthlyObligations(
      data.taskTemplates,
      currentYear,
      currentMonth,
      data.holidays,
      data.taskInstances
    );
    const manual = data.taskInstances.filter(
      (t) => !t.template_id && t.status !== "cancelada"
    );
    return [...generated, ...manual];
  }, [data, currentYear, currentMonth]);

  const overdueTasks = useMemo(
    () =>
      currentMonthTasks.filter(
        (t) =>
          t.status !== "concluida" &&
          t.status !== "cancelada" &&
          t.due_date < todayISO
      ),
    [currentMonthTasks, todayISO]
  );

  const upcoming7DaysTasks = useMemo(() => {
    const plus7 = new Date(now.getTime() + 7 * 86400000).toISOString().slice(0, 10);
    return currentMonthTasks
      .filter(
        (t) =>
          t.status !== "concluida" &&
          t.status !== "cancelada" &&
          t.due_date >= todayISO &&
          t.due_date <= plus7
      )
      .sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [currentMonthTasks, todayISO, now]);

  const priorityQueue = useMemo(() => {
    return [...overdueTasks, ...upcoming7DaysTasks]
      .sort((a, b) => a.due_date.localeCompare(b.due_date))
      .slice(0, 8);
  }, [overdueTasks, upcoming7DaysTasks]);

  const dailyChecklist = useMemo(() => {
    if (!data) return [];
    const periodKey = `daily-${todayISO}`;
    return data.taskTemplates
      .filter((t) => t.active && t.kind === "rotina_checklist" && t.recurrence_type === "daily")
      .map((tpl) => {
        const existing = data.taskInstances.find(
          (i) => i.template_id === tpl.id && i.period_key === `${periodKey}-tpl-${tpl.id}`
        );
        if (existing) {
          return {
            ...existing,
            title: tpl.title,
            description: tpl.description,
            system_name: tpl.system_name,
            sector_sigla: tpl.sector_sigla,
            destination: tpl.destination,
          };
        }
        return {
          id: -tpl.id,
          organization_id: tpl.organization_id,
          template_id: tpl.id,
          title: tpl.title,
          description: tpl.description,
          kind: tpl.kind,
          system_name: tpl.system_name,
          due_date: todayISO,
          start_date: todayISO,
          period_key: `${periodKey}-tpl-${tpl.id}`,
          status: "pendente" as const,
          priority: tpl.priority,
          sector_sigla: tpl.sector_sigla,
          destination: tpl.destination,
        };
      });
  }, [data, todayISO]);

  const pcmProgress = useMemo(() => {
    if (!data || data.pcmDocuments.length === 0) return { ok: 0, total: 0, pct: 0 };
    const total = data.pcmDocuments.length;
    const ok = data.pcmDocuments.filter((doc) => {
      const st = data.pcmMonthlyStatuses.find(
        (s) => s.document_id === doc.id && s.year === currentYear && s.month === currentMonth
      );
      return st?.status === "ok" || st?.status === "na";
    }).length;
    return { ok, total, pct: Math.round((ok / total) * 100) };
  }, [data, currentYear, currentMonth]);

  const riskProgressAvg = useMemo(() => {
    if (!data || data.risks.length === 0) return 0;
    const vals = data.risks.map((r) => {
      const plans = data.riskActionPlans
        .filter((p) => p.risk_id === r.id)
        .map((p) => ({
          ...p,
          items: data.riskActionItems.filter((it) => it.plan_id === p.id),
        }));
      return calculateRiskOverallProgress(plans);
    });
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [data]);

  if (!data) return null;

  const dailyDoneCount = dailyChecklist.filter((d) => d.status === "concluida").length;

  return (
    <div className="space-y-5">
      {/* Barra de filtros superiores + Boas-vindas rápida */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs sm:px-5">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Visão Geral — {data.organization.sigla} ({MONTH_NAMES_PT[currentMonth - 1]} / {currentYear})
          </p>
          <p className="text-xs text-slate-500">
            Tudo o que precisa ser feito e seus respectivos prazos em dias úteis e datas fixas.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <select
            aria-label="Filtrar por setor"
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 focus:border-[#1867D2] focus:outline-none sm:h-9 sm:w-auto"
          >
            <option value="TODOS">Todos os Setores</option>
            {data.sectors.map((s) => (
              <option key={s.id} value={s.sigla}>
                {s.sigla} — {s.nome.slice(0, 26)}
              </option>
            ))}
          </select>

          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
            {(
              [
                { id: "month", label: "Mês Atual" },
                { id: "quarter", label: "Trimestre" },
                { id: "year", label: "Ano" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriodView(opt.id)}
                className={cn(
                  "rounded-md px-3 py-1.5 transition",
                  periodView === opt.id
                    ? "bg-[#1867D2] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards de KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Link
          href="/tarefas"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-red-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Atrasadas</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">{overdueTasks.length}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">Ação imediata requerida</p>
        </Link>

        <Link
          href="/tarefas"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Próximos 7 dias</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{upcoming7DaysTasks.length}</p>
          <p className="mt-0.5 text-[11px] text-slate-500">Obrigações na janela semanal</p>
        </Link>

        <Link
          href="/pcm"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">PCM do Mês</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1867D2]">
              <FileCheck2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#00277A]">
            {pcmProgress.ok}/{pcmProgress.total}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {pcmProgress.pct}% dos anexos OK
          </p>
        </Link>

        <Link
          href="/inventarios"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Checklist Hoje</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ClipboardList className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {dailyDoneCount}/{dailyChecklist.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Sistemas verificados hoje</p>
        </Link>

        <Link
          href="/riscos"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Riscos GPAER</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#00277A]">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{riskProgressAvg}%</p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {data.risks.length} eventos monitorados
          </p>
        </Link>
      </div>

      {/* Gráfico Principal Cronograma Gantt (igual ao COMPRAER image.png) */}
      <TimelineGantt
        tasks={allTasksInRange}
        rangeStartISO={rangeStartISO}
        rangeEndISO={rangeEndISO}
        todayISO={todayISO}
        title={`Cronograma de Controles e Prazos — ${
          periodView === "month"
            ? MONTH_NAMES_PT[currentMonth - 1]
            : periodView === "quarter"
              ? "Trimestre Atual"
              : `Ano ${currentYear}`
        }`}
        onSelectTask={(task) => {
          setEvidenceModalTask(task);
          setEvidenceInput(task.evidence_ref ?? "");
        }}
      />

      {/* Grade inferior: Fila de Ação Prioritária + Checklist Diário do ACI */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* O que fazer agora */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-7 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                O que precisa ser feito agora
              </h2>
              <p className="text-xs text-slate-500">
                Obrigações atrasadas e com vencimento nos próximos 7 dias
              </p>
            </div>
            <Link
              href="/tarefas"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1867D2] hover:underline"
            >
              Gerenciar todas <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {priorityQueue.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                Nenhuma pendência crítica ou nos próximos 7 dias!
              </div>
            ) : (
              priorityQueue.map((task) => {
                const isOverdue = task.due_date < todayISO;
                const isToday = task.due_date === todayISO;
                return (
                  <div
                    key={task.period_key ?? task.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => void toggleTaskComplete(task)}
                        title="Marcar como concluída"
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 text-transparent transition hover:border-[#1867D2] hover:bg-blue-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {task.title}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <span className="font-semibold text-[#00277A]">
                            {task.sector_sigla ?? "ACI"}
                          </span>
                          {task.destination && <span>→ {task.destination}</span>}
                          {task.article_reference && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5">
                              {task.article_reference}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          isOverdue
                            ? "bg-red-100 text-red-700"
                            : isToday
                              ? "bg-amber-100 text-amber-800"
                              : "bg-blue-50 text-[#1867D2]"
                        )}
                      >
                        {isOverdue
                          ? `Atrasada (${formatDateBR(task.due_date)})`
                          : isToday
                            ? "Vence Hoje"
                            : formatDateBR(task.due_date)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Checklist Diário P-ACI-01 */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-5 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Checklist Diário dos Sistemas
              </h2>
              <p className="text-xs text-slate-500">
                P-ACI-01 • Ciclo de hoje ({formatDateBR(todayISO)})
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#00277A]">
              {dailyChecklist.length > 0
                ? Math.round((dailyDoneCount / dailyChecklist.length) * 100)
                : 0}
              %
            </span>
          </div>

          <div className="space-y-2">
            {dailyChecklist.map((item) => {
              const done = item.status === "concluida";
              return (
                <label
                  key={item.period_key ?? item.id}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition",
                    done
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => void toggleTaskComplete(item)}
                      className="h-4 w-4 rounded border-slate-300 text-[#1867D2]"
                    />
                    <span
                      className={cn(
                        "truncate text-xs font-medium",
                        done ? "text-slate-400 line-through" : "text-slate-700"
                      )}
                    >
                      {item.title}
                    </span>
                  </div>
                  <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                    {item.system_name ?? "Rotina"}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Card resumo dos alertas especiais */}
          <div className="mt-4 flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50/60 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-[#00277A]">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                <strong>{data.inventories.filter((i) => !i.archived).length}</strong> inventários e{" "}
                <strong>{data.specialProcesses.filter((p) => p.status !== "concluido").length}</strong> processos em aberto
              </span>
            </div>
            <Link href="/processos" className="font-semibold text-[#1867D2] hover:underline">
              Abrir
            </Link>
          </div>
        </section>
      </div>

      {/* Modal rápido ao clicar em uma barra do cronograma */}
      {evidenceModalTask && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEvidenceModalTask(null);
          }}
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-800">
              {evidenceModalTask.title}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Setor: <strong>{evidenceModalTask.sector_sigla ?? "ACI"}</strong> • Vencimento:{" "}
              <strong>{formatDateBR(evidenceModalTask.due_date)}</strong>
            </p>
            {evidenceModalTask.description && (
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                {evidenceModalTask.description}
              </p>
            )}

            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Evidência / NUP SIGADAER / Subprocesso SILOMS (opcional)
              </label>
              <input
                type="text"
                value={evidenceInput}
                onChange={(e) => setEvidenceInput(e.target.value)}
                placeholder="Ex: Subprocesso 3416 / E-mail enviado"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEvidenceModalTask(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={async () => {
                  await toggleTaskComplete(evidenceModalTask, evidenceInput || undefined);
                  setEvidenceModalTask(null);
                }}
                className={cn(
                  "rounded-lg px-4 py-2 text-xs font-semibold text-white",
                  evidenceModalTask.status === "concluida"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-[#1867D2] hover:bg-[#1455B0]"
                )}
              >
                {evidenceModalTask.status === "concluida"
                  ? "Reabrir Obrigação"
                  : "Concluir Obrigação"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
