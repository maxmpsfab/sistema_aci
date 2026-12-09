"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileText,
  FolderOpen,
  Link2,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import { useSaci } from "@/lib/data/saci-store";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import { NORM_TYPES } from "@/lib/types";
import type {
  Legislation,
  LegislationStatus,
  NormativeSearchResult,
  NormType,
  Subject,
} from "@/lib/types";

/** Pasta raiz padrão do repositório local de legislações (pode ser alterada na tela). */
const DEFAULT_ROOT_PATH = "C:\\Users\\maxmps\\Desktop\\Legislações";
const ROOT_PATH_STORAGE_KEY = "saci.legislacoes.rootPath";
const PAGE_SIZE = 40;

function buildFullPath(root: string, relative: string): string {
  const cleanRoot = root.replace(/[\\/]+$/, "");
  const cleanRel = relative.replace(/\//g, "\\").replace(/^\\+/, "");
  return `${cleanRoot}\\${cleanRel}`;
}

function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const [y, m, d] = iso.slice(0, 10).split("-");
  if (!y || !m || !d) return null;
  return `${d}/${m}/${y}`;
}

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
  const [categoryFilter, setCategoryFilter] = useState<string>("TODAS");
  const [paging, setPaging] = useState<{ key: string; count: number }>({
    key: "",
    count: PAGE_SIZE,
  });
  const [rootPath, setRootPath] = useState(DEFAULT_ROOT_PATH);
  const [editingRoot, setEditingRoot] = useState(false);
  const [rootDraft, setRootDraft] = useState(DEFAULT_ROOT_PATH);
  const [copiedId, setCopiedId] = useState<number | null>(null);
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
  const [legCategory, setLegCategory] = useState("");
  const [legFilePath, setLegFilePath] = useState("");
  const [legPublishedAt, setLegPublishedAt] = useState("");

  const [subCategoryFilter, setSubCategoryFilter] = useState<string>("TODAS");

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkId, setLinkId] = useState<number | undefined>();
  const [linkLegFilter, setLinkLegFilter] = useState("");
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
      const storedRoot = window.localStorage.getItem(ROOT_PATH_STORAGE_KEY);
      if (storedRoot) {
        setRootPath(storedRoot);
        setRootDraft(storedRoot);
      }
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

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of data?.legislations ?? []) {
      const cat = l.category?.trim() || "Sem categoria";
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [data?.legislations]);

  const subjectCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of data?.subjects ?? []) {
      const cat = s.category?.trim() || "Geral";
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  }, [data?.subjects]);

  // A paginação volta ao início sempre que a busca ou os filtros mudam.
  const filterKey = [query, mode, normTypeFilter, statusFilter, categoryFilter].join("|");
  const visibleCount = paging.key === filterKey ? paging.count : PAGE_SIZE;

  if (!data) return null;

  const filteredLegislations = results.legislations.filter((l) => {
    if (normTypeFilter !== "TODOS" && l.norm_type !== normTypeFilter) return false;
    if (statusFilter !== "TODOS" && l.status !== statusFilter) return false;
    if (categoryFilter !== "TODAS" && (l.category?.trim() || "Sem categoria") !== categoryFilter)
      return false;
    return true;
  });
  const visibleLegislations = filteredLegislations.slice(0, visibleCount);
  const filteredSubjects = results.subjects.filter(
    (sub) => subCategoryFilter === "TODAS" || (sub.category?.trim() || "Geral") === subCategoryFilter
  );
  const sortedSubjectOptions = [...data.subjects].sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR")
  );
  const linkLegOptions = (() => {
    const tokens = linkLegFilter
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const list = data.legislations.filter((l) => {
      if (l.id === linkLegId) return true;
      if (tokens.length === 0) return true;
      const hay = `${l.code} ${l.title} ${l.category ?? ""}`
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
    return list.sort((a, b) => a.code.localeCompare(b.code, "pt-BR"));
  })();

  async function runSafely(action: () => Promise<void>): Promise<boolean> {
    try {
      await action();
      return true;
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : String(err);
      const friendly = /duplicate|unique/i.test(msg)
        ? "Já existe um registro igual (mesmo nome, ou mesmo vínculo com o mesmo item/artigo)."
        : msg;
      window.alert(`Não foi possível salvar.\n\n${friendly}`);
      return false;
    }
  }

  function openSubjectModal(sub?: Subject) {
    setSubId(sub?.id);
    setSubName(sub?.name ?? "");
    setSubCat(sub?.category ?? (subCategoryFilter !== "TODAS" ? subCategoryFilter : "Contas e Finanças"));
    setSubSummary(sub?.summary ?? "");
    setSubTags(sub?.tags?.join(", ") ?? "");
    setSubModalOpen(true);
  }

  async function confirmDeleteSubject(sub: { id: number; name: string }) {
    const ok = window.confirm(
      `Excluir o assunto "${sub.name}"?\n\nOs vínculos com legislações serão removidos e as tarefas ligadas a ele ficarão sem assunto. As legislações não são apagadas.`
    );
    if (!ok) return;
    await runSafely(() => deleteSubject(sub.id));
  }

  function openLinkModal(opts: {
    linkId?: number;
    subjectId?: number;
    legislationId?: number;
    article?: string;
    deadline?: string | null;
    notes?: string | null;
  }) {
    setLinkId(opts.linkId);
    setLinkSubId(opts.subjectId ?? sortedSubjectOptions[0]?.id ?? 0);
    setLinkLegId(opts.legislationId ?? 0);
    setLinkLegFilter("");
    setLinkArticle(opts.article ?? "");
    setLinkDeadline(opts.deadline ?? "");
    setLinkNotes(opts.notes ?? "");
    setLinkModalOpen(true);
  }

  async function confirmDeleteLink(linkIdToDelete: number, label: string) {
    const ok = window.confirm(`Remover o vínculo ${label}?`);
    if (!ok) return;
    await runSafely(() => deleteSubjectLegislation(linkIdToDelete));
  }

  function openLegislationModal(leg?: Legislation) {
    setLegId(leg?.id);
    setLegCode(leg?.code ?? "");
    setLegTitle(leg?.title ?? "");
    setLegType(leg?.norm_type ?? "ICA");
    setLegBody(leg?.issuing_body ?? "COMAER");
    setLegStatus(leg?.status ?? "vigente");
    setLegSummary(leg?.summary ?? "");
    setLegUrl(leg?.url ?? "");
    setLegCategory(leg?.category ?? (categoryFilter !== "TODAS" ? categoryFilter : ""));
    setLegFilePath(leg?.file_path ?? "");
    setLegPublishedAt(leg?.published_at?.slice(0, 10) ?? "");
    setLegModalOpen(true);
  }

  async function confirmDeleteLegislation(leg: Legislation) {
    const ok = window.confirm(
      `Excluir a referência "${leg.code}" do repositório?\n\nO arquivo na sua pasta não é apagado; só a referência no SACI.`
    );
    if (!ok) return;
    await deleteLegislation(leg.id);
  }

  async function copyPath(leg: Legislation) {
    if (!leg.file_path) return;
    const full = buildFullPath(rootPath, leg.file_path);
    try {
      await navigator.clipboard.writeText(full);
      setCopiedId(leg.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === leg.id ? null : cur)), 2000);
    } catch {
      window.prompt("Copie o caminho do arquivo:", full);
    }
  }

  function saveRootPath() {
    const next = rootDraft.trim() || DEFAULT_ROOT_PATH;
    setRootPath(next);
    setRootDraft(next);
    window.localStorage.setItem(ROOT_PATH_STORAGE_KEY, next);
    setEditingRoot(false);
  }

  async function saveSubject(e: React.FormEvent) {
    e.preventDefault();
    const ok = await runSafely(() =>
      upsertSubject({
        id: subId,
        name: subName.trim(),
        category: subCat.trim() || "Geral",
        summary: subSummary.trim() || null,
        tags: subTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      })
    );
    if (ok) setSubModalOpen(false);
  }

  async function saveLegislation(e: React.FormEvent) {
    e.preventDefault();
    const ok = await runSafely(() =>
      upsertLegislation({
        id: legId,
        code: legCode.trim(),
        title: legTitle.trim(),
        norm_type: legType,
        issuing_body: legBody.trim(),
        status: legStatus,
        summary: legSummary.trim() || null,
        url: legUrl.trim() || null,
        category: legCategory.trim() || null,
        file_path: legFilePath.trim().replace(/\//g, "\\") || null,
        published_at: legPublishedAt || null,
      })
    );
    if (ok) setLegModalOpen(false);
  }

  async function saveLink(e: React.FormEvent) {
    e.preventDefault();
    if (!linkSubId || !linkLegId) return;
    const ok = await runSafely(() =>
      upsertSubjectLegislation({
        id: linkId,
        subject_id: linkSubId,
        legislation_id: linkLegId,
        article_reference: linkArticle.trim() || "Geral",
        deadline_rule: linkDeadline.trim() || null,
        practical_notes: linkNotes.trim() || null,
      })
    );
    if (ok) setLinkModalOpen(false);
  }

  return (
    <div className="space-y-5">
      {/* Barra de Pesquisa Bidirecional e Ações de Lançamento */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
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
              onClick={() => openSubjectModal()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#001C59]"
            >
              <Plus className="h-3.5 w-3.5" />
              Lançar Assunto
            </button>
            <button
              type="button"
              onClick={() => openLegislationModal()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1867D2] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1455B0]"
            >
              <Plus className="h-3.5 w-3.5" />
              Lançar Legislação
            </button>
            <button
              type="button"
              onClick={() => openLinkModal({})}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Link2 className="h-3.5 w-3.5 text-[#1867D2]" />
              Vincular Assunto ↔ Legislação
            </button>
          </div>
        </div>

        {/* Busca */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative w-full min-w-0 flex-1 sm:w-auto sm:min-w-[260px]">
            <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Digite assunto, sigla da norma, item ou prazo (ex: BMP, ICA 179-1, 2 dias úteis)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-800 focus:border-[#1867D2] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex max-w-full shrink-0 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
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

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0 sm:flex-wrap">
            <select
              aria-label="Filtrar por categoria"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-w-0 rounded-xl border sm:max-w-[220px] border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-700"
            >
              <option value="TODAS">Todas as Categorias</option>
              {categories.map(([cat, count]) => (
                <option key={cat} value={cat}>
                  {cat} ({count})
                </option>
              ))}
            </select>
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
                Assuntos ({filteredSubjects.length})
              </h3>
              <select
                aria-label="Filtrar assuntos por categoria"
                value={subCategoryFilter}
                onChange={(e) => setSubCategoryFilter(e.target.value)}
                className="max-w-[55%] rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-700"
              >
                <option value="TODAS">Todas as categorias</option>
                {subjectCategories.map(([cat, n]) => (
                  <option key={cat} value={cat}>
                    {cat} ({n})
                  </option>
                ))}
              </select>
            </div>

            {filteredSubjects.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Nenhum assunto encontrado{query ? <> para &ldquo;{query}&rdquo;</> : null}.
              </div>
            ) : (
              filteredSubjects.map((sub) => (
                <article
                  key={sub.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => setSubCategoryFilter(sub.category?.trim() || "Geral")}
                        className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#00277A] hover:bg-blue-100"
                      >
                        {sub.category}
                      </button>
                      <h4 className="mt-1 text-sm font-bold text-slate-800">{sub.name}</h4>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => openLinkModal({ subjectId: sub.id })}
                        title="Vincular nova legislação"
                        className="rounded p-1.5 text-[#1867D2] hover:bg-blue-50"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openSubjectModal(sub)}
                        title="Editar assunto"
                        className="rounded p-1.5 text-[#1867D2] hover:bg-blue-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void confirmDeleteSubject(sub)}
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
                  {sub.tags?.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {sub.tags.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setQuery(t)}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600 hover:bg-slate-200"
                        >
                          #{t}
                        </button>
                      ))}
                    </div>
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
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                openLinkModal({
                                  linkId: lk.link_id,
                                  subjectId: sub.id,
                                  legislationId: lk.legislation_id,
                                  article: lk.article_reference,
                                  deadline: lk.deadline_rule,
                                  notes: lk.practical_notes,
                                })
                              }
                              title="Editar vínculo"
                              className="text-slate-400 hover:text-[#1867D2]"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void confirmDeleteLink(lk.link_id, `${sub.name} ↔ ${lk.code}`)
                              }
                              title="Remover vínculo"
                              className="text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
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

        {/* Coluna de Legislações */}
        {(mode === "all" || mode === "legislation") && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#00277A]">
                <BookOpen className="h-4 w-4" />
                Legislações de Referência ({filteredLegislations.length})
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
              <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#1867D2]" />
              <span className="font-semibold">Pasta do repositório:</span>
              {editingRoot ? (
                <>
                  <input
                    type="text"
                    aria-label="Pasta raiz do repositório"
                    value={rootDraft}
                    onChange={(e) => setRootDraft(e.target.value)}
                    className="min-w-[220px] flex-1 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={saveRootPath}
                    className="rounded bg-[#1867D2] px-2 py-1 font-semibold text-white"
                  >
                    Salvar
                  </button>
                </>
              ) : (
                <>
                  <code className="break-all">{rootPath}</code>
                  <button
                    type="button"
                    onClick={() => setEditingRoot(true)}
                    className="font-semibold text-[#1867D2] hover:underline"
                  >
                    alterar
                  </button>
                </>
              )}
              <span className="w-full text-[10px] text-slate-400">
                Só as referências ficam no SACI. Use &ldquo;Copiar caminho&rdquo; e cole no Explorador de Arquivos para abrir o documento.
              </span>
            </div>

            {filteredLegislations.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                Nenhuma legislação encontrada para &ldquo;{query}&rdquo;.
              </div>
            ) : (
              visibleLegislations.map((leg) => (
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
                        {formatDate(leg.published_at) && (
                          <span className="text-[11px] text-slate-400">
                            • {formatDate(leg.published_at)}
                          </span>
                        )}
                      </div>
                      {leg.category && (
                        <button
                          type="button"
                          onClick={() => setCategoryFilter(leg.category?.trim() || "Sem categoria")}
                          className="mt-1 inline-block rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#00277A] hover:bg-blue-100"
                        >
                          {leg.category}
                        </button>
                      )}
                      <h4 className="mt-1.5 text-sm font-bold text-slate-800">
                        {leg.code} — {leg.title}
                      </h4>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => openLegislationModal(leg)}
                        title="Editar legislação"
                        className="rounded p-1.5 text-[#1867D2] hover:bg-blue-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void confirmDeleteLegislation(leg)}
                        title="Excluir legislação"
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {leg.summary && (
                    <p className="mt-1.5 text-xs text-slate-600">{leg.summary}</p>
                  )}

                  {(leg.file_path || leg.url) && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                      {leg.file_path && (
                        <>
                          <code
                            className="min-w-0 flex-1 truncate rounded bg-slate-50 px-2 py-1 text-slate-600"
                            title={buildFullPath(rootPath, leg.file_path)}
                          >
                            {leg.file_path}
                          </code>
                          <button
                            type="button"
                            onClick={() => void copyPath(leg)}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {copiedId === leg.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" /> Copiado
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copiar caminho
                              </>
                            )}
                          </button>
                        </>
                      )}
                      {leg.url && (
                        <a
                          href={leg.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 font-semibold text-[#1867D2] hover:bg-blue-50"
                        >
                          <ExternalLink className="h-3 w-3" /> Abrir link
                        </a>
                      )}
                    </div>
                  )}

                  {/* Assuntos regidos por esta legislação */}
                  <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <FileText className="h-3 w-3" /> Assuntos e prazos regidos por esta norma:
                      </p>
                      <button
                        type="button"
                        onClick={() => openLinkModal({ legislationId: leg.id })}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-[#1867D2] hover:bg-blue-50"
                      >
                        <Link2 className="h-3 w-3" /> Vincular assunto
                      </button>
                    </div>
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
                            <button
                              type="button"
                              onClick={() =>
                                openLinkModal({
                                  linkId: subLk.link_id,
                                  subjectId: subLk.subject_id,
                                  legislationId: leg.id,
                                  article: subLk.article_reference,
                                  deadline: subLk.deadline_rule,
                                  notes: subLk.practical_notes,
                                })
                              }
                              title="Editar vínculo"
                              className="text-slate-400 hover:text-[#1867D2]"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void confirmDeleteLink(subLk.link_id, `${subLk.name} ↔ ${leg.code}`)
                              }
                              title="Remover vínculo"
                              className="text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </article>
              ))
            )}

            {filteredLegislations.length > visibleCount && (
              <button
                type="button"
                onClick={() => setPaging({ key: filterKey, count: visibleCount + PAGE_SIZE })}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-[#1867D2] hover:bg-blue-50"
              >
                Mostrar mais ({filteredLegislations.length - visibleCount} restantes)
              </button>
            )}
          </section>
        )}
      </div>

      {/* Modal Lançar Assunto */}
      <Modal
        open={subModalOpen}
        onClose={() => setSubModalOpen(false)}
        title={subId ? "Editar Assunto" : "Lançar Assunto de Controle Interno"}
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
              list="subject-categories"
              value={subCat}
              onChange={(e) => setSubCat(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <datalist id="subject-categories">
              {subjectCategories.map(([cat]) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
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
              {subId ? "Salvar Alterações" : "Salvar Assunto"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Lançar Legislação */}
      <Modal
        open={legModalOpen}
        onClose={() => setLegModalOpen(false)}
        title={legId ? "Editar Legislação de Referência" : "Lançar Legislação de Referência"}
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
          <div className="grid gap-3 sm:grid-cols-2">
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Data de Publicação
              </label>
              <input
                type="date"
                value={legPublishedAt}
                onChange={(e) => setLegPublishedAt(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Categoria (pasta)
            </label>
            <input
              type="text"
              list="legislation-categories"
              value={legCategory}
              onChange={(e) => setLegCategory(e.target.value)}
              placeholder="Ex: Compras / Aquisição Exterior"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <datalist id="legislation-categories">
              {categories.map(([cat]) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Arquivo (caminho dentro da pasta do repositório)
            </label>
            <input
              type="text"
              value={legFilePath}
              onChange={(e) => setLegFilePath(e.target.value)}
              placeholder="Ex: Compras\Parecer n 00017_2024_CNLCA_CGU_AGU.pdf"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs"
            />
            <p className="mt-1 text-[10px] text-slate-400">
              Só o caminho é salvo. O arquivo continua na sua pasta {rootPath}.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Link externo (opcional)
            </label>
            <input
              type="url"
              value={legUrl}
              onChange={(e) => setLegUrl(e.target.value)}
              placeholder="https://..."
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
        title={linkId ? "Editar Vínculo Assunto ↔ Legislação" : "Vincular Assunto à Legislação"}
      >
        <form onSubmit={saveLink} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Assunto</label>
            <select
              value={linkSubId}
              onChange={(e) => setLinkSubId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {sortedSubjectOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Legislação</label>
            <input
              type="text"
              value={linkLegFilter}
              onChange={(e) => setLinkLegFilter(e.target.value)}
              placeholder="Filtrar por código, título ou categoria..."
              className="mb-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
            />
            <select
              required
              value={linkLegId || ""}
              onChange={(e) => setLinkLegId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="" disabled>
                Selecione ({linkLegOptions.length} encontradas)
              </option>
              {linkLegOptions.map((l) => (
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
                value={linkArticle}
                onChange={(e) => setLinkArticle(e.target.value)}
                placeholder="Ex: Item 5.7.2.4 (vazio = Geral)"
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
              {linkId ? "Salvar Alterações" : "Criar Vínculo"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
