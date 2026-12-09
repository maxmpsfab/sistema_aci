"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import {
  calculatePlanProgress,
  calculateRiskOverallProgress,
  calculateRiskScores,
  IMPACT_LABELS,
  PROBABILITY_SCALE,
  TREND_SCALE,
  URGENCY_SCALE,
} from "@/lib/risk-calculations";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import type { ImpactCriteria, Risk } from "@/lib/types";

const LEVEL_BADGE: Record<string, string> = {
  "Risco Pequeno": "bg-emerald-100 text-emerald-700",
  "Risco Moderado": "bg-amber-100 text-amber-800",
  "Risco Alto": "bg-orange-100 text-orange-800",
  "Risco Crítico": "bg-red-100 text-red-700",
};

const MATRIX_CELL_COLOR = (gravity: number) => {
  if (gravity < 4) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (gravity < 7) return "bg-amber-100 text-amber-900 border-amber-200";
  if (gravity < 15) return "bg-orange-100 text-orange-900 border-orange-200";
  return "bg-red-100 text-red-900 border-red-200";
};

export default function RiscosPage() {
  const { data, upsertRisk, deleteRisk, toggleRiskActionItem } = useSaci();
  const [year, setYear] = useState(2027);
  const [matrixMode, setMatrixMode] = useState<"inherent" | "residual">("inherent");
  const [expandedRiskId, setExpandedRiskId] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Risk> | null>(null);

  const risksWithPlans = useMemo(() => {
    if (!data) return [];
    return data.risks
      .filter((r) => r.year === year)
      .map((r) => {
        const plans = data.riskActionPlans
          .filter((p) => p.risk_id === r.id)
          .map((p) => ({
            ...p,
            items: data.riskActionItems.filter((it) => it.plan_id === p.id),
          }));
        const scores = calculateRiskScores(r);
        const progress = calculateRiskOverallProgress(plans);
        return { ...r, plans, scores, progress };
      });
  }, [data, year]);

  if (!data) return null;

  const avgProgress =
    risksWithPlans.length > 0
      ? Math.round(
          risksWithPlans.reduce((acc, r) => acc + r.progress, 0) /
            risksWithPlans.length
        )
      : 0;

  const gutSorted = [...risksWithPlans].sort(
    (a, b) => b.scores.gutScore - a.scores.gutScore
  );

  function openNewRisk() {
    setEditing({
      year,
      subprocess_name: "",
      risk_event: "",
      causes: "",
      consequences: "",
      category: "Integridade",
      is_budgetary: false,
      responsible_name: `${data?.profile.posto_graduacao ?? "Cap"} ${data?.profile.nome_guerra ?? "Max"}`,
      sector_sigla: "ACI",
      inherent_impacts: {
        gestao: 3,
        regulacao: 3,
        reputacao: 3,
        servicos: 3,
        hierarquica: 3,
        orcamentario: 3,
      },
      inherent_probability: 2,
      residual_impacts: {
        gestao: 2,
        regulacao: 2,
        reputacao: 2,
        servicos: 2,
        hierarquica: 2,
        orcamentario: 2,
      },
      residual_probability: 1,
      response_type: "Mitigar",
      urgency: 3,
      trend: 2,
      status: "Não Iniciado",
    });
    setModalOpen(true);
  }

  const editingPreview = editing?.inherent_impacts
    ? calculateRiskScores({
        inherent_impacts: editing.inherent_impacts,
        inherent_probability: editing.inherent_probability ?? 2,
        residual_impacts: editing.residual_impacts ?? editing.inherent_impacts,
        residual_probability: editing.residual_probability ?? 1,
        urgency: editing.urgency ?? 2,
        trend: editing.trend ?? 2,
      })
    : null;

  return (
    <div className="space-y-5">
      {/* Cabeçalho e KPIs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Gestão de Riscos, Matriz 5×5, GUT e Planos 5W2H — Exercício {year}
          </h2>
          <p className="text-xs text-slate-500">
            Cálculo automático AHP + Matriz 5×5 + percentual ponderado para lançamento mensal no GPAER.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#00277A]">
            GPAER Global: {avgProgress}%
          </div>
          <select
            aria-label="Exercício da Gestão de Riscos"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold"
          >
            {[2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={openNewRisk}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#001C59]"
          >
            <Plus className="h-4 w-4" />
            Novo Risco
          </button>
        </div>
      </div>

      {/* Matriz 5x5 + Ranking GUT */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-6 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-800">
              Matriz de Riscos 5×5 (Impacto × Probabilidade)
            </h3>
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setMatrixMode("inherent")}
                className={cn(
                  "rounded-md px-2.5 py-1",
                  matrixMode === "inherent" ? "bg-white text-[#00277A] shadow-xs" : "text-slate-600"
                )}
              >
                Inerente
              </button>
              <button
                type="button"
                onClick={() => setMatrixMode("residual")}
                className={cn(
                  "rounded-md px-2.5 py-1",
                  matrixMode === "residual" ? "bg-white text-[#00277A] shadow-xs" : "text-slate-600"
                )}
              >
                Residual
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {[5, 4, 3, 2, 1].map((imp) => (
              <div key={imp} className="grid grid-cols-6 gap-1.5 text-center text-[11px]">
                <div className="flex items-center justify-end pr-2 font-semibold text-slate-500">
                  Imp {imp}
                </div>
                {[1, 2, 3, 4, 5].map((prob) => {
                  const g = imp * prob;
                  const hits = risksWithPlans.filter((r) => {
                    const rImp =
                      matrixMode === "inherent"
                        ? r.scores.inherentImpactRounded
                        : r.scores.residualImpactRounded;
                    const rProb =
                      matrixMode === "inherent"
                        ? r.inherent_probability
                        : r.residual_probability;
                    return rImp === imp && rProb === prob;
                  });
                  return (
                    <div
                      key={`${imp}-${prob}`}
                      className={cn(
                        "flex h-12 flex-col items-center justify-center rounded-md border p-1",
                        MATRIX_CELL_COLOR(g)
                      )}
                      title={hits.map((h) => h.subprocess_name).join(", ")}
                    >
                      <span className="text-[10px] font-bold">{g}</span>
                      {hits.length > 0 && (
                        <span className="mt-0.5 rounded-full bg-[#00277A] px-1.5 text-[9px] font-bold text-white">
                          {hits.length} risco{hits.length > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="grid grid-cols-6 gap-1.5 pt-1 text-center text-[10px] font-semibold text-slate-500">
              <div />
              <div>P1 Rara</div>
              <div>P2 Impr.</div>
              <div>P3 Poss.</div>
              <div>P4 Prov.</div>
              <div>P5 Quase</div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-6 sm:p-5">
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            Priorização por Matriz GUT (Gravidade × Urgência × Tendência)
          </h3>
          <div className="space-y-2.5">
            {gutSorted.map((r, idx) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#00277A] text-[10px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <p className="truncate font-bold text-slate-800">{r.subprocess_name}</p>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">
                    {r.responsible_name} ({r.sector_sigla}) • Resposta: {r.response_type}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      LEVEL_BADGE[r.scores.inherentLevel]
                    )}
                  >
                    {r.scores.inherentLevel}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-800">
                    GUT {r.scores.gutScore}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Lista detalhada de Riscos e Planos 5W2H */}
      <section className="space-y-4">
        {risksWithPlans.map((r) => {
          const isOpen = expandedRiskId === r.id;
          return (
            <article
              key={r.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#00277A] px-2 py-0.5 text-[10px] font-bold text-white">
                      {r.category}
                    </span>
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 text-[10px] font-bold",
                        LEVEL_BADGE[r.scores.inherentLevel]
                      )}
                    >
                      Inerente: {r.scores.inherentGravity} ({r.scores.inherentLevel})
                    </span>
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 text-[10px] font-bold",
                        LEVEL_BADGE[r.scores.residualLevel]
                      )}
                    >
                      Residual: {r.scores.residualGravity} ({r.scores.residualLevel})
                    </span>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#1867D2]">
                      GPAER: {r.progress}%
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-800">
                    {r.subprocess_name} — {r.risk_event}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Responsável: <strong>{r.responsible_name}</strong> ({r.sector_sigla}) • Ramal:{" "}
                    {r.responsible_ramal ?? "—"} • Planos: {r.plans.length}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedRiskId(isOpen ? null : r.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {isOpen ? (
                      <>
                        Ocultar 5W2H <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Abrir Planos 5W2H ({r.plans.length}) <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(r);
                      setModalOpen(true);
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteRisk(r.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-lg bg-slate-50 p-3 text-xs">
                      <p className="font-bold text-slate-700">Causas</p>
                      <p className="mt-1 whitespace-pre-line text-slate-600">
                        {r.causes ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-3 text-xs">
                      <p className="font-bold text-slate-700">Consequências</p>
                      <p className="mt-1 whitespace-pre-line text-slate-600">
                        {r.consequences ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-amber-50/70 p-3 text-xs">
                      <p className="font-bold text-amber-900">Gatilho de Contingência</p>
                      <p className="mt-1 whitespace-pre-line text-amber-800">
                        {r.contingency_trigger ?? "—"}
                      </p>
                    </div>
                  </div>

                  {/* Linhas de Ação 5W2H */}
                  <div className="space-y-3">
                    {r.plans.map((plan) => {
                      const planPct = calculatePlanProgress(plan.items);
                      return (
                        <div
                          key={plan.id}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span
                                className={cn(
                                  "rounded px-2 py-0.5 text-[10px] font-bold",
                                  plan.plan_type === "CONTINGÊNCIA"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-blue-50 text-[#00277A]"
                                )}
                              >
                                Linha {plan.line_number} • {plan.plan_type}
                              </span>
                              <h4 className="mt-1 text-sm font-bold text-slate-800">
                                {plan.plan_summary || plan.what_title}
                              </h4>
                              <p className="text-[11px] text-slate-500">
                                Quem: {plan.who_name ?? "—"} • Onde:{" "}
                                {plan.where_location ?? "IPEV"} • Quando:{" "}
                                {plan.when_range ?? "—"}
                              </p>
                            </div>
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1867D2]">
                              {planPct}%
                            </span>
                          </div>

                          <div className="mt-3 space-y-1.5">
                            {plan.items.map((it) => (
                              <label
                                key={it.id}
                                className={cn(
                                  "flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2 text-xs transition",
                                  it.completed
                                    ? "border-emerald-200 bg-emerald-50/50 text-slate-400 line-through"
                                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                                )}
                              >
                                <div className="flex items-start gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={it.completed}
                                    onChange={() =>
                                      void toggleRiskActionItem(it.id, !it.completed)
                                    }
                                    className="mt-0.5"
                                  />
                                  <span>{it.description}</span>
                                </div>
                                {it.weight_percent > 0 && (
                                  <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                    {it.weight_percent}%
                                  </span>
                                )}
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Modal Criar/Editar Risco + Calculadora AHP */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing?.id ? "Editar Risco" : "Novo Evento de Risco"}
        maxWidth="xl"
      >
        {editing && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!editing.subprocess_name?.trim() || !editing.risk_event?.trim()) return;
              await upsertRisk({
                ...editing,
                year: editing.year ?? year,
                subprocess_name: editing.subprocess_name.trim(),
                risk_event: editing.risk_event.trim(),
                category: editing.category ?? "Operacional",
              });
              setModalOpen(false);
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Subprocesso / Atividade
                </label>
                <input
                  type="text"
                  required
                  value={editing.subprocess_name ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, subprocess_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Evento de Risco
                </label>
                <input
                  type="text"
                  required
                  value={editing.risk_event ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, risk_event: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Categoria
                </label>
                <select
                  value={editing.category ?? "Integridade"}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="Estratégico">Estratégico</option>
                  <option value="Operacional">Operacional</option>
                  <option value="Integridade">Integridade</option>
                  <option value="Orçamentário">Orçamentário</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Responsável
                </label>
                <input
                  type="text"
                  value={editing.responsible_name ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, responsible_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Setor
                </label>
                <select
                  value={editing.sector_sigla ?? "ACI"}
                  onChange={(e) =>
                    setEditing({ ...editing, sector_sigla: e.target.value })
                  }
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
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Resposta
                </label>
                <select
                  value={editing.response_type ?? "Mitigar"}
                  onChange={(e) =>
                    setEditing({ ...editing, response_type: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="Mitigar">Mitigar</option>
                  <option value="Transferir">Transferir</option>
                  <option value="Evitar">Evitar</option>
                  <option value="Aceitar">Aceitar</option>
                </select>
              </div>
            </div>

            {/* Critérios AHP Inerentes */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold text-[#00277A]">
                  Avaliação de Impacto (AHP) & Probabilidade Inerente
                </p>
                {editingPreview && (
                  <span className="rounded bg-white px-2 py-0.5 text-xs font-bold text-[#1867D2] ring-1 ring-blue-200">
                    {editingPreview.inherentLevel} (G={editingPreview.inherentGravity} | GUT=
                    {editingPreview.gutScore})
                  </span>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {(Object.keys(IMPACT_LABELS) as Array<keyof ImpactCriteria>).map((k) => (
                  <div key={k}>
                    <label className="mb-0.5 block text-[11px] font-medium text-slate-600">
                      {IMPACT_LABELS[k]}
                    </label>
                    <select
                      value={editing.inherent_impacts?.[k] ?? 3}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          inherent_impacts: {
                            ...(editing.inherent_impacts as ImpactCriteria),
                            [k]: Number(e.target.value),
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <div>
                  <label className="mb-0.5 block text-[11px] font-medium text-slate-600">
                    Probabilidade Inerente
                  </label>
                  <select
                    value={editing.inherent_probability ?? 2}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        inherent_probability: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {PROBABILITY_SCALE.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.value} — {p.label} ({p.pct})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-0.5 block text-[11px] font-medium text-slate-600">
                    Urgência (U)
                  </label>
                  <select
                    value={editing.urgency ?? 3}
                    onChange={(e) =>
                      setEditing({ ...editing, urgency: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {URGENCY_SCALE.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.value} — {u.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-0.5 block text-[11px] font-medium text-slate-600">
                    Tendência (T)
                  </label>
                  <select
                    value={editing.trend ?? 2}
                    onChange={(e) =>
                      setEditing({ ...editing, trend: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {TREND_SCALE.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.value} — {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-[#00277A] px-4 py-2 text-xs font-semibold text-white"
              >
                <ShieldAlert className="h-3.5 w-3.5" /> Salvar Risco
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
