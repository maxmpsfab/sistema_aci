"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSignature,
  Pencil,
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
  SpecialProcess,
  SpecialProcessStatus,
  TaskInstance,
  TaskKind,
  TaskPriority,
  TaskStatus,
  TaskTemplate,
} from "@/lib/types";

const MONTH_SHORT_PT = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

type ModalMode =
  | { type: "create" }
  | { type: "edit-instance"; task: TaskInstance; template?: TaskTemplate | null }
  | { type: "edit-template"; template: TaskTemplate }
  | { type: "edit-special"; process: SpecialProcess };

type DeleteTarget =
  | { type: "instance"; task: TaskInstance }
  | { type: "template"; template: TaskTemplate; label: string }
  | { type: "special"; id: number; title: string };

export default function TarefasPage() {
  const {
    data,
    toggleTaskComplete,
    updateTaskStatus,
    createManualTask,
    saveTaskInstance,
    deleteTaskInstance,
    upsertTaskTemplate,
    deleteTaskTemplate,
    upsertSpecialProcess,
    deleteSpecialProcess,
  } = useSaci();

  const now = useMemo(() => new Date(), []);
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

  // Estado unificado do Modal de Criar / Editar Tarefa / Regra / Despacho / RAP
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [createKind, setCreateKind] = useState<TaskKind>("avulsa");
  const [editScope, setEditScope] = useState<"instance" | "template">("instance");

  // Campos do formulário de Criar / Editar
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tDueDate, setTDueDate] = useState(todayISO);
  const [tStartDate, setTStartDate] = useState(todayISO);
  const [tSector, setTSector] = useState("ACI");
  const [tDest, setTDest] = useState("IPEV");
  const [tSystem, setTSystem] = useState("SILOMS");
  const [tPriority, setTPriority] = useState<TaskPriority>("alta");
  const [tStatus, setTStatus] = useState<TaskStatus>("pendente");
  const [tLegId, setTLegId] = useState<string>("");
  const [tSubId, setTSubId] = useState<string>("");
  const [tArticle, setTArticle] = useState("");
  const [tEvidence, setTEvidence] = useState("");
  const [tNotes, setTNotes] = useState("");
  const [tProcCode, setTProcCode] = useState("");
  const [tRecurrence, setTRecurrence] = useState<RecurrenceType>("monthly_business_day");
  const [tDayValue, setTDayValue] = useState(2);
  const [tWindowEndDay, setTWindowEndDay] = useState<string>("");
  const [tMonthsFilter, setTMonthsFilter] = useState<number[]>([]);
  const [tTemplateKind, setTTemplateKind] = useState<TaskKind>("obrigacao_recorrente");
  const [spRefCode, setSpRefCode] = useState("");
  const [spStatus, setSpStatus] = useState<SpecialProcessStatus>("em_andamento");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Modal de Confirmação de Exclusão
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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
    const manual = data.taskInstances.filter(
      (t) => !t.template_id && t.status !== "cancelada"
    );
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
    const mapTpl = (tpl: TaskTemplate, pk: string): TaskInstance => {
      const existing = data.taskInstances.find(
        (i) => i.template_id === tpl.id && i.period_key === pk
      );
      if (existing) {
        return {
          ...existing,
          title: tpl.title,
          description: tpl.description,
          system_name: tpl.system_name,
          sector_sigla: tpl.sector_sigla,
          destination: tpl.destination,
          article_reference: tpl.article_reference,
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
  const tplMap = new Map(data.taskTemplates.map((t) => [t.id, t]));
  const despachos = data.specialProcesses.filter((p) => p.process_type === "despacho_diretor");
  const raps = data.specialProcesses.filter((p) => p.process_type === "restos_pagar");

  function populateFromTemplate(tpl: TaskTemplate) {
    setTTitle(tpl.title);
    setTDesc(tpl.description ?? "");
    setTSector(tpl.sector_sigla ?? "ACI");
    setTDest(tpl.destination ?? data?.organization.sigla ?? "IPEV");
    setTSystem(tpl.system_name ?? "");
    setTPriority(tpl.priority);
    setTLegId(tpl.legislation_id ? String(tpl.legislation_id) : "");
    setTSubId(tpl.subject_id ? String(tpl.subject_id) : "");
    setTArticle(tpl.article_reference ?? "");
    setTProcCode(tpl.procedure_code ?? "");
    setTRecurrence(tpl.recurrence_type);
    setTDayValue(tpl.day_value ?? 2);
    setTWindowEndDay(tpl.window_end_day ? String(tpl.window_end_day) : "");
    setTMonthsFilter(tpl.months_filter ?? []);
    setTTemplateKind(tpl.kind);
  }

  function populateFromInstance(task: TaskInstance) {
    setTTitle(task.title);
    setTDesc(task.description ?? "");
    setTDueDate(task.due_date);
    setTStartDate(task.start_date ?? task.due_date);
    setTSector(task.sector_sigla ?? "ACI");
    setTDest(task.destination ?? data?.organization.sigla ?? "IPEV");
    setTSystem(task.system_name ?? "");
    setTPriority(task.priority);
    setTStatus(task.status);
    setTLegId(task.legislation_id ? String(task.legislation_id) : "");
    setTSubId(task.subject_id ? String(task.subject_id) : "");
    setTArticle(task.article_reference ?? "");
    setTEvidence(task.evidence_ref ?? "");
    setTNotes(task.notes ?? "");
  }

  function openCreateModal(defaultKind: TaskKind = "avulsa") {
    setFormError(null);
    setCreateKind(defaultKind);
    setTTitle("");
    setTDesc("");
    setTDueDate(todayISO);
    setTStartDate(todayISO);
    setTSector("ACI");
    setTDest(data?.organization.sigla ?? "IPEV");
    setTSystem("SILOMS");
    setTPriority("alta");
    setTStatus("pendente");
    setTLegId("");
    setTSubId("");
    setTArticle("");
    setTEvidence("");
    setTNotes("");
    setTProcCode("");
    setTRecurrence(defaultKind === "rotina_checklist" ? "daily" : "monthly_business_day");
    setTDayValue(2);
    setTWindowEndDay("");
    setTMonthsFilter([]);
    setTTemplateKind(defaultKind);
    setModalMode({ type: "create" });
  }

  function openEditInstanceModal(task: TaskInstance) {
    setFormError(null);
    const parentTpl = task.template_id ? tplMap.get(task.template_id) ?? null : null;
    setEditScope("instance");
    populateFromInstance(task);
    if (parentTpl) {
      setTProcCode(parentTpl.procedure_code ?? "");
      setTRecurrence(parentTpl.recurrence_type);
      setTDayValue(parentTpl.day_value ?? 2);
      setTWindowEndDay(parentTpl.window_end_day ? String(parentTpl.window_end_day) : "");
      setTMonthsFilter(parentTpl.months_filter ?? []);
      setTTemplateKind(parentTpl.kind);
    }
    setModalMode({ type: "edit-instance", task, template: parentTpl });
  }

  function openEditTemplateModal(template: TaskTemplate) {
    setFormError(null);
    populateFromTemplate(template);
    setModalMode({ type: "edit-template", template });
  }

  function openEditSpecialModal(proc: SpecialProcess) {
    setFormError(null);
    setTTitle(proc.title);
    setSpRefCode(proc.reference_code ?? "");
    setSpStatus(proc.status);
    setTNotes(proc.notes ?? "");
    setModalMode({ type: "edit-special", process: proc });
  }

  function openDeleteConfirm(target: DeleteTarget) {
    setDeleteError(null);
    setDeleteTarget(target);
  }

  function handleScopeSwitch(nextScope: "instance" | "template") {
    setFormError(null);
    setEditScope(nextScope);
    if (modalMode?.type === "edit-instance") {
      if (nextScope === "template" && modalMode.template) {
        populateFromTemplate(modalMode.template);
      } else if (nextScope === "instance") {
        populateFromInstance(modalMode.task);
      }
    }
  }

  function toggleMonthFilter(monthNum: number) {
    setTMonthsFilter((prev) =>
      prev.includes(monthNum)
        ? prev.filter((m) => m !== monthNum)
        : [...prev, monthNum].sort((a, b) => a - b)
    );
  }

  async function handleSaveModal(e: React.FormEvent) {
    e.preventDefault();
    if (!tTitle.trim() || !modalMode) return;
    setFormError(null);
    setSaving(true);
    try {
      if (modalMode.type === "create") {
        if (createKind === "avulsa") {
          await createManualTask({
            title: tTitle.trim(),
            description: tDesc.trim() || null,
            kind: "avulsa",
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
            evidence_ref: tEvidence.trim() || null,
            notes: tNotes.trim() || null,
          });
        } else {
          await upsertTaskTemplate({
            title: tTitle.trim(),
            description: tDesc.trim() || null,
            kind: createKind,
            system_name: tSystem.trim() || null,
            recurrence_type: tRecurrence,
            day_value: tRecurrence === "daily" ? null : tDayValue,
            window_end_day: tWindowEndDay ? Number(tWindowEndDay) : null,
            months_filter: tMonthsFilter.length > 0 ? tMonthsFilter : null,
            sector_sigla: tSector,
            destination: tDest,
            priority: tPriority,
            subject_id: tSubId ? Number(tSubId) : null,
            legislation_id: tLegId ? Number(tLegId) : null,
            article_reference: tArticle.trim() || null,
            procedure_code: tProcCode.trim() || null,
            active: true,
          });
        }
      } else if (modalMode.type === "edit-instance") {
        if (editScope === "template" && modalMode.template) {
          await upsertTaskTemplate(
            {
              id: modalMode.template.id,
              title: tTitle.trim(),
              description: tDesc.trim() || null,
              kind: tTemplateKind,
              system_name: tSystem.trim() || null,
              recurrence_type: tRecurrence,
              day_value: tRecurrence === "daily" ? null : tDayValue,
              window_end_day: tWindowEndDay ? Number(tWindowEndDay) : null,
              months_filter: tMonthsFilter.length > 0 ? tMonthsFilter : null,
              sector_sigla: tSector,
              destination: tDest,
              priority: tPriority,
              subject_id: tSubId ? Number(tSubId) : null,
              legislation_id: tLegId ? Number(tLegId) : null,
              article_reference: tArticle.trim() || null,
              procedure_code: tProcCode.trim() || null,
              active: modalMode.template.active,
            },
            {
              syncInstanceId:
                modalMode.task.id > 0 ? modalMode.task.id : undefined,
            }
          );
        } else {
          await saveTaskInstance(modalMode.task, {
            title: tTitle.trim(),
            description: tDesc.trim() || null,
            system_name: tSystem.trim() || null,
            start_date: tStartDate || tDueDate,
            due_date: tDueDate,
            sector_sigla: tSector,
            destination: tDest,
            priority: tPriority,
            status: tStatus,
            subject_id: tSubId ? Number(tSubId) : null,
            legislation_id: tLegId ? Number(tLegId) : null,
            article_reference: tArticle.trim() || null,
            evidence_ref: tEvidence.trim() || null,
            notes: tNotes.trim() || null,
          });
        }
      } else if (modalMode.type === "edit-template") {
        await upsertTaskTemplate({
          id: modalMode.template.id,
          title: tTitle.trim(),
          description: tDesc.trim() || null,
          kind: tTemplateKind,
          system_name: tSystem.trim() || null,
          recurrence_type: tRecurrence,
          day_value: tRecurrence === "daily" ? null : tDayValue,
          window_end_day: tWindowEndDay ? Number(tWindowEndDay) : null,
          months_filter: tMonthsFilter.length > 0 ? tMonthsFilter : null,
          sector_sigla: tSector,
          destination: tDest,
          priority: tPriority,
          subject_id: tSubId ? Number(tSubId) : null,
          legislation_id: tLegId ? Number(tLegId) : null,
          article_reference: tArticle.trim() || null,
          procedure_code: tProcCode.trim() || null,
          active: modalMode.template.active,
        });
      } else if (modalMode.type === "edit-special") {
        await upsertSpecialProcess({
          ...modalMode.process,
          title: tTitle.trim(),
          reference_code:
            modalMode.process.process_type === "despacho_diretor"
              ? spRefCode.trim() || null
              : modalMode.process.reference_code ?? null,
          notes: tNotes.trim() || null,
          status: spStatus,
        });
      }
      setModalMode(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Erro ao salvar alterações."
      );
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete(mode: "single-occurrence" | "full") {
    if (!deleteTarget) return;
    setDeleteError(null);
    setDeleting(true);
    try {
      if (deleteTarget.type === "instance") {
        if (deleteTarget.task.template_id && mode === "single-occurrence") {
          await updateTaskStatus(deleteTarget.task, "cancelada");
        } else if (deleteTarget.task.template_id && mode === "full") {
          await deleteTaskTemplate(deleteTarget.task.template_id);
        } else {
          await deleteTaskInstance(deleteTarget.task.id);
        }
      } else if (deleteTarget.type === "template") {
        await deleteTaskTemplate(deleteTarget.template.id);
      } else if (deleteTarget.type === "special") {
        await deleteSpecialProcess(deleteTarget.id);
      }
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Erro ao excluir registro."
      );
    } finally {
      setDeleting(false);
    }
  }

  const showInstanceFields =
    (modalMode?.type === "create" && createKind === "avulsa") ||
    (modalMode?.type === "edit-instance" && editScope === "instance");

  const showTemplateFields =
    (modalMode?.type === "create" && createKind !== "avulsa") ||
    modalMode?.type === "edit-template" ||
    (modalMode?.type === "edit-instance" && editScope === "template");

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
          onClick={() =>
            openCreateModal(tab === "checklist" ? "rotina_checklist" : tab === "regras" ? "obrigacao_recorrente" : "avulsa")
          }
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00277A] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#001C59]"
        >
          <Plus className="h-4 w-4" />
          Nova Tarefa / Obrigação
        </button>
      </div>

      {/* TAB 1: Obrigações do Mês */}
      {tab === "obrigações" && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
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

          <div className="sm:overflow-x-auto">
            <table className="saci-stack w-full border-collapse text-left text-xs">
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
                      <td data-label="Status" className="px-3 py-3">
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
                      <td data-label="Tarefa" className="px-3 py-3">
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
                      <td data-label="Setor / Destino" className="px-3 py-3">
                        <span className="font-semibold text-[#00277A]">
                          {t.sector_sigla ?? "ACI"}
                        </span>
                        {t.destination && (
                          <span className="block text-[11px] text-slate-500">
                            → {t.destination}
                          </span>
                        )}
                      </td>
                      <td data-label="Embasamento" className="px-3 py-3">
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
                      <td data-label="Vencimento" className="px-3 py-3 whitespace-nowrap font-medium text-slate-700">
                        {formatDateBR(t.due_date)}
                      </td>
                      <td data-label="Ações" className="px-3 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void toggleTaskComplete(t)}
                            className={cn(
                              "rounded-md px-2.5 py-1 text-[11px] font-semibold transition",
                              isDone
                                ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                : "bg-[#1867D2] text-white hover:bg-[#1455B0]"
                            )}
                          >
                            {isDone ? "Reabrir" : "Concluir"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditInstanceModal(t)}
                            aria-label={`Editar ${t.title}`}
                            title="Editar tarefa"
                            className="rounded p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-[#1867D2]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteConfirm({ type: "instance", task: t })}
                            aria-label={`Excluir ${t.title}`}
                            title="Excluir tarefa"
                            className="rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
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
                    const tpl = item.template_id ? tplMap.get(item.template_id) : undefined;
                    return (
                      <div
                        key={item.period_key ?? item.id}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition",
                          checked
                            ? "border-emerald-200 bg-emerald-50/50"
                            : "border-slate-200 hover:bg-slate-50"
                        )}
                      >
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => void toggleTaskComplete(item)}
                            className="h-4 w-4 shrink-0 rounded border-slate-300 text-[#1867D2]"
                          />
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "truncate text-xs font-medium",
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
                        </label>
                        <div className="flex shrink-0 items-center gap-1">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {item.system_name}
                          </span>
                          {tpl && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditTemplateModal(tpl)}
                                aria-label={`Editar ${tpl.title}`}
                                title="Editar item do checklist"
                                className="rounded p-1 text-slate-400 transition hover:bg-blue-50 hover:text-[#1867D2]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  openDeleteConfirm({
                                    type: "template",
                                    template: tpl,
                                    label: tpl.title,
                                  })
                                }
                                aria-label={`Excluir ${tpl.title}`}
                                title="Excluir item do checklist"
                                className="rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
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
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <h2 className="mb-3 text-base font-bold text-slate-800">
            Regras de Obrigações Recorrentes Cadastradas ({data.taskTemplates.length})
          </h2>
          <div className="divide-y divide-slate-100">
            {data.taskTemplates.map((tpl) => (
              <div key={tpl.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-800">{tpl.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Regra: <strong>{getRecurrenceLabel(tpl)}</strong> • Setor:{" "}
                    <strong>{tpl.sector_sigla ?? "ACI"}</strong> • POP:{" "}
                    <strong>{tpl.procedure_code ?? "—"}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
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
                    onClick={() => openEditTemplateModal(tpl)}
                    aria-label={`Editar regra ${tpl.title}`}
                    title="Editar regra"
                    className="rounded p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-[#1867D2]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openDeleteConfirm({
                        type: "template",
                        template: tpl,
                        label: tpl.title,
                      })
                    }
                    aria-label={`Excluir regra ${tpl.title}`}
                    title="Excluir regra"
                    className="rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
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
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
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
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{dp.title}</p>
                      <p className="text-xs text-slate-500">
                        Ref: {dp.reference_code ?? "SILOMS"} • Data: {formatDateBR(dp.start_date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1867D2]">
                        {dp.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditSpecialModal(dp)}
                        aria-label={`Editar ${dp.title}`}
                        title="Editar despacho"
                        className="rounded p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-[#1867D2]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openDeleteConfirm({
                            type: "special",
                            id: dp.id,
                            title: dp.title,
                          })
                        }
                        aria-label={`Excluir ${dp.title}`}
                        title="Excluir despacho"
                        className="rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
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
                  <div className="flex items-center gap-1.5">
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
                    <button
                      type="button"
                      onClick={() => openEditSpecialModal(rp)}
                      aria-label={`Editar ${rp.title}`}
                      title="Editar registro de RAP"
                      className="rounded p-1.5 text-slate-500 transition hover:bg-blue-50 hover:text-[#1867D2]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openDeleteConfirm({
                          type: "special",
                          id: rp.id,
                          title: rp.title,
                        })
                      }
                      aria-label={`Excluir ${rp.title}`}
                      title="Excluir registro de RAP"
                      className="rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Modal Unificado: Criar / Editar Tarefa, Regra Recorrente ou Processo */}
      <Modal
        open={modalMode !== null}
        onClose={() => {
          setFormError(null);
          setModalMode(null);
        }}
        title={
          modalMode?.type === "create"
            ? "Nova Tarefa, Obrigação ou Checklist"
            : modalMode?.type === "edit-template"
              ? "Editar Regra / Item de Checklist"
              : modalMode?.type === "edit-special"
                ? modalMode.process.process_type === "despacho_diretor"
                  ? "Editar Despacho com Diretor (P-ACI-10)"
                  : "Editar Registro de Restos a Pagar (P-ACI-15)"
                : "Editar Tarefa / Obrigação"
        }
        subtitle={
          modalMode?.type === "edit-instance" && modalMode.template
            ? "Esta obrigação vem de uma regra recorrente. Escolha se deseja editar apenas este mês ou a regra permanente."
            : modalMode?.type === "edit-special"
              ? "Atualize os dados do acompanhamento."
              : "Configure os detalhes, prazos e embasamento normativo."
        }
      >
        <form onSubmit={handleSaveModal} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {modalMode?.type === "edit-special" ? (
            <>
              <div>
                <label htmlFor="task-title" className="mb-1 block text-xs font-semibold text-slate-700">
                  {modalMode.process.process_type === "despacho_diretor"
                    ? "Descrição do Lote de Despacho"
                    : "Nota de Empenho / Fornecedor em RAP"}
                </label>
                <input
                  id="task-title"
                  type="text"
                  required
                  value={tTitle}
                  onChange={(e) => setTTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                />
              </div>

              <div
                className={cn(
                  "grid gap-3",
                  modalMode.process.process_type === "despacho_diretor"
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-1"
                )}
              >
                {modalMode.process.process_type === "despacho_diretor" && (
                  <div>
                    <label
                      htmlFor="special-ref-code"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Qtd docs / Subprocessos SILOMS
                    </label>
                    <input
                      id="special-ref-code"
                      type="text"
                      value={spRefCode}
                      onChange={(e) => setSpRefCode(e.target.value)}
                      placeholder="Ex: 5 docs / Subprocesso 1234"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label
                    htmlFor="special-status"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Status
                  </label>
                  <select
                    id="special-status"
                    value={spStatus}
                    onChange={(e) => setSpStatus(e.target.value as SpecialProcessStatus)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                  >
                    <option value="aberto">Aberto</option>
                    <option value="em_andamento">Em andamento</option>
                    <option value="aguardando_externo">Aguardando externo</option>
                    <option value="concluido">Concluído</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="task-notes" className="mb-1 block text-xs font-semibold text-slate-700">
                  {modalMode.process.process_type === "restos_pagar"
                    ? "Valor / Previsão de entrega / Observações"
                    : "Observações"}
                </label>
                <textarea
                  id="task-notes"
                  rows={2}
                  value={tNotes}
                  onChange={(e) => setTNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                />
              </div>
            </>
          ) : (
            <>
              {modalMode?.type === "create" && (
                <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
                  {(
                    [
                      { id: "avulsa", label: "Tarefa Pontual" },
                      { id: "obrigacao_recorrente", label: "Obrigação Recorrente" },
                      { id: "rotina_checklist", label: "Checklist de Sistema" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setCreateKind(opt.id);
                        if (opt.id === "rotina_checklist") {
                          setTRecurrence("daily");
                        } else if (tRecurrence === "daily") {
                          setTRecurrence("monthly_business_day");
                        }
                      }}
                      className={cn(
                        "flex-1 rounded-md py-1.5 transition",
                        createKind === opt.id
                          ? "bg-white text-[#00277A] shadow-xs"
                          : "text-slate-600"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {modalMode?.type === "edit-instance" && modalMode.template && (
                <div className="flex rounded-lg bg-blue-50 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => handleScopeSwitch("instance")}
                    className={cn(
                      "flex-1 rounded-md py-1.5 transition",
                      editScope === "instance"
                        ? "bg-white text-[#00277A] shadow-xs"
                        : "text-slate-600"
                    )}
                  >
                    Apenas este mês ({MONTH_NAMES_PT[currentMonth - 1]})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleScopeSwitch("template")}
                    className={cn(
                      "flex-1 rounded-md py-1.5 transition",
                      editScope === "template"
                        ? "bg-white text-[#00277A] shadow-xs"
                        : "text-slate-600"
                    )}
                  >
                    Regra recorrente (todos os meses)
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="task-title" className="mb-1 block text-xs font-semibold text-slate-700">
                  Título
                </label>
                <input
                  id="task-title"
                  type="text"
                  required
                  value={tTitle}
                  onChange={(e) => setTTitle(e.target.value)}
                  placeholder="Ex: Conferir prestação de contas extraordinária"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="task-desc" className="mb-1 block text-xs font-semibold text-slate-700">
                  Descrição / Detalhes
                </label>
                <textarea
                  id="task-desc"
                  rows={2}
                  value={tDesc}
                  onChange={(e) => setTDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="task-sector" className="mb-1 block text-xs font-semibold text-slate-700">
                    Setor
                  </label>
                  <select
                    id="task-sector"
                    value={tSector}
                    onChange={(e) => setTSector(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    {!data.sectors.some((s) => s.sigla === tSector) && tSector && (
                      <option value={tSector}>{tSector}</option>
                    )}
                    {data.sectors.map((s) => (
                      <option key={s.id} value={s.sigla}>
                        {s.sigla}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="task-dest" className="mb-1 block text-xs font-semibold text-slate-700">
                    Destino
                  </label>
                  <input
                    id="task-dest"
                    type="text"
                    value={tDest}
                    onChange={(e) => setTDest(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="task-priority" className="mb-1 block text-xs font-semibold text-slate-700">
                    Prioridade
                  </label>
                  <select
                    id="task-priority"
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

              {showInstanceFields && (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="task-start-date" className="mb-1 block text-xs font-semibold text-slate-700">
                        Data Início
                      </label>
                      <input
                        id="task-start-date"
                        type="date"
                        value={tStartDate}
                        onChange={(e) => setTStartDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="task-due-date" className="mb-1 block text-xs font-semibold text-slate-700">
                        Vencimento
                      </label>
                      <input
                        id="task-due-date"
                        type="date"
                        required
                        value={tDueDate}
                        onChange={(e) => setTDueDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="task-system" className="mb-1 block text-xs font-semibold text-slate-700">
                        Sistema
                      </label>
                      <input
                        id="task-system"
                        type="text"
                        value={tSystem}
                        onChange={(e) => setTSystem(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  {modalMode?.type === "edit-instance" && (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="task-status" className="mb-1 block text-xs font-semibold text-slate-700">
                            Status
                          </label>
                          <select
                            id="task-status"
                            value={tStatus}
                            onChange={(e) => setTStatus(e.target.value as TaskStatus)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                          >
                            <option value="pendente">Pendente</option>
                            <option value="em_andamento">Em andamento</option>
                            <option value="concluida">Concluída</option>
                            <option value="atrasada">Atrasada</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="task-evidence" className="mb-1 block text-xs font-semibold text-slate-700">
                            Evidência / NUP / Subprocesso
                          </label>
                          <input
                            id="task-evidence"
                            type="text"
                            value={tEvidence}
                            onChange={(e) => setTEvidence(e.target.value)}
                            placeholder="Ex: Subprocesso 3416 / E-mail enviado"
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="task-notes" className="mb-1 block text-xs font-semibold text-slate-700">
                          Observações
                        </label>
                        <textarea
                          id="task-notes"
                          rows={2}
                          value={tNotes}
                          onChange={(e) => setTNotes(e.target.value)}
                          placeholder="Anotações de acompanhamento ou justificativa de prazo..."
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#1867D2] focus:outline-none"
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              {showTemplateFields && (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor="task-recurrence" className="mb-1 block text-xs font-semibold text-slate-700">
                        Regra de Recorrência
                      </label>
                      <select
                        id="task-recurrence"
                        value={tRecurrence}
                        onChange={(e) => setTRecurrence(e.target.value as RecurrenceType)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      >
                        <option value="daily">Diário (dias úteis)</option>
                        <option value="weekly">Semanal</option>
                        <option value="monthly_business_day">N-ésimo dia útil</option>
                        <option value="monthly_fixed_day">Dia fixo do mês</option>
                        <option value="monthly_last_business_day">
                          Últimos dias úteis (3=antepen.)
                        </option>
                        <option value="bimonthly_even">Bimestral (meses pares)</option>
                        <option value="quarterly">Trimestral</option>
                        <option value="specific_months">Meses específicos</option>
                        <option value="annual">Anual</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="task-day-value" className="mb-1 block text-xs font-semibold text-slate-700">
                        Dia / Ordem
                      </label>
                      <input
                        id="task-day-value"
                        type="number"
                        min={1}
                        max={31}
                        disabled={tRecurrence === "daily"}
                        value={tDayValue}
                        onChange={(e) => setTDayValue(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-50"
                      />
                    </div>
                    <div>
                      <label htmlFor="task-system" className="mb-1 block text-xs font-semibold text-slate-700">
                        Sistema
                      </label>
                      <input
                        id="task-system"
                        type="text"
                        value={tSystem}
                        onChange={(e) => setTSystem(e.target.value)}
                        placeholder="SILOMS / SIAFI"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="task-proc-code" className="mb-1 block text-xs font-semibold text-slate-700">
                        Código POP (opcional)
                      </label>
                      <input
                        id="task-proc-code"
                        type="text"
                        value={tProcCode}
                        onChange={(e) => setTProcCode(e.target.value)}
                        placeholder="Ex: P-ACI-03"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    {tRecurrence === "monthly_fixed_day" && (
                      <div>
                        <label htmlFor="task-window-end" className="mb-1 block text-xs font-semibold text-slate-700">
                          Dia fim da janela (opcional, ex: 15 p/ DGC)
                        </label>
                        <input
                          id="task-window-end"
                          type="number"
                          min={1}
                          max={31}
                          value={tWindowEndDay}
                          onChange={(e) => setTWindowEndDay(e.target.value)}
                          placeholder="Ex: 15"
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                        />
                      </div>
                    )}
                  </div>
                  {["specific_months", "quarterly", "annual"].includes(tRecurrence) && (
                    <div>
                      <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Meses de aplicação (vazio = todos)
                      </span>
                      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
                        {MONTH_SHORT_PT.map((label, idx) => {
                          const mNum = idx + 1;
                          const selected = tMonthsFilter.includes(mNum);
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() => toggleMonthFilter(mNum)}
                              className={cn(
                                "rounded-md border px-1.5 py-1 text-[11px] font-semibold transition",
                                selected
                                  ? "border-[#1867D2] bg-[#1867D2] text-white"
                                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                              )}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="task-subject" className="mb-1 block text-xs font-semibold text-slate-700">
                    Assunto
                  </label>
                  <select
                    id="task-subject"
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
                  <label htmlFor="task-legislation" className="mb-1 block text-xs font-semibold text-slate-700">
                    Legislação
                  </label>
                  <select
                    id="task-legislation"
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
                  <label htmlFor="task-article" className="mb-1 block text-xs font-semibold text-slate-700">
                    Item / Prazo Ref.
                  </label>
                  <input
                    id="task-article"
                    type="text"
                    value={tArticle}
                    onChange={(e) => setTArticle(e.target.value)}
                    placeholder="Ex: Item 5.7.2.4"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setModalMode(null);
              }}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#1867D2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1455B0] disabled:opacity-60"
            >
              {saving ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => {
          setDeleteError(null);
          setDeleteTarget(null);
        }}
        title="Confirmar Exclusão"
        maxWidth="md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            {deleteError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">
                  {deleteTarget.type === "instance"
                    ? deleteTarget.task.title
                    : deleteTarget.type === "template"
                      ? deleteTarget.label
                      : deleteTarget.title}
                </p>
                <p className="mt-1 text-amber-800">
                  {deleteTarget.type === "instance" && deleteTarget.task.template_id
                    ? "Esta tarefa é gerada por uma regra recorrente. Você pode ocultá-la apenas neste mês ou excluir a regra permanentemente para todos os meses."
                    : deleteTarget.type === "template"
                      ? "Excluir esta regra removerá também todas as ocorrências vinculadas a ela."
                      : "Esta ação removerá o registro permanentemente."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null);
                  setDeleteTarget(null);
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>

              {deleteTarget.type === "instance" && deleteTarget.task.template_id ? (
                <>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void confirmDelete("single-occurrence")}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                  >
                    Excluir apenas este mês
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void confirmDelete("full")}
                    className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    Excluir regra recorrente
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void confirmDelete("full")}
                  className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? "Excluindo..." : "Confirmar Exclusão"}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
