"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSignature,
  Plus,
  Search,
  Trash2,
  Wallet,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { generateMonthlyObligations, getRecurrenceLabel } from "@/lib/business-days";
import { Pagination } from "@/components/ui/Pagination";
import { Modal } from "@/components/ui/Modal";
import { cn, formatDateBR, MONTH_NAMES_PT } from "@/lib/utils";
import type {
  RecurrenceType,
  TaskInstance,
  TaskKind,
  TaskPriority,
  TaskStatus,
} from "@/lib/types";

export default function TarefasPage() {
  const {
    data,
    toggleTaskComplete,
    updateTaskStatus,
    createManualTask,
    deleteTaskInstance,
    upsertTaskTemplate,
    deleteTaskTemplate,
    upsertSpecialProcess,
  } = useSaci();

  const now = new Date();
  const todayISO = now.toISOString().slice(0, 10);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [tab, setTab] = useState<"obrigações" | "checklist" | "regras" | "despachos" | "rap">(
    "obrigações"
  );
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState("TODOS");
  const [statusFilter, setStatusFilter] = useState<"TODOS" | "abertas" | "concluida" | "atrasada">(
    "TODOS"
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal Nova Tarefa Avulsa / Recorrente
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [newTaskMode, setNewTaskMode] = useState<"avulsa" | "recorrente">("avulsa");
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tDueDate, setTDueDate] = useState(todayISO);
  const [tStartDate, setTStartDate] = useState(todayISO);
  const [tSector, setTSector] = useState("ACI");
  const [tDest, setTDest] = useState("IPEV");
  const [tSystem, setTSystem] = useState("SILOMS");
  const [tPriority, setTPriority] = useState<TaskPriority>("alta");
  const [tLegId, setTLegId] = useState<string>("");
  const [tSubId, setTSubId] = useState<string>("");
  const [tArticle, setTArticle] = useState("");
  const [tRecurrence, setTRecurrence] = useState<RecurrenceType>("monthly_business_day");
  const [tDayValue, setTDayValue] = useState(2);

  // Quick Despacho P-ACI-10 / RAP P-ACI-15
  const [despachoTitle, setDespachoTitle] = useState("");
  const [despachoDocRef, setDespachoDocRef] = useState("");
  const [rapTitle, setRapTitle] = useState("");
  const [rapNotes, setRapNotes] = useState("");

  const monthlyTasks = useMemo(() => {
    if (!data) return [];
    const generated = generateMonthlyObligations(
      data.taskTemplates,
      currentYear,
      currentMonth,
      data.holidays,
      data.taskInstances
    );
    const manual = data.taskInstances.filter((t) => !t.template_id);
    return [...generated, ...manual].sort((a, b) => a.due_date.localeCompare(b.due_date));
  }, [data, currentYear, currentMonth]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return monthlyTasks.filter((t) => {
      if (sectorFilter !== "TODOS" && !(t.sector_sigla ?? "").includes(sectorFilter)) {
        return false;
      }
      const isDone = t.status === "concluida";
      const isOverdue = !isDone && t.due_date < todayISO;
      if (statusFilter === "abertas" && isDone) return false;
      if (statusFilter === "concluida" && !isDone) return false;
      if (statusFilter === "atrasada" && !isOverdue) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !(t.sector_sigla ?? "").toLowerCase().includes(q) &&
        !(t.article_reference ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [monthlyTasks, sectorFilter, statusFilter, search, todayISO]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedTasks = filteredTasks.slice((safePage - 1) * pageSize, safePage * pageSize);

  const checklistGroups = useMemo(() => {
    if (!data) return { daily: [], weekly: [], monthly: [], annual: [] };
    const dailyPeriod = `daily-${todayISO}`;
    const ym = `${currentYear}-${String(currentMonth).padStart(2, "0")}`;
    const mapTpl = (tpl: (typeof data.taskTemplates)[number], pk: string): TaskInstance => {
      const existing = data.taskInstances.find(
        (i) => i.template_id === tpl.id && i.period_key === pk
      );
      if (existing) return existing;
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
        period_key: pk,
        status: "pendente",
        priority: tpl.priority,
        sector_sigla: tpl.sector_sigla,
        destination: tpl.destination,
        article_reference: tpl.article_reference,
      };
    };

    const chkTpls = data.taskTemplates.filter((t) => t.kind === "rotina_checklist" && t.active);
    return {
      daily: chkTpls
        .filter((t) => t.recurrence_type === "daily")
        .map((t) => mapTpl(t, `${dailyPeriod}-tpl-${t.id}`)),
      weekly: chkTpls
        .filter((t) => t.recurrence_type === "weekly")
        .map((t) => mapTpl(t, `${ym}-wk-tpl-${t.id}`)),
      monthly: chkTpls
        .filter(
          (t) =>
            t.recurrence_type === "monthly_business_day" ||
            t.recurrence_type === "monthly_fixed_day"
        )
        .map((t) => mapTpl(t, `${ym}-tpl-${t.id}`)),
      annual: chkTpls
        .filter((t) => t.recurrence_type === "annual")
        .map((t) => mapTpl(t, `${currentYear}-tpl-${t.id}`)),
    };
  }, [data, todayISO, currentYear, currentMonth]);

  if (!data) return null;

  const legMap = new Map(data.legislations.map((l) => [l.id, l]));
  const despachos = data.specialProcesses.filter((p) => p.process_type === "despacho_diretor");
  const raps = data.specialProcesses.filter((p) => p.process_type === "restos_pagar");

  async function handleSaveNewTask(e: React.FormEvent) {
    e.preventDefault();
    if (!tTitle.trim()) return;
    if (newTaskMode === "avulsa") {
      await createManualTask({
        title: tTitle.trim(),
        description: tDesc.trim() || null,
        kind: "avulsa" as TaskKind,
        system_name: tSystem.trim() || null,
        due_date: tDueDate,
        start_date: tStartDate || tDueDate,
        status: "pendente",
        priority: tPriority,
        sector_sigla: tSector,
        destination: tDest,
        subject_id: tSubId ? Number(tSubId) : null,
        legislation_id: tLegId ? Number(tLegId) : null,
        article_reference: tArticle.trim() || null,
      });
    } else {
      await upsertTaskTemplate({
        title: tTitle.trim(),
        description: tDesc.trim() || null,
        kind: "obrigacao_recorrente",
        system_name: tSystem.trim() || null,
        recurrence_type: tRecurrence,
        day_value: tDayValue,
        sector_sigla: tSector,
        destination: tDest,
        priority: tPriority,
        subject_id: tSubId ? Number(tSubId) : null,
        legislation_id: tLegId ? Number(tLegId) : null,
        article_reference: tArticle.trim() || null,
        active: true,
      });
    }
    setTTitle("");
    setTDesc("");
    setTArticle("");
    setTaskModalOpen(false);
  }

  return (
    <div className="space-y-5">
      {/* Barra de abas e botão principal */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "obrigações", label: "Obrigações do Mês", icon: Clock },
            { id: "checklist", label: "Checklist de Sistemas", icon: ClipboardCheck },
            { id: "regras", label: "Regras Recorrentes", icon: CheckCircle2 },
            { id: "despachos", label: "Despachos Diretor (P-ACI-10)", icon: FileSignature },
            { id: "rap", label: "Restos a Pagar (P-ACI-15)", icon: Wallet },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  tab === item.id
                    ? "bg-[#1867D2] text-white shadow-xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setTaskModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#001C59]"
        >
          <Plus className="h-4 w-4" />
          Nova Tarefa / Obrigação
        </button>
      </div>

      {/* TAB 1: Obrigações do Mês */}
      {tab === "obrigações" && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Obrigações e Demandas — {MONTH_NAMES_PT[currentMonth - 1]} / {currentYear}
              </h2>
              <p className="text-xs text-slate-500">
                Prazos calculados automaticamente considerando dias úteis e feriados da OM.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filtrar tarefa..."
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs focus:border-[#1867D2] focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={sectorFilter}
                onChange={(e) => {
                  setSectorFilter(e.target.value);
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700"
              >
                <option value="TODOS">Todos Setores</option>
                {data.sectors.map((s) => (
                  <option key={s.id} value={s.sigla}>
                    {s.sigla}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as typeof statusFilter);
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700"
              >
                <option value="TODOS">Todos Status</option>
                <option value="abertas">Em aberto</option>
                <option value="atrasada">Atrasadas</option>
                <option value="concluida">Concluídas</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Tarefa / Obrigação</th>
                  <th className="px-3 py-3">Setor / Destino</th>
                  <th className="px-3 py-3">Embasamento</th>
                  <th className="px-3 py-3">Vencimento</th>
                  <th className="px-3 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedTasks.map((t) => {
                  const isDone = t.status === "concluida";
                  const isOverdue = !isDone && t.due_date < todayISO;
                  const leg = t.legislation_id ? legMap.get(t.legislation_id) : undefined;
                  return (
                    <tr key={t.period_key ?? t.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3">
                        <select
                          aria-label={`Status de ${t.title}`}
                          value={isOverdue && t.status === "pendente" ? "atrasada" : t.status}
                          onChange={(e) =>
                            void updateTaskStatus(t, e.target.value as TaskStatus)
                          }
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold focus:outline-none",
                            isDone
                              ? "bg-emerald-100 text-emerald-700"
                              : isOverdue
                                ? "bg-red-100 text-red-700"
                                : t.status === "em_andamento"
                                  ? "bg-blue-100 text-[#1867D2]"
                                  : "bg-slate-100 text-slate-700"
                          )}
                        >
                          <option value="pendente">Pendente</option>
                          <option value="em_andamento">Em andamento</option>
                          <option value="concluida">Concluída</option>
                          <option value="atrasada">Atrasada</option>
                        </select>
                      </td>
                      <td className="px-3 py-3">
                        <p
                          className={cn(
                            "font-semibold text-slate-800",
                            isDone && "text-slate-400 line-through"
                          )}
                        >
                          {t.title}
                        </p>
                        {t.description && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                            {t.description}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-semibold text-[#00277A]">
                          {t.sector_sigla ?? "ACI"}
                        </span>
                        {t.destination && (
                          <span className="block text-[11px] text-slate-500">
                            → {t.destination}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {leg && (
                          <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 font-semibold text-[#1867D2]">
                            {leg.code}
                          </span>
                        )}
                        {t.article_reference && (
                          <span className="mt-0.5 block text-[11px] text-slate-500">
                            {t.article_reference}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap font-medium text-slate-700">
                        {formatDateBR(t.due_date)}
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void toggleTaskComplete(t)}
                          className={cn(
                            "mr-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition",
                            isDone
                              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              : "bg-[#1867D2] text-white hover:bg-[#1455B0]"
                          )}
                        >
                          {isDone ? "Reabrir" : "Concluir"}
                        </button>
                        {t.id > 0 && !t.template_id && (
                          <button
                            type="button"
                            onClick={() => void deleteTaskInstance(t.id)}
                            title="Excluir demanda"
                            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            totalItems={filteredTasks.length}
            currentPage={safePage}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </section>
      )}

      {/* TAB 2: Checklist de Sistemas (Diário / Semanal / Mensal / Anual) */}
      {tab === "checklist" && (
        <div className="grid gap-5 md:grid-cols-2">
          {(
            [
              {
                key: "daily",
                title: "Verificações Diárias (P-ACI-01)",
                subtitle: `Ciclo de hoje: ${formatDateBR(todayISO)}`,
                items: checklistGroups.daily,
              },
              {
                key: "weekly",
                title: "Verificações Semanais",
                subtitle: "SIAFI Web, e-PAG SILOMS, Itens Financeiros",
                items: checklistGroups.weekly,
              },
              {
                key: "monthly",
                title: "Rotinas Mensais de Sistemas",
                subtitle: "DGC, Rol de Agentes, GPAER e REGCONFOP (Dia 5)",
                items: checklistGroups.monthly,
              },
              {
                key: "annual",
                title: "Verificações Anuais",
                subtitle: "Publicação autorização Declaração de Bens e Rendas (Julho)",
                items: checklistGroups.annual,
              },
            ] as const
          ).map((grp) => {
            const done = grp.items.filter((i) => i.status === "concluida").length;
            return (
              <section
                key={grp.key}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{grp.title}</h3>
                    <p className="text-[11px] text-slate-500">{grp.subtitle}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#00277A]">
                    {done}/{grp.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {grp.items.map((item) => {
                    const checked = item.status === "concluida";
                    return (
                      <label
                        key={item.period_key ?? item.id}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition",
                          checked
                            ? "border-emerald-200 bg-emerald-50/50"
                            : "border-slate-200 hover:bg-slate-50"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => void toggleTaskComplete(item)}
                            className="h-4 w-4 rounded border-slate-300 text-[#1867D2]"
                          />
                          <div>
                            <p
                              className={cn(
                                "text-xs font-medium",
                                checked ? "text-slate-400 line-through" : "text-slate-800"
                              )}
                            >
                              {item.title}
                            </p>
                            {item.article_reference && (
                              <span className="text-[10px] text-slate-500">
                                {item.article_reference}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {item.system_name}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* TAB 3: Regras Recorrentes */}
      {tab === "regras" && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-slate-800">
            Regras de Obrigações Recorrentes Cadastradas ({data.taskTemplates.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {data.taskTemplates.map((tpl) => (
              <div key={tpl.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-xs font-semibold text-slate-800">{tpl.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Regra: <strong>{getRecurrenceLabel(tpl)}</strong> • Setor:{" "}
                    <strong>{tpl.sector_sigla ?? "ACI"}</strong> • POP:{" "}
                    <strong>{tpl.procedure_code ?? "—"}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void upsertTaskTemplate({
                        ...tpl,
                        active: !tpl.active,
                      })
                    }
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                      tpl.active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    )}
                  >
                    {tpl.active ? "Ativa" : "Pausada"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteTaskTemplate(tpl.id)}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: Despachos com o Diretor (P-ACI-10) */}
      {tab === "despachos" && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-800">
              Despachos de Documentos com o Ordenador de Despesas (P-ACI-10)
            </h2>
            <p className="text-xs text-slate-500">
              Controle de documentos conferidos no SILOMS (Para Assinatura / Na Unidade) e enviados na Nuvem do IPEV + grupo de despacho.
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!despachoTitle.trim()) return;
              await upsertSpecialProcess({
                process_type: "despacho_diretor",
                title: despachoTitle.trim(),
                reference_code: despachoDocRef.trim() || null,
                sector_sigla: "ACI",
                responsible_name: `${data.profile.posto_graduacao} ${data.profile.nome_guerra}`,
                status: "em_andamento",
                start_date: todayISO,
                steps_json: [
                  { title: "Conferido no SILOMS pelo Controle Interno", done: true },
                  { title: "Inserido no formulário de despacho (PDF na Nuvem)", done: false },
                  { title: "Notificado ao Ordenador de Despesas / Vice-Diretor", done: false },
                  { title: "Confirmada assinatura no SILOMS e avanço do fluxo", done: false },
                ],
              });
              setDespachoTitle("");
              setDespachoDocRef("");
            }}
            className="mb-5 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
          >
            <input
              type="text"
              required
              value={despachoTitle}
              onChange={(e) => setDespachoTitle(e.target.value)}
              placeholder="Descrição do Lote de Despacho (ex: Faturas e Empenhos 08/12)"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#1867D2] focus:outline-none"
            />
            <input
              type="text"
              value={despachoDocRef}
              onChange={(e) => setDespachoDocRef(e.target.value)}
              placeholder="Qtd docs / Subprocessos SILOMS"
              className="w-56 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#1867D2] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455B0]"
            >
              Registrar Despacho
            </button>
          </form>

          <div className="space-y-3">
            {despachos.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Nenhum lote de despacho registrado ainda. Use o formulário acima conforme o P-ACI-10.
              </p>
            ) : (
              despachos.map((dp) => (
                <div key={dp.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{dp.title}</p>
                      <p className="text-xs text-slate-500">
                        Ref: {dp.reference_code ?? "SILOMS"} • Data: {formatDateBR(dp.start_date)}
                      </p>
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1867D2]">
                      {dp.status}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {dp.steps_json.map((st, idx) => (
                      <label
                        key={idx}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={st.done}
                          onChange={() => {
                            const nextSteps = dp.steps_json.map((s, sIdx) =>
                              sIdx === idx ? { ...s, done: !s.done } : s
                            );
                            const allDone = nextSteps.every((s) => s.done);
                            void upsertSpecialProcess({
                              ...dp,
                              steps_json: nextSteps,
                              status: allDone ? "concluido" : "em_andamento",
                            });
                          }}
                        />
                        <span className={st.done ? "text-slate-400 line-through" : "text-slate-700"}>
                          {st.title}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 5: Restos a Pagar (P-ACI-15) */}
      {tab === "rap" && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-800">
              Acompanhamento de Restos a Pagar (P-ACI-15)
            </h2>
            <p className="text-xs text-slate-500">
              Monitoramento semanal junto à CFO-X dos saldos de RAP Processados e Não Processados (TG, Portal da Transparência e SILOMS).
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!rapTitle.trim()) return;
              await upsertSpecialProcess({
                process_type: "restos_pagar",
                title: rapTitle.trim(),
                sector_sigla: "CFO-X",
                status: "em_andamento",
                start_date: todayISO,
                notes: rapNotes.trim() || null,
                steps_json: [
                  { title: "Consultar saldos no Tesouro Gerencial / SILOMS", done: true },
                  { title: "Cobrar fornecedor para agilizar entrega/liquidação", done: false },
                ],
              });
              setRapTitle("");
              setRapNotes("");
            }}
            className="mb-5 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
          >
            <input
              type="text"
              required
              value={rapTitle}
              onChange={(e) => setRapTitle(e.target.value)}
              placeholder="Nota de Empenho / Fornecedor em RAP (ex: 2025NE000123 — Empresa X)"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#1867D2] focus:outline-none"
            />
            <input
              type="text"
              value={rapNotes}
              onChange={(e) => setRapNotes(e.target.value)}
              placeholder="Valor / Previsão de entrega"
              className="w-60 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#1867D2] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455B0]"
            >
              Adicionar RAP
            </button>
          </form>

          <div className="space-y-2">
            {raps.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Nenhum empenho em Restos a Pagar registrado para acompanhamento semanal.
              </p>
            ) : (
              raps.map((rp) => (
                <div
                  key={rp.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-800">{rp.title}</p>
                    <p className="text-slate-500">{rp.notes ?? "Acompanhamento com CFO-X"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void upsertSpecialProcess({
                        ...rp,
                        status: rp.status === "concluido" ? "em_andamento" : "concluido",
                      })
                    }
                    className={cn(
                      "rounded-lg px-3 py-1.5 font-semibold",
                      rp.status === "concluido"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-blue-50 text-[#1867D2]"
                    )}
                  >
                    {rp.status === "concluido" ? "Liquidado / Concluído" : "Marcar Liquidado"}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Modal Nova Tarefa / Obrigação */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Nova Tarefa ou Obrigação Recorrente"
        subtitle="Cadastre uma demanda pontual ou uma nova regra automática de calendário."
      >
        <form onSubmit={handleSaveNewTask} className="space-y-4">
          <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setNewTaskMode("avulsa")}
              className={cn(
                "flex-1 rounded-md py-1.5",
                newTaskMode === "avulsa" ? "bg-white text-[#00277A] shadow-xs" : "text-slate-600"
              )}
            >
              Tarefa Pontual (Avulsa)
            </button>
            <button
              type="button"
              onClick={() => setNewTaskMode("recorrente")}
              className={cn(
                "flex-1 rounded-md py-1.5",
                newTaskMode === "recorrente"
                  ? "bg-white text-[#00277A] shadow-xs"
                  : "text-slate-600"
              )}
            >
              Regra Recorrente
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Título</label>
            <input
              type="text"
              required
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              placeholder="Ex: Conferir prestação de contas extraordinária"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Descrição / Detalhes
            </label>
            <textarea
              rows={2}
              value={tDesc}
              onChange={(e) => setTDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Setor</label>
              <select
                value={tSector}
                onChange={(e) => setTSector(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {data.sectors.map((s) => (
                  <option key={s.id} value={s.sigla}>
                    {s.sigla}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Destino</label>
              <input
                type="text"
                value={tDest}
                onChange={(e) => setTDest(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Prioridade</label>
              <select
                value={tPriority}
                onChange={(e) => setTPriority(e.target.value as TaskPriority)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
                <option value="critica">Crítica</option>
              </select>
            </div>
          </div>

          {newTaskMode === "avulsa" ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Data Início
                </label>
                <input
                  type="date"
                  value={tStartDate}
                  onChange={(e) => setTStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Vencimento
                </label>
                <input
                  type="date"
                  required
                  value={tDueDate}
                  onChange={(e) => setTDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Sistema</label>
                <input
                  type="text"
                  value={tSystem}
                  onChange={(e) => setTSystem(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Regra de Recorrência
                </label>
                <select
                  value={tRecurrence}
                  onChange={(e) => setTRecurrence(e.target.value as RecurrenceType)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="monthly_business_day">N-ésimo dia útil do mês</option>
                  <option value="monthly_fixed_day">Dia fixo do mês</option>
                  <option value="monthly_last_business_day">Últimos dias úteis (3=antepenúltimo)</option>
                  <option value="bimonthly_even">Bimestral (meses pares)</option>
                  <option value="weekly">Semanal</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dia / Ordem (ex: 2 para 2º dia útil)
                </label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={tDayValue}
                  onChange={(e) => setTDayValue(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Assunto</label>
              <select
                value={tSubId}
                onChange={(e) => setTSubId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="">Opcional</option>
                {data.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Legislação</label>
              <select
                value={tLegId}
                onChange={(e) => setTLegId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="">Opcional</option>
                {data.legislations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Item / Prazo Ref.
              </label>
              <input
                type="text"
                value={tArticle}
                onChange={(e) => setTArticle(e.target.value)}
                placeholder="Ex: Item 5.7.2.4"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455B0]"
            >
              Salvar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
