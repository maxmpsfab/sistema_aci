"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookMarked,
  Check,
  ClipboardCheck,
  Copy,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { Modal } from "@/components/ui/Modal";
import { cn, formatDateBR } from "@/lib/utils";
import type { SpecialProcessStep, SpecialProcessType } from "@/lib/types";

const PROCESS_TEMPLATES: Record<
  SpecialProcessType,
  { label: string; ref: string; defaultSector: string; steps: string[] }
> = {
  comissionamento: {
    label: "Comissionamento (P-ACI-08)",
    ref: "P-ACI-08",
    defaultSector: "ACI / EAD-RH",
    steps: [
      "Abertura: Ofício enviado pelo chefe e autorizado pelo VDIR",
      "Abertura: Planilha Comparativa (se <= 90 dias) + Ficha de Solicitação",
      "Abertura: Ofício ao DCTA + Despacho de autorização do DCTA",
      "Abertura: Portaria conferida (Biblioteca e ACI) e publicada (motivo 4286)",
      "Abertura: Ofício ao GAP-SJ + Item Financeiro com NUP (motivo 2168)",
      "Encerramento: Ofício + Planilha (<= 90d) + Portaria (4286) + Item Financeiro (2169)",
    ],
  },
  grat_rep: {
    label: "Gratificação de Representação — GRAT REP (P-ACI-09)",
    ref: "P-ACI-09",
    defaultSector: "CFO-F / ACI",
    steps: [
      "Militar gera OS tipo PCDP custeada com GRAT REP",
      "Elo gera PCDP com custo zero informando pagamento de GRAT REP",
      "Prestação de contas da OS e PCDP após cumprimento da missão",
      "Elo envia minuta de Portaria (Anexo B), OS fechada e Checklist (Anexo A) ao ACI",
      "ACI confere dados e gera Ofício ao VDCTA no módulo processo SIGADAER",
      "Tramitação DCTA (CGOV/SCCO -> DDO -> ACI DCTA -> Assinatura VDCTA -> BCA)",
      "ACI OM encaminha Portaria publicada ao RH para transcrição em BI",
      "RH junta BI e restitui ao Elo para arquivo final no PAG próprio",
    ],
  },
  inspecao_interna: {
    label: "Visita de Inspeção Interna (P-ACI-06)",
    ref: "P-ACI-06",
    defaultSector: "ACI",
    steps: [
      "Enviar minuta da Portaria à EAD (atribuições, cronograma e membros)",
      "Publicar Portaria da Comissão em Boletim Interno",
      "Abrir e-PAG e cadastrar Comissão no SILOMS",
      "Realizar reunião com integrantes e executar auditoria interna (ICA 79-1)",
      "Consolidar relatório e publicar Solução do Dirigente Máximo",
      "Criar rotina de acompanhamento de impropriedades, arquivar SILOMS e enviar ao DCTA",
    ],
  },
  contrato: {
    label: "Celebração / Gestão de Contratos (P-ACI-07)",
    ref: "P-ACI-07",
    defaultSector: "CFO-F",
    steps: [
      "Assessorar setor solicitante na minuta junto à Gestora de Riscos e GAP-SJ",
      "Apreciar designação prévia do Fiscal quanto a conflito de interesses (Lei 12.813)",
      "Conferir e-PAG: Designação ACI/OD + Designação Fiscal + Declaração Isenção + Contrato",
      "Assessorar Ordenador de Despesas na assinatura e acompanhar vigência/aditivos",
    ],
  },
  bmp_conferencia: {
    label: "Conferência de BMP (P-ACI-11)",
    ref: "P-ACI-11",
    defaultSector: "CFO-R",
    steps: [
      "Definição do cronograma pela CFO-R e reunião com detentores de BMP",
      "Realização dos trabalhos de conferência e análise de inconsistências",
      "Publicação do resultado final em Boletim Interno e acompanhamento corretivo",
      "Conferir arquivamento do processo no SILOMS",
    ],
  },
  bmp_desfazimento: {
    label: "Desfazimento de BMP (P-ACI-12)",
    ref: "P-ACI-12",
    defaultSector: "CFO-R",
    steps: [
      "Ofício à EAD-RH para escalar Comissão de Desfazimento",
      "Publicação em BI da Portaria da Comissão e reunião de orientações",
      "Geração e conferência da documentação e publicação do Termo de Exame em BI",
      "Conferir arquivamento do processo no SILOMS",
    ],
  },
  reutilizar: {
    label: "Projeto Reutilizar (P-ACI-13)",
    ref: "P-ACI-13",
    defaultSector: "CFO-R",
    steps: [
      "Ofício à EAD-RH e publicação em BI da Portaria da Comissão",
      "Reunião de orientações e geração da documentação",
      "Transferência dos itens utilizáveis ao depósito em SP e arquivo SILOMS",
    ],
  },
  agentes_adm: {
    label: "Agentes da Administração (P-ACI-05)",
    ref: "P-ACI-05",
    defaultSector: "EAD-RH / CFO-R",
    steps: [
      "Confirmar atualização da planilha de Agentes e Substitutos (Jan / Mai / Nov / Dispensa)",
      "Atualizar Rol de Agentes no SIAFI HOD e conferir Anexo B",
    ],
  },
  despacho_diretor: {
    label: "Despacho com o Diretor (P-ACI-10)",
    ref: "P-ACI-10",
    defaultSector: "ACI",
    steps: [
      "Conferir documentos no SILOMS e preencher formulário de despacho",
      "Disponibilizar PDF na Nuvem do IPEV e notificar OD/VDIR",
      "Verificar assinaturas no SILOMS e avanço dos subprocessos",
    ],
  },
  restos_pagar: {
    label: "Restos a Pagar (P-ACI-15)",
    ref: "P-ACI-15",
    defaultSector: "CFO-X",
    steps: [
      "Consultar saldos no TG, Portal da Transparência e SILOMS",
      "Contatar fornecedores para agilizar entrega e liquidação",
    ],
  },
};

