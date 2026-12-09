"use client";

import React, { useMemo, useState } from "react";
import { Archive, CheckCircle2, PackageSearch, Plus, Trash2 } from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import type { Inventory } from "@/lib/types";

const P_ACI_14_STEPS = [
  { key: "cronograma", label: "1. Definição do Cronograma" },
  { key: "oficio_ead", label: "2. Ofício à EAD-RH (Escala)" },
  { key: "portaria_bi", label: "3. Publicação Portaria em BI" },
  { key: "reuniao_orientacao", label: "4. Reunião de Orientações" },
  { key: "realizacao_inventario", label: "5. Realização do Inventário" },
  { key: "analise_inconsistencias", label: "6. Análise de Inconsistências" },
  { key: "resultado_bi", label: "7. Resultado Publicado em BI" },
  { key: "arquivado_siloms", label: "8. Processo Arquivado SILOMS" },
] as const;

export default function InventariosPage() {
  const { data, upsertInventory, deleteInventory } = useSaci();
  const [year, setYear] = useState(2026);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Inventory> | null>(null);

  const list = useMemo(() => {
    if (!data) return [];
    return data.inventories.filter((inv) => inv.year === year);
  }, [data, year]);

  if (!data) return null;

  function openNew() {
    setEditing({
      year,
      commission_name: "",
      sector_sigla: "CFO-R",
      portaria: "",
      portaria_bi: "",
      subprocess_number: "",
      report_status: "Em andamento",
      result_bi: "",
      improprieties_notes: "",
      archived: false,
      steps_json: {},
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.commission_name?.trim()) return;
    await upsertInventory({
      ...editing,
      year: editing.year ?? year,
      commission_name: editing.commission_name.trim(),
      report_status: editing.report_status ?? "Pendente",
    });
    setModalOpen(false);
    setEditing(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Inventários Analíticos das Comissões (P-ACI-14)
          </h2>
          <p className="text-xs text-slate-500">
            Coordenação anual de BMP, Almoxarifado, Material Aeronáutico e Material Bélico.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
            {[2025, 2026, 2027].map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                className={cn(
                  "rounded-md px-3 py-1.5 transition",
                  year === y
                    ? "bg-[#1867D2] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {y}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#001C59]"
          >
            <Plus className="h-4 w-4" />
            Nova Comissão
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <PackageSearch className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            Nenhuma comissão de inventário lançada para {year}.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="mt-3 rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white"
          >
            Cadastrar Comissões de {year}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {list.map((inv) => {
            const doneCount = P_ACI_14_STEPS.filter((s) =>
              Boolean(inv.steps_json?.[s.key])
            ).length;
            const pct = Math.round((doneCount / P_ACI_14_STEPS.length) * 100);

            return (
              <article
                key={inv.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#00277A] px-2 py-0.5 text-[10px] font-bold text-white">
                          {inv.sector_sigla ?? "COMISSÃO"}
                        </span>
                        <span
                          className={cn(
                            "rounded px-2 py-0.5 text-[10px] font-bold",
                            inv.report_status.toUpperCase() === "OK"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          )}
                        >
                          Relatório: {inv.report_status}
                        </span>
                        {inv.archived && (
                          <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            <Archive className="h-3 w-3" /> Arquivado SILOMS
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-slate-800">
                        {inv.commission_name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(inv);
                          setModalOpen(true);
                        }}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteInventory(inv.id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Metadados Portaria / Subprocesso / BI */}
                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs sm:grid-cols-4">
                    <div>
                      <span className="block text-[10px] text-slate-500">Portaria</span>
                      <span className="font-semibold text-slate-800">
                        {inv.portaria ?? "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">Pub. Portaria</span>
                      <span className="font-semibold text-slate-800">
                        {inv.portaria_bi ?? "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">Subprocesso</span>
                      <span className="font-semibold text-[#1867D2]">
                        {inv.subprocess_number ?? "—"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">Pub. Resultado</span>
                      <span className="font-semibold text-slate-800">
                        {inv.result_bi ?? "Pendente"}
                      </span>
                    </div>
                  </div>

                  {/* Barra de progresso */}
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>Progresso P-ACI-14</span>
                      <span>
                        {doneCount}/{P_ACI_14_STEPS.length} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-[#1867D2] transition-all"
                      />
                    </div>
                  </div>

                  {/* Etapas clicáveis */}
                  <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {P_ACI_14_STEPS.map((st) => {
                      const checked = Boolean(inv.steps_json?.[st.key]);
                      return (
                        <label
                          key={st.key}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition",
                            checked
                              ? "border-emerald-200 bg-emerald-50/50 text-emerald-800"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const nextSteps = {
                                ...inv.steps_json,
                                [st.key]: !checked,
                              };
                              void upsertInventory({
                                ...inv,
                                steps_json: nextSteps,
                                archived: Boolean(nextSteps.arquivado_siloms),
                              });
                            }}
                          />
                          <span className="truncate">{st.label}</span>
                        </label>
                      );
                    })}
                  </div>

                  {inv.improprieties_notes && (
                    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      <strong>Impropriedades / Providências:</strong>{" "}
                      {inv.improprieties_notes}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing?.id ? "Editar Comissão de Inventário" : "Nova Comissão de Inventário"}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nome da Comissão
              </label>
              <input
                type="text"
                required
                value={editing.commission_name ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, commission_name: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ano
                </label>
                <input
                  type="number"
                  value={editing.year ?? year}
                  onChange={(e) =>
                    setEditing({ ...editing, year: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Setor
                </label>
                <select
                  value={editing.sector_sigla ?? "CFO-R"}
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
                  Status Relatório
                </label>
                <input
                  type="text"
                  value={editing.report_status ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, report_status: e.target.value })
                  }
                  placeholder="OK / Pendente"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={editing.portaria ?? ""}
                onChange={(e) => setEditing({ ...editing, portaria: e.target.value })}
                placeholder="Portaria (ex: 55/ESM-S)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={editing.portaria_bi ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, portaria_bi: e.target.value })
                }
                placeholder="Publicação da Portaria (BI)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={editing.subprocess_number ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, subprocess_number: e.target.value })
                }
                placeholder="Subprocesso SILOMS (ex: 3435)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={editing.result_bi ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, result_bi: e.target.value })
                }
                placeholder="Publicação Resultado (ex: BI 193 / 18 nov 2026)"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Impropriedades e Ações Corretivas
              </label>
              <textarea
                rows={2}
                value={editing.improprieties_notes ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, improprieties_notes: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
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
                className="inline-flex items-center gap-1 rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Salvar
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
