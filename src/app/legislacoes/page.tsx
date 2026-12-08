"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Link2,
  Plus,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import type {
  LegislationStatus,
  NormativeSearchResult,
  NormType,
} from "@/lib/types";

const NORM_TYPES: NormType[] = [
  "ICA",
  "MCA",
  "RADA",
  "Lei",
  "Decreto",
  "Portaria",
  "Ofício",
  "MD",
  "FAX",
  "Outro",
];

export default function LegislacoesPage() {
  const {
    data,
    searchNormative,
    upsertSubject,
    deleteSubject,
    upsertLegislation,
    deleteLegislation,
    upsertSubjectLegislation,
    deleteSubjectLegislation,
  } = useSaci();

  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"all" | "subject" | "legislation">("all");
  const [normTypeFilter, setNormTypeFilter] = useState<string>("TODOS");
  const [statusFilter, setStatusFilter] = useState<string>("TODOS");
  const [results, setResults] = useState<NormativeSearchResult>({
    subjects: [],
    legislations: [],
  });

  // Modais CRUD
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subId, setSubId] = useState<number | undefined>();
  const [subName, setSubName] = useState("");
  const [subCat, setSubCat] = useState("Contas e Finanças");
  const [subSummary, setSubSummary] = useState("");
  const [subTags, setSubTags] = useState("");

  const [legModalOpen, setLegModalOpen] = useState(false);
  const [legId, setLegId] = useState<number | undefined>();
  const [legCode, setLegCode] = useState("");
  const [legTitle, setLegTitle] = useState("");
  const [legType, setLegType] = useState<NormType>("ICA");
  const [legBody, setLegBody] = useState("COMAER");
  const [legStatus, setLegStatus] = useState<LegislationStatus>("vigente");
  const [legSummary, setLegSummary] = useState("");
  const [legUrl, setLegUrl] = useState("");

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkSubId, setLinkSubId] = useState<number>(0);
  const [linkLegId, setLinkLegId] = useState<number>(0);
  const [linkArticle, setLinkArticle] = useState("");
  const [linkDeadline, setLinkDeadline] = useState("");
  const [linkNotes, setLinkNotes] = useState("");

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active || typeof window === "undefined") return;
      const sp = new URLSearchParams(window.location.search);
      const q = sp.get("q");
      const m = sp.get("mode");
      if (q) setQuery(q);
      if (m === "subject" || m === "legislation" || m === "all") setMode(m);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!data) return;
    let active = true;
    void searchNormative(query, mode).then((res) => {
      if (active) setResults(res);
    });
    return () => {
      active = false;
    };
  }, [data, query, mode, searchNormative]);

  if (!data) return null;

  const filteredLegislations = results.legislations.filter((l) => {
    if (normTypeFilter !== "TODOS" && l.norm_type !== normTypeFilter) return false;
    if (statusFilter !== "TODOS" && l.status !== statusFilter) return false;
    return true;
  });

  async function saveSubject(e: React.FormEvent) {
    e.preventDefault();
    await upsertSubject({
      id: subId,
      name: subName.trim(),
      category: subCat.trim(),
      summary: subSummary.trim() || null,
      tags: subTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setSubModalOpen(false);
  }

  async function saveLegislation(e: React.FormEvent) {
    e.preventDefault();
    await upsertLegislation({
      id: legId,
      code: legCode.trim(),
      title: legTitle.trim(),
      norm_type: legType,
      issuing_body: legBody.trim(),
      status: legStatus,
      summary: legSummary.trim() || null,
      url: legUrl.trim() || null,
    });
    setLegModalOpen(false);
  }

  async function saveLink(e: React.FormEvent) {
    e.preventDefault();
    if (!linkSubId || !linkLegId) return;
    await upsertSubjectLegislation({
      subject_id: linkSubId,
      legislation_id: linkLegId,
      article_reference: linkArticle.trim() || "Geral",
      deadline_rule: linkDeadline.trim() || null,
      practical_notes: linkNotes.trim() || null,
    });
    setLinkModalOpen(false);
  }

  return (
    <div className="space-y-5">
      {/* Barra de Pesquisa Bidirecional e Ações de Lançamento */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Base Normativa: Assuntos e Legislações de Referência
            </h2>
            <p className="text-xs text-slate-500">
              Pesquise por <strong>Assunto</strong> (ex: &ldquo;patrimônio&rdquo;, &ldquo;contrato&rdquo;) ou por <strong>Legislação</strong> (ex: &ldquo;ICA 179-1&rdquo;, &ldquo;12.813&rdquo;).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSubId(undefined);
                setSubName("");
                setSubCat("Contas e Finanças");
                setSubSummary("");
                setSubTags("");
                setSubModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#001C59]"
            >
              <Plus className="h-3.5 w-3.5" />
              Lançar Assunto
            </button>
            <button
              type="button"
              onClick={() => {
                setLegId(undefined);
                setLegCode("");
                setLegTitle("");
                setLegType("ICA");
                setLegBody("COMAER");
                setLegStatus("vigente");
                setLegSummary("");
                setLegUrl("");
                setLegModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1867D2] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1455B0]"
            >
              <Plus className="h-3.5 w-3.5" />
              Lançar Legislação
            </button>
            <button
              type="button"
              onClick={() => {
                setLinkSubId(data.subjects[0]?.id ?? 0);
                setLinkLegId(data.legislations[0]?.id ?? 0);
                setLinkArticle("");
                setLinkDeadline("");
                setLinkNotes("");
                setLinkModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Link2 className="h-3.5 w-3.5 text-[#1867D2]" />
              Vincular Assunto ↔ Legislação
            </button>
          </div>
        </div>

        {/* Busca */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[260px] flex-1">
            <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Digite assunto, sigla da norma, item ou prazo (ex: BMP, ICA 179-1, 2 dias úteis)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-800 focus:border-[#1867D2] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            {(
              [
                { id: "all", label: "Tudo" },
                { id: "subject", label: "Por Assunto" },
                { id: "legislation", label: "Por Legislação" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 whitespace-nowrap transition",
                  mode === opt.id
                    ? "bg-[#1867D2] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 gap-2">
            <select
              aria-label="Filtrar por tipo de norma"
              value={normTypeFilter}
              onChange={(e) => setNormTypeFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700"
            >
              <option value="TODOS">Todos os Tipos</option>
              {NORM_TYPES.map((nt) => (
                <option key={nt} value={nt}>
                  {nt}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrar por vigência"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700"
            >
              <option value="TODOS">Todos os Status</option>
              <option value="vigente">Vigente</option>
              <option value="alterada">Alterada</option>
              <option value="revogada">Revogada</option>
            </select>
          </div>
        </div>
      </section>

      {/* Resultados Lado a Lado / Bidirecional */}
      <div className={cn("grid gap-5", mode === "all" ? "lg:grid-cols-2" : "grid-cols-1")}>
        {/* Coluna de Assuntos */}
        {(mode === "all" || mode === "subject") && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#00277A]">
                <Tag className="h-4 w-4" />
                Assuntos ({results.subjects.length})
              </h3>
            </div>

            {results.subjects.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Nenhum assunto encontrado para &ldquo;{query}&rdquo;.
              </div>
            ) : (
              results.subjects.map((sub) => (
                <article
                  key={sub.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#00277A]">
                        {sub.category}
                      </span>
                      <h4 className="mt-1 text-sm font-bold text-slate-800">{sub.name}</h4>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLinkSubId(sub.id);
                          setLinkLegId(data.legislations[0]?.id ?? 0);
                          setLinkArticle("");
                          setLinkDeadline("");
                          setLinkNotes("");
                          setLinkModalOpen(true);
                        }}
                        title="Vincular nova legislação"
                        className="rounded p-1.5 text-[#1867D2] hover:bg-blue-50"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteSubject(sub.id)}
                        title="Excluir assunto"
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {sub.summary && (
                    <p className="mt-1.5 text-xs text-slate-600">{sub.summary}</p>
                  )}

                  {/* Legislações vinculadas */}
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                    {sub.legislations.length === 0 ? (
                      <p className="text-[11px] text-slate-400">
                        Nenhuma legislação vinculada ainda.
                      </p>
                    ) : (
                      sub.legislations.map((lk) => (
                        <div
                          key={lk.link_id}
                          className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setQuery(lk.code);
                                  setMode("legislation");
                                }}
                                className="font-bold text-[#1867D2] hover:underline"
                              >
                                {lk.code}
                              </button>
                              <span className="font-medium text-slate-700">
                                • {lk.article_reference}
                              </span>
                              {lk.deadline_rule && (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                  Prazo: {lk.deadline_rule}
                                </span>
                              )}
                            </div>
                            {lk.practical_notes && (
                              <p className="mt-1 text-[11px] text-slate-600">
                                {lk.practical_notes}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void deleteSubjectLegislation(lk.link_id)}
                            title="Remover vínculo"
                            className="text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* Coluna de Legislações */}
        {(mode === "all" || mode === "legislation") && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#00277A]">
                <BookOpen className="h-4 w-4" />
                Legislações de Referência ({filteredLegislations.length})
              </h3>
            </div>

            {filteredLegislations.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Nenhuma legislação encontrada para &ldquo;{query}&rdquo;.
              </div>
            ) : (
              filteredLegislations.map((leg) => (
                <article
                  key={leg.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#00277A] px-2 py-0.5 text-[10px] font-bold text-white">
                          {leg.norm_type}
                        </span>
                        <span
                          className={cn(
                            "rounded px-2 py-0.5 text-[10px] font-bold uppercase",
                            leg.status === "vigente"
                              ? "bg-emerald-100 text-emerald-700"
                              : leg.status === "alterada"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-700"
                          )}
                        >
                          {leg.status}
                        </span>
                        <span className="text-[11px] text-slate-500">{leg.issuing_body}</span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-bold text-slate-800">
                        {leg.code} — {leg.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteLegislation(leg.id)}
                      title="Excluir legislação"
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {leg.summary && (
                    <p className="mt-1.5 text-xs text-slate-600">{leg.summary}</p>
                  )}

                  {/* Assuntos regidos por esta legislação */}
                  <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                      <FileText className="h-3 w-3" /> Assuntos e prazos regidos por esta norma:
                    </p>
                    {leg.subjects.length === 0 ? (
                      <p className="text-[11px] text-slate-400">Sem assuntos vinculados.</p>
                    ) : (
                      leg.subjects.map((subLk) => (
                        <div
                          key={subLk.link_id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setQuery(subLk.name);
                              setMode("subject");
                            }}
                            className="text-left font-semibold text-[#1867D2] hover:underline"
                          >
                            {subLk.name}
                          </button>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                            <span>{subLk.article_reference}</span>
                            {subLk.deadline_rule && (
                              <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-[#00277A]">
                                {subLk.deadline_rule}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </article>
              ))
            )}
          </section>
        )}
      </div>

      {/* Modal Lançar Assunto */}
      <Modal
        open={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        title="Lançar Assunto de Controle Interno"
      >
        <form onSubmit={saveSubject} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nome do Assunto
            </label>
            <input
              type="text"
              required
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              placeholder="Ex: Diárias e Passagens (PCDP)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Categoria</label>
            <input
              type="text"
              required
              value={subCat}
              onChange={(e) => setSubCat(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Resumo</label>
            <textarea
              rows={3}
              value={subSummary}
              onChange={(e) => setSubSummary(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Palavras-chave (separadas por vírgula)
            </label>
            <input
              type="text"
              value={subTags}
              onChange={(e) => setSubTags(e.target.value)}
              placeholder="Ex: SCDP, OS, diárias"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#00277A] px-4 py-2 text-xs font-semibold text-white"
            >
              Salvar Assunto
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Lançar Legislação */}
      <Modal
        open={legModalOpen}
        onClose={() => setLegModalOpen(false)}
        title="Lançar Legislação de Referência"
      >
        <form onSubmit={saveLegislation} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Código / Sigla
              </label>
              <input
                type="text"
                required
                value={legCode}
                onChange={(e) => setLegCode(e.target.value)}
                placeholder="Ex: ICA 179-1"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Tipo</label>
              <select
                value={legType}
                onChange={(e) => setLegType(e.target.value as NormType)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {NORM_TYPES.map((nt) => (
                  <option key={nt} value={nt}>
                    {nt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Vigência</label>
              <select
                value={legStatus}
                onChange={(e) => setLegStatus(e.target.value as LegislationStatus)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="vigente">Vigente</option>
                <option value="alterada">Alterada</option>
                <option value="revogada">Revogada</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Título / Ementa
            </label>
            <input
              type="text"
              required
              value={legTitle}
              onChange={(e) => setLegTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Órgão Emissor
            </label>
            <input
              type="text"
              required
              value={legBody}
              onChange={(e) => setLegBody(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Resumo</label>
            <textarea
              rows={3}
              value={legSummary}
              onChange={(e) => setLegSummary(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLegModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white"
            >
              Salvar Legislação
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Vincular Assunto <-> Legislação */}
      <Modal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        title="Vincular Assunto à Legislação"
      >
        <form onSubmit={saveLink} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Assunto</label>
            <select
              value={linkSubId}
              onChange={(e) => setLinkSubId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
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
              value={linkLegId}
              onChange={(e) => setLinkLegId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {data.legislations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code} — {l.title}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Item / Artigo / Módulo
              </label>
              <input
                type="text"
                required
                value={linkArticle}
                onChange={(e) => setLinkArticle(e.target.value)}
                placeholder="Ex: Item 5.7.2.4"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Prazo Normativo
              </label>
              <input
                type="text"
                value={linkDeadline}
                onChange={(e) => setLinkDeadline(e.target.value)}
                placeholder="Ex: 2 dias úteis"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Observações Práticas da ACI
            </label>
            <textarea
              rows={2}
              value={linkNotes}
              onChange={(e) => setLinkNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLinkModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white"
            >
              Criar Vínculo
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
