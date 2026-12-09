"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarCheck,
  Check,
  Copy,
  FileCheck2,
  Plus,
  Send,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { computePcmMeetingMilestones } from "@/lib/business-days";
import { Modal } from "@/components/ui/Modal";
import { cn, formatDateBR, MONTH_NAMES_PT, MONTH_SHORT_PT } from "@/lib/utils";
import type { PcmStatus } from "@/lib/types";

const STATUS_CYCLE: PcmStatus[] = [
  "pendente",
  "recebido",
  "conferido",
  "assinado",
  "ok",
  "na",
];

const STATUS_STYLES: Record<PcmStatus, { label: string; cls: string }> = {
  pendente: { label: "Pend.", cls: "bg-slate-100 text-slate-500 hover:bg-slate-200" },
  recebido: { label: "Rec.", cls: "bg-amber-100 text-amber-800 hover:bg-amber-200" },
  conferido: { label: "Conf.", cls: "bg-blue-100 text-[#1867D2] hover:bg-blue-200" },
  assinado: { label: "Assin.", cls: "bg-indigo-100 text-indigo-700 hover:bg-indigo-200" },
  ok: { label: "OK", cls: "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" },
  na: { label: "N/A", cls: "bg-slate-200 text-slate-600" },
};

const AUTUACAO_ORDER = ["IPEV", "CFO-R", "CFO-X", "ESM-S", "ESM-MAA"] as const;