export default function ProcessosPage() {
  const { data, upsertSpecialProcess, deleteSpecialProcess } = useSaci();
  const [tab, setTab] = useState<"processos" | "pops">("processos");
  const [popSearch, setPopSearch] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [pType, setPType] = useState<SpecialProcessType>("comissionamento");
  const [pTitle, setPTitle] = useState("");
  const [pSector, setPSector] = useState("ACI / EAD-RH");
  const [pResponsible, setPResponsible] = useState("");
  const [pStartDate, setPStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [pDueDate, setPDueDate] = useState("");
  const [pDurationDays, setPDurationDays] = useState<string>("");

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active || typeof window === "undefined") return;
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("tab") === "pops") setTab("pops");
      if (sp.get("q")) setPopSearch(sp.get("q") ?? "");
    });
    return () => {
      active = false;
    };
  }, []);

  if (!data) return null;

  const filteredPops = data.procedures.filter((p) => {
    const q = popSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.code.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.steps_json.some((s) => s.text.toLowerCase().includes(q))
    );
  });

  function copyTemplate(key: string, text: string) {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  }

  async function handleCreateProcess(e: React.FormEvent) {
    e.preventDefault();
    const tpl = PROCESS_TEMPLATES[pType];
    const dur = pDurationDays ? Number(pDurationDays) : null;
    const steps: SpecialProcessStep[] = tpl.steps.map((s) => ({
      title: s,
      done: false,
    }));

    await upsertSpecialProcess({
      process_type: pType,
      title: pTitle.trim(),
      reference_code: tpl.ref,
      sector_sigla: pSector.trim() || tpl.defaultSector,
      responsible_name: pResponsible.trim() || null,
      status: "aberto",
      start_date: pStartDate || null,
      due_date: pDueDate || null,
      duration_days: dur,
      steps_json: steps,
    });
    setPTitle("");
    setPDurationDays("");
    setModalOpen(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab("processos")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition",
              tab === "processos"
                ? "bg-[#1867D2] text-white shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            )}
          >
            <ClipboardCheck className="h-4 w-4" />
            Processos em Andamento ({data.specialProcesses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("pops")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition",
              tab === "pops"
                ? "bg-[#1867D2] text-white shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-slate-100"
            )}
          >
            <BookMarked className="h-4 w-4" />
            Biblioteca de POPs ({data.procedures.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setPSector(PROCESS_TEMPLATES[pType].defaultSector);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#001C59]"
        >
          <Plus className="h-4 w-4" />
          Iniciar Processo Especial
        </button>
      </div>

      {tab === "processos" ? (
        <div className="space-y-4">
          {data.specialProcesses.map((proc) => {
            const doneCount = proc.steps_json.filter((s) => s.done).length;
            const total = proc.steps_json.length || 1;
            const pct = Math.round((doneCount / total) * 100);
            const showComissAlert =
              proc.process_type === "comissionamento" &&
              proc.duration_days !== null &&
              proc.duration_days !== undefined &&
              proc.duration_days <= 90;

            return (
              <article
                key={proc.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#00277A] px-2 py-0.5 text-[10px] font-bold text-white">
                        {proc.reference_code ?? proc.process_type}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#1867D2]">
                        {proc.sector_sigla ?? "ACI"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                          proc.status === "concluido"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-800"
                        )}
                      >
                        {proc.status.replace("_", " ")}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-800">
                      {proc.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Início: {formatDateBR(proc.start_date)} • Prazo:{" "}
                      {formatDateBR(proc.due_date)} • Progresso: {doneCount}/{total} ({pct}%)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void deleteSpecialProcess(proc.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {showComissAlert && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      Atenção P-ACI-08: Comissionamento com {proc.duration_days} dias (&le; 90 dias) exige <strong>Planilha Comparativa de Abertura/Encerramento</strong>!
                    </span>
                  </div>
                )}

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {proc.steps_json.map((st, idx) => (
                    <label
                      key={idx}
                      className={cn(
                        "flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs transition",
                        st.done
                          ? "border-emerald-200 bg-emerald-50/50 text-slate-400 line-through"
                          : "border-slate-200 text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={st.done}
                        onChange={() => {
                          const nextSteps = proc.steps_json.map((s, sIdx) =>
                            sIdx === idx ? { ...s, done: !s.done } : s
                          );
                          const allDone = nextSteps.every((s) => s.done);
                          void upsertSpecialProcess({
                            ...proc,
                            steps_json: nextSteps,
                            status: allDone ? "concluido" : "em_andamento",
                          });
                        }}
                        className="mt-0.5"
                      />
                      <span>{st.title}</span>
                    </label>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="relative">
              <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={popSearch}
                onChange={(e) => setPopSearch(e.target.value)}
                placeholder="Pesquisar nos 15 POPs (ex: P-ACI-04, GRAT REP, SIGADAER, motivo 7496, BMP)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm focus:border-[#1867D2] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredPops.map((pop) => (
              <article
                key={pop.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#00277A] px-2.5 py-0.5 text-xs font-bold text-white">
                        {pop.code}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#1867D2]">
                        {pop.category}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        Periodicidade: {pop.frequency}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-800">
                      {pop.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {pop.legislation_refs.map((l) => (
                      <span
                        key={l}
                        className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Modelos copiáveis */}
                {pop.templates_json.length > 0 && (
                  <div className="mt-4 space-y-2 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
                    <p className="text-xs font-bold text-[#00277A]">
                      Textos Padrão Copiáveis ({pop.templates_json.length})
                    </p>
                    {pop.templates_json.map((tpl, idx) => {
                      const key = `${pop.code}-${idx}`;
                      return (
                        <div
                          key={key}
                          className="rounded-lg border border-blue-100 bg-white p-3"
                        >
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-800">
                              {tpl.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyTemplate(key, tpl.text)}
                              className="inline-flex items-center gap-1 rounded-md bg-[#1867D2] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#1455B0]"
                            >
                              {copiedKey === key ? (
                                <>
                                  <Check className="h-3 w-3" /> Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" /> Copiar modelo
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-slate-600">
                            {tpl.text}
                          </pre>
                        </div>
                      );
                    })}
                  </div>
                )}

                <details className="mt-3">
                  <summary className="cursor-pointer text-xs font-semibold text-[#1867D2] hover:underline">
                    Ver passo a passo completo ({pop.steps_json.length} itens)
                  </summary>
                  <div className="mt-2.5 space-y-1.5 border-l-2 border-slate-200 pl-3 text-xs text-slate-600">
                    {pop.steps_json.map((st) => (
                      <p key={st.order}>{st.text}</p>
                    ))}
                  </div>
                </details>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Modal Iniciar Processo Especial */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Iniciar Processo Especial Guiado"
        subtitle="As etapas do procedimento interno correspondente serão criadas automaticamente."
      >
        <form onSubmit={handleCreateProcess} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tipo de Processo (Template POP)
            </label>
            <select
              value={pType}
              onChange={(e) => {
                const nextType = e.target.value as SpecialProcessType;
                setPType(nextType);
                setPSector(PROCESS_TEMPLATES[nextType].defaultSector);
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {(Object.keys(PROCESS_TEMPLATES) as SpecialProcessType[]).map((k) => (
                <option key={k} value={k}>
                  {PROCESS_TEMPLATES[k].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Título / Identificação do Processo
            </label>
            <input
              type="text"
              required
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="Ex: Comissionamento Maj Silva / GRAT REP Missão Brasília"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Setor Envolvido
              </label>
              <input
                type="text"
                value={pSector}
                onChange={(e) => setPSector(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Responsável
              </label>
              <input
                type="text"
                value={pResponsible}
                onChange={(e) => setPResponsible(e.target.value)}
                placeholder="Ex: Cap Max"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Data Início
              </label>
              <input
                type="date"
                value={pStartDate}
                onChange={(e) => setPStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Prazo Final
              </label>
              <input
                type="date"
                value={pDueDate}
                onChange={(e) => setPDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            {pType === "comissionamento" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Duração (dias)
                </label>
                <input
                  type="number"
                  value={pDurationDays}
                  onChange={(e) => setPDurationDays(e.target.value)}
                  placeholder="Ex: 60"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            )}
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
              className="rounded-lg bg-[#00277A] px-4 py-2 text-xs font-semibold text-white"
            >
              Criar Processo
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