export default function PcmPage() {
  const { data, updatePcmStatus, upsertPcmDocument, savePcmMeeting } = useSaci();
  const now = new Date();
  const [year, setYear] = useState(2026);
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [tab, setTab] = useState<"matriz" | "reuniao" | "dgc">("matriz");
  const [destFilter, setDestFilter] = useState("TODOS");
  const [sectorFilter, setSectorFilter] = useState("TODOS");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docDest, setDocDest] = useState("IPEV");
  const [docSector, setDocSector] = useState("CFO-R");
  const [docPrazo, setDocPrazo] = useState("");
  const [docLeg, setDocLeg] = useState("ICA 179-1");

  const statusMap = useMemo(() => {
    const map = new Map<string, PcmStatus>();
    data?.pcmMonthlyStatuses.forEach((s) => {
      if (s.year === year) map.set(`${s.document_id}-${s.month}`, s.status);
    });
    return map;
  }, [data, year]);

  const filteredDocs = useMemo(() => {
    if (!data) return [];
    return data.pcmDocuments.filter((d) => {
      if (destFilter !== "TODOS" && d.destination !== destFilter) return false;
      if (sectorFilter !== "TODOS" && d.sector_sigla !== sectorFilter) return false;
      return true;
    });
  }, [data, destFilter, sectorFilter]);

  const sectorPendingSummary = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, { ok: number; total: number }>();
    data.pcmDocuments.forEach((d) => {
      const sec = d.sector_sigla ?? "ACI";
      const cur = counts.get(sec) ?? { ok: 0, total: 0 };
      cur.total++;
      const st = statusMap.get(`${d.id}-${selectedMonth}`) ?? "pendente";
      if (st === "ok" || st === "na") cur.ok++;
      counts.set(sec, cur);
    });
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [data, statusMap, selectedMonth]);

  if (!data) return null;

  const currentMeeting = data.pcmMeetings.find(
    (m) => m.year === year && m.month === selectedMonth
  ) ?? {
    id: 0,
    organization_id: data.organization.id,
    year,
    month: selectedMonth,
    meeting_date: `${year}-${String(selectedMonth).padStart(2, "0")}-15`,
    oficio_nup: "",
    subprocess_ipev: "",
    milestones_json: {},
    autuacao_order_json: {},
    dgc_steps_json: {},
  };

  const milestones = currentMeeting.meeting_date
    ? computePcmMeetingMilestones(currentMeeting.meeting_date, data.holidays)
    : [];

  function copyText(id: string, text: string) {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-5">
      {/* Barra de controles */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "matriz", label: `Matriz Anual (${data.pcmDocuments.length} Anexos)`, icon: FileCheck2 },
            { id: "reuniao", label: "Reunião de PCM (P-ACI-04)", icon: CalendarCheck },
            { id: "dgc", label: "DGC & AEC-SEFA (P-ACI-03)", icon: Send },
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

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Ano da PCM"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
          >
            {[2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <select
            aria-label="Mês de referência"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
          >
            {MONTH_NAMES_PT.map((mName, idx) => (
              <option key={idx + 1} value={idx + 1}>
                {mName}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setDocModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#00277A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#001C59]"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo Anexo
          </button>
        </div>
      </div>

      {/* TAB 1: Matriz Anual 12 meses (JAN a DEZ completo!) */}
      {tab === "matriz" && (
        <div className="space-y-5">
          {/* Painel de cobrança por setor no mês selecionado */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <p className="mb-2.5 text-xs font-bold text-slate-700">
              Cobrança Rápida por Setor — {MONTH_NAMES_PT[selectedMonth - 1]} / {year}
            </p>
            <div className="flex flex-wrap gap-2">
              {sectorPendingSummary.map(([sec, stat]) => {
                const allOk = stat.ok === stat.total;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSectorFilter(sectorFilter === sec ? "TODOS" : sec)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                      sectorFilter === sec
                        ? "border-[#1867D2] bg-blue-50 text-[#1867D2]"
                        : allOk
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                    )}
                  >
                    {sec}: {stat.ok}/{stat.total}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Clique em qualquer célula mensal para alternar o status (Pendente → Recebido → Conferido → Assinado → OK → N/A). Inclui os 12 meses completos (JAN–DEZ).
              </p>
              <div className="flex flex-wrap gap-2">
                <select
                  value={destFilter}
                  onChange={(e) => setDestFilter(e.target.value)}
                  className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium"
                >
                  <option value="TODOS">Destino: Todos</option>
                  <option value="IPEV">IPEV</option>
                  <option value="GAP">GAP</option>
                  <option value="DIREF">DIREF</option>
                </select>
                <select
                  value={sectorFilter}
                  onChange={(e) => setSectorFilter(e.target.value)}
                  className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium"
                >
                  <option value="TODOS">Setor: Todos</option>
                  {data.sectors.map((s) => (
                    <option key={s.id} value={s.sigla}>
                      {s.sigla}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-500">
                    <th className="px-2.5 py-2.5">Dest.</th>
                    <th className="px-2.5 py-2.5">Prazo</th>
                    <th className="min-w-[260px] px-2.5 py-2.5">Documento / Anexo</th>
                    <th className="px-2.5 py-2.5">Setor</th>
                    {MONTH_SHORT_PT.map((mLabel, idx) => (
                      <th
                        key={mLabel}
                        className={cn(
                          "px-1.5 py-2.5 text-center",
                          idx + 1 === selectedMonth && "bg-blue-50 text-[#00277A]"
                        )}
                      >
                        {mLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/70">
                      <td className="px-2.5 py-2 font-bold text-[#00277A]">
                        {doc.destination}
                      </td>
                      <td className="px-2.5 py-2 whitespace-nowrap text-slate-600">
                        {doc.deadline_label ?? "—"}
                      </td>
                      <td className="px-2.5 py-2">
                        <p className="font-medium text-slate-800">{doc.title}</p>
                        {doc.legislation_code && (
                          <span className="text-[10px] text-slate-400">
                            {doc.legislation_code}
                            {doc.notes ? ` • ${doc.notes}` : ""}
                          </span>
                        )}
                      </td>
                      <td className="px-2.5 py-2 font-semibold text-slate-700">
                        {doc.sector_sigla ?? "ACI"}
                      </td>
                      {MONTH_SHORT_PT.map((_, idx) => {
                        const m = idx + 1;
                        const st = statusMap.get(`${doc.id}-${m}`) ?? "pendente";
                        const cfg = STATUS_STYLES[st];
                        const nextSt =
                          STATUS_CYCLE[(STATUS_CYCLE.indexOf(st) + 1) % STATUS_CYCLE.length];
                        return (
                          <td
                            key={m}
                            className={cn(
                              "px-1 py-2 text-center",
                              m === selectedMonth && "bg-blue-50/40"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => void updatePcmStatus(doc.id, year, m, nextSt)}
                              className={cn(
                                "w-11 rounded px-1 py-1 text-[10px] font-bold transition",
                                cfg.cls
                              )}
                            >
                              {cfg.label}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Planejador da Reunião de PCM (P-ACI-04) */}
      {tab === "reuniao" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-7 sm:p-5">
            <h2 className="text-base font-bold text-slate-800">
              Planejamento da Reunião de PCM — {MONTH_NAMES_PT[selectedMonth - 1]} / {year}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Defina o Dia D da Reunião para cálculo automático de todos os prazos (D-7 du a D+7 du).
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Data da Reunião (Dia D)
                </label>
                <input
                  type="date"
                  value={currentMeeting.meeting_date ?? ""}
                  onChange={(e) =>
                    void savePcmMeeting({
                      ...currentMeeting,
                      meeting_date: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  NUP Ofício / PAG
                </label>
                <input
                  type="text"
                  value={currentMeeting.oficio_nup ?? ""}
                  onChange={(e) =>
                    void savePcmMeeting({
                      ...currentMeeting,
                      oficio_nup: e.target.value,
                    })
                  }
                  placeholder="67790.000341/2026-44"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Subprocesso SILOMS
                </label>
                <input
                  type="text"
                  value={currentMeeting.subprocess_ipev ?? ""}
                  onChange={(e) =>
                    void savePcmMeeting({
                      ...currentMeeting,
                      subprocess_ipev: e.target.value,
                    })
                  }
                  placeholder="Nº Subprocesso"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {milestones.map((ms) => {
                const checked = Boolean(currentMeeting.milestones_json?.[ms.key]);
                return (
                  <label
                    key={ms.key}
                    className={cn(
                      "flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3 transition",
                      checked
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          void savePcmMeeting({
                            ...currentMeeting,
                            milestones_json: {
                              ...currentMeeting.milestones_json,
                              [ms.key]: !checked,
                            },
                          })
                        }
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1867D2]"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-800">{ms.label}</p>
                        <p className="text-[11px] text-slate-500">{ms.description}</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#00277A]">
                        {ms.offsetLabel}
                      </span>
                      <p className="mt-1 text-[11px] font-semibold text-slate-700">
                        {formatDateBR(ms.dueDate)}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <h3 className="text-sm font-bold text-slate-800">
                Ordem Obrigatória de Autuação no SILOMS
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Autuar somente após inclusão de telefonia e energia elétrica no subprocesso da OM.
              </p>
              <div className="mt-3 space-y-2">
                {AUTUACAO_ORDER.map((sec, idx) => {
                  const done = Boolean(currentMeeting.autuacao_order_json?.[sec]);
                  return (
                    <label
                      key={sec}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-slate-700">
                        {idx + 1}. Subprocesso {sec}
                      </span>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() =>
                          void savePcmMeeting({
                            ...currentMeeting,
                            autuacao_order_json: {
                              ...currentMeeting.autuacao_order_json,
                              [sec]: !done,
                            },
                          })
                        }
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <h3 className="text-sm font-bold text-slate-800">
                Modelos Rápidos (P-ACI-04)
              </h3>
              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "7496",
                      `Código do Motivo: 7496 | Prestação de Contas relativa ao mês de ${MONTH_NAMES_PT[selectedMonth - 1]} de ${year}, conforme item 4 do Manual Eletrônico de Administração da Aeronáutica (RADA-e), aprovado pela Portaria nº 25/GC3, de 21 de janeiro de 2021.`
                    )
                  }
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>Copiar texto SIGPES Motivo 7496 (Convocação)</span>
                  {copiedId === "7496" ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "ssau",
                      `DEMONSTRATIVOS DA PRESTAÇÃO DE CONTAS DO ${data.organization.sigla} REFERENTE AO MÊS DE ${MONTH_NAMES_PT[selectedMonth - 1].toUpperCase()}/${year}, PARA A SSAU/GAP-SJ`
                    )
                  }
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>Copiar título Subprocesso SSAU (3º dia útil)</span>
                  {copiedId === "ssau" ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-slate-400" />
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: DGC & AEC-SEFA (P-ACI-03) */}
      {tab === "dgc" && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <h2 className="text-base font-bold text-slate-800">
            Demonstrativo Geral de Custos (DGC) — {MONTH_NAMES_PT[selectedMonth - 1]} / {year}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Rito mensal entre os dias 8 e 15 conforme P-ACI-03 e MCA 172-3.
          </p>

          <div className="mt-4 space-y-2.5">
            {[
              {
                key: "tg_extract",
                title: "1. Extrair DGC (PCASP 26) no Tesouro Gerencial",
                desc: "52000 → 52100 COMAER → UG COMAER → Aplicativo eletrônico de contas → Exportar PDF sem Expandir página.",
              },
              {
                key: "siloms_sign",
                title: "2. Inserir e assinar no subprocesso de PCM no SILOMS",
                desc: "Colher assinatura do Agente de Controle Interno (ACI) e do Ordenador de Despesas.",
              },
              {
                key: "dcta_email",
                title: "3. Enviar DGC assinado à Seção de Contabilidade de Custos do DCTA",
                desc: "Enviar por e-mail para scco4@cta.br e custos.dcta@cta.br.",
              },
              {
                key: "aec_sefa",
                title: "4. Submeter DGC no AEC-SEFA (SUCONT / DIREF) — Dias 8 a 15",
                desc: "Preencher questionário, anexar DGC assinado e despachar ao Diretor para encaminhamento à SUCONT.",
              },
            ].map((step) => {
              const done = Boolean(currentMeeting.dgc_steps_json?.[step.key]);
              return (
                <label
                  key={step.key}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition",
                    done
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-slate-200 hover:bg-slate-50"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() =>
                      void savePcmMeeting({
                        ...currentMeeting,
                        dgc_steps_json: {
                          ...currentMeeting.dgc_steps_json,
                          [step.key]: !done,
                        },
                      })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1867D2]"
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-800">{step.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{step.desc}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* Modal Novo Anexo PCM */}
      <Modal
        open={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        title="Adicionar Documento / Anexo à PCM"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await upsertPcmDocument({
              title: docTitle.trim(),
              destination: docDest,
              sector_sigla: docSector,
              deadline_label: docPrazo.trim() || null,
              legislation_code: docLeg.trim() || null,
            });
            setDocTitle("");
            setDocModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Documento / Anexo
            </label>
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={docDest}
              onChange={(e) => setDocDest(e.target.value)}
              placeholder="Destino (IPEV/GAP)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={docSector}
              onChange={(e) => setDocSector(e.target.value)}
              placeholder="Setor"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={docPrazo}
              onChange={(e) => setDocPrazo(e.target.value)}
              placeholder="Prazo (ex: 3º dia útil)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Legislação
            </label>
            <input
              type="text"
              value={docLeg}
              onChange={(e) => setDocLeg(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDocModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#00277A] px-4 py-2 text-xs font-semibold text-white"
            >
              Adicionar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
