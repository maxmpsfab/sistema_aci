"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { getInitialDemoWorkspace } from "@/lib/demo-data";
import { searchNormativeLocally } from "@/lib/normative-search";
import type {
  Holiday,
  Inventory,
  Legislation,
  NormativeSearchResult,
  Organization,
  PcmDocument,
  PcmMeeting,
  PcmMonthlyStatus,
  PcmStatus,
  Procedure,
  Profile,
  QuickLink,
  Risk,
  RiskActionItem,
  RiskActionPlan,
  SaciWorkspaceData,
  Sector,
  SpecialProcess,
  Subject,
  SubjectLegislation,
  TaskInstance,
  TaskStatus,
  TaskTemplate,
  UserRole,
} from "@/lib/types";

const DEMO_STORAGE_KEY = "saci_demo_workspace_v2";
const DEMO_ORG_KEY = "saci_demo_org_sigla_v2";

interface SaciContextValue {
  data: SaciWorkspaceData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  switchDemoOrganization: (sigla: string) => void;
  resetDemoData: () => void;
  updateOrganization: (patch: Partial<Organization>) => Promise<void>;
  regenerateInviteCode: () => Promise<string>;
  updateMemberRole: (memberId: string, role: UserRole) => Promise<void>;
  // Tasks & Checklist
  toggleTaskComplete: (task: TaskInstance, evidenceRef?: string) => Promise<void>;
  updateTaskStatus: (task: TaskInstance, status: TaskStatus, evidenceRef?: string) => Promise<void>;
  createManualTask: (input: Omit<TaskInstance, "id" | "organization_id">) => Promise<void>;
  saveTaskInstance: (task: TaskInstance, patch: Partial<TaskInstance>) => Promise<void>;
  deleteTaskInstance: (id: number) => Promise<void>;
  upsertTaskTemplate: (
    input: Partial<TaskTemplate> & Pick<TaskTemplate, "title" | "kind" | "recurrence_type" | "priority">,
    options?: { syncInstanceId?: number }
  ) => Promise<void>;
  deleteTaskTemplate: (id: number) => Promise<void>;
  // Base Normativa
  searchNormative: (query: string, mode: "all" | "subject" | "legislation") => Promise<NormativeSearchResult>;
  upsertSubject: (input: Partial<Subject> & Pick<Subject, "name" | "category">) => Promise<void>;
  deleteSubject: (id: number) => Promise<void>;
  upsertLegislation: (
    input: Partial<Legislation> & Pick<Legislation, "code" | "title" | "norm_type" | "issuing_body" | "status">
  ) => Promise<void>;
  deleteLegislation: (id: number) => Promise<void>;
  upsertSubjectLegislation: (
    input: Partial<SubjectLegislation> &
      Pick<SubjectLegislation, "subject_id" | "legislation_id" | "article_reference">
  ) => Promise<void>;
  deleteSubjectLegislation: (id: number) => Promise<void>;
  // PCM
  updatePcmStatus: (
    documentId: number,
    year: number,
    month: number,
    status: PcmStatus,
    subprocessNumber?: string
  ) => Promise<void>;
  upsertPcmDocument: (
    input: Partial<PcmDocument> & Pick<PcmDocument, "title" | "destination">
  ) => Promise<void>;
  deletePcmDocument: (id: number) => Promise<void>;
  savePcmMeeting: (
    input: Omit<PcmMeeting, "id" | "organization_id">
  ) => Promise<void>;
  // Inventories & Processes & POPs
  upsertInventory: (
    input: Partial<Inventory> & Pick<Inventory, "year" | "commission_name" | "report_status">
  ) => Promise<void>;
  deleteInventory: (id: number) => Promise<void>;
  upsertSpecialProcess: (
    input: Partial<SpecialProcess> & Pick<SpecialProcess, "process_type" | "title" | "status">
  ) => Promise<void>;
  deleteSpecialProcess: (id: number) => Promise<void>;
  upsertProcedure: (
    input: Partial<Procedure> & Pick<Procedure, "code" | "title" | "category" | "frequency">
  ) => Promise<void>;
  // Risks
  upsertRisk: (
    input: Partial<Risk> & Pick<Risk, "year" | "subprocess_name" | "risk_event" | "category">
  ) => Promise<void>;
  deleteRisk: (id: number) => Promise<void>;
  toggleRiskActionItem: (itemId: number, completed: boolean, evidenceNotes?: string) => Promise<void>;
  addRiskActionPlan: (
    input: Omit<RiskActionPlan, "id" | "organization_id"> & {
      items?: Array<{ description: string; weight_percent: number }>;
    }
  ) => Promise<void>;
  addRiskActionItem: (
    input: Omit<RiskActionItem, "id" | "organization_id">
  ) => Promise<void>;
  // Config & Links
  upsertSector: (input: Partial<Sector> & Pick<Sector, "sigla" | "nome">) => Promise<void>;
  deleteSector: (id: number) => Promise<void>;
  upsertHoliday: (
    input: Partial<Holiday> & Pick<Holiday, "holiday_date" | "name" | "scope">
  ) => Promise<void>;
  deleteHoliday: (id: number) => Promise<void>;
  upsertQuickLink: (
    input: Partial<QuickLink> & Pick<QuickLink, "category" | "name" | "url">
  ) => Promise<void>;
  deleteQuickLink: (id: number) => Promise<void>;
}

const SaciContext = createContext<SaciContextValue | null>(null);

const PUBLIC_AUTH_ROUTES = ["/login", "/onboarding"];

export function SaciProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SaciWorkspaceData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const persistDemo = useCallback((next: SaciWorkspaceData) => {
    setData(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          `${DEMO_STORAGE_KEY}_${next.organization.sigla}`,
          JSON.stringify(next)
        );
        window.localStorage.setItem(DEMO_ORG_KEY, next.organization.sigla);
      } catch {
        // Ignore quota errors
      }
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!configured) {
      let sigla = "IPEV";
      if (typeof window !== "undefined") {
        sigla = window.localStorage.getItem(DEMO_ORG_KEY) || "IPEV";
        const cached = window.localStorage.getItem(`${DEMO_STORAGE_KEY}_${sigla}`);
        if (cached) {
          try {
            const parsed = JSON.parse(cached) as SaciWorkspaceData;
            setData(parsed);
            setLoading(false);
            return;
          } catch {
            // Fall through to seed
          }
        }
      }
      const initial = getInitialDemoWorkspace(sigla);
      persistDemo(initial);
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data: userData, error: userErr } = await supabase.auth.getUser();
      if (userErr || !userData.user) {
        setData(null);
        setLoading(false);
        if (!PUBLIC_AUTH_ROUTES.some((r) => pathname.startsWith(r))) {
          router.replace("/login");
        }
        return;
      }

      const { data: profileRow, error: profileErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userData.user.id)
        .maybeSingle();

      if (profileErr) throw profileErr;

      if (!profileRow) {
        setData(null);
        setLoading(false);
        if (!pathname.startsWith("/onboarding")) {
          router.replace("/onboarding");
        }
        return;
      }

      const [
        orgRes,
        teamRes,
        secRes,
        holRes,
        legRes,
        subRes,
        slRes,
        procRes,
        tplRes,
        instRes,
        pcmDocRes,
        pcmStRes,
        pcmMeetRes,
        invRes,
        spRes,
        riskRes,
        planRes,
        itemRes,
        linkRes,
      ] = await Promise.all([
        supabase.from("organizations").select("*").eq("id", profileRow.organization_id).single(),
        supabase.from("profiles").select("*").order("posto_graduacao"),
        supabase.from("sectors").select("*").order("sigla"),
        supabase.from("holidays").select("*").order("holiday_date"),
        supabase.from("legislations").select("*").order("code"),
        supabase.from("subjects").select("*").order("name"),
        supabase.from("subject_legislations").select("*"),
        supabase.from("procedures").select("*").order("code"),
        supabase.from("task_templates").select("*").order("id"),
        supabase.from("task_instances").select("*").order("due_date"),
        supabase.from("pcm_documents").select("*").order("sort_order"),
        supabase.from("pcm_monthly_status").select("*"),
        supabase.from("pcm_meetings").select("*"),
        supabase.from("inventories").select("*").order("year", { ascending: false }),
        supabase.from("special_processes").select("*").order("id", { ascending: false }),
        supabase.from("risks").select("*").order("id"),
        supabase.from("risk_action_plans").select("*").order("line_number"),
        supabase.from("risk_action_items").select("*").order("item_order"),
        supabase.from("quick_links").select("*").order("sort_order"),
      ]);

      if (orgRes.error) throw orgRes.error;

      const workspace: SaciWorkspaceData = {
        isDemoMode: false,
        profile: profileRow as Profile,
        organization: orgRes.data as Organization,
        availableOrganizations: [orgRes.data as Organization],
        teamMembers: (teamRes.data ?? []) as Profile[],
        sectors: (secRes.data ?? []) as Sector[],
        holidays: (holRes.data ?? []) as Holiday[],
        legislations: (legRes.data ?? []) as Legislation[],
        subjects: (subRes.data ?? []) as Subject[],
        subjectLegislations: (slRes.data ?? []) as SubjectLegislation[],
        procedures: (procRes.data ?? []) as Procedure[],
        taskTemplates: (tplRes.data ?? []) as TaskTemplate[],
        taskInstances: (instRes.data ?? []) as TaskInstance[],
        pcmDocuments: (pcmDocRes.data ?? []) as PcmDocument[],
        pcmMonthlyStatuses: (pcmStRes.data ?? []) as PcmMonthlyStatus[],
        pcmMeetings: (pcmMeetRes.data ?? []) as PcmMeeting[],
        inventories: (invRes.data ?? []) as Inventory[],
        specialProcesses: (spRes.data ?? []) as SpecialProcess[],
        risks: (riskRes.data ?? []) as Risk[],
        riskActionPlans: (planRes.data ?? []) as RiskActionPlan[],
        riskActionItems: (itemRes.data ?? []) as RiskActionItem[],
        quickLinks: (linkRes.data ?? []) as QuickLink[],
      };

      setData(workspace);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao carregar dados do SACI.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [configured, pathname, persistDemo, router]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  const switchDemoOrganization = useCallback(
    (sigla: string) => {
      if (configured) return;
      const cached =
        typeof window !== "undefined"
          ? window.localStorage.getItem(`${DEMO_STORAGE_KEY}_${sigla}`)
          : null;
      if (cached) {
        try {
          persistDemo(JSON.parse(cached) as SaciWorkspaceData);
          return;
        } catch {
          // ignore
        }
      }
      persistDemo(getInitialDemoWorkspace(sigla));
    },
    [configured, persistDemo]
  );

  const resetDemoData = useCallback(() => {
    if (configured || !data) return;
    const fresh = getInitialDemoWorkspace(data.organization.sigla);
    persistDemo(fresh);
  }, [configured, data, persistDemo]);

  const signOut = useCallback(async () => {
    if (!configured) {
      router.push("/login");
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    // PWA: garante que nada fique em cache no aparelho após sair da conta.
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.controller?.postMessage({ type: "CLEAR_CACHES" });
    }
    setData(null);
    router.replace("/login");
  }, [configured, router]);

  const updateOrganization = useCallback(
    async (patch: Partial<Organization>) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          organization: { ...data.organization, ...patch },
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase
        .from("organizations")
        .update(patch)
        .eq("id", data.organization.id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const regenerateInviteCode = useCallback(async (): Promise<string> => {
    if (!data) return "";
    if (!configured) {
      const newCode = `${data.organization.sigla}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      persistDemo({
        ...data,
        organization: { ...data.organization, invite_code: newCode },
      });
      return newCode;
    }
    const supabase = createClient();
    const { data: code, error: err } = await supabase.rpc("regenerate_org_invite_code");
    if (err) throw err;
    await loadData();
    return String(code);
  }, [configured, data, loadData, persistDemo]);

  const updateMemberRole = useCallback(
    async (memberId: string, role: UserRole) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          teamMembers: data.teamMembers.map((m) => (m.id === memberId ? { ...m, role } : m)),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("profiles").update({ role }).eq("id", memberId);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const updateTaskStatus = useCallback(
    async (task: TaskInstance, nextStatus: TaskStatus, evidenceRef?: string) => {
      if (!data) return;
      const nowISO = new Date().toISOString();
      const completedAt = nextStatus === "concluida" ? nowISO : null;

      if (!configured) {
        const existingByKey =
          task.id < 0 && task.template_id && task.period_key
            ? data.taskInstances.find(
                (t) =>
                  t.template_id === task.template_id &&
                  t.period_key === task.period_key
              )
            : undefined;
        const targetId = existingByKey ? existingByKey.id : task.id;

        if (targetId < 0) {
          const newId =
            Math.max(0, ...data.taskInstances.map((t) => t.id)) + 1;
          const created: TaskInstance = {
            ...task,
            id: newId,
            status: nextStatus,
            evidence_ref: evidenceRef ?? task.evidence_ref ?? null,
            completed_at: completedAt,
            completed_by: nextStatus === "concluida" ? data.profile.id : null,
          };
          persistDemo({
            ...data,
            taskInstances: [...data.taskInstances, created],
          });
        } else {
          persistDemo({
            ...data,
            taskInstances: data.taskInstances.map((t) =>
              t.id === targetId
                ? {
                    ...t,
                    status: nextStatus,
                    evidence_ref: evidenceRef ?? t.evidence_ref,
                    completed_at: completedAt,
                  }
                : t
            ),
          });
        }
        return;
      }

      const supabase = createClient();
      let existingRowId = task.id > 0 ? task.id : null;
      if (existingRowId === null && task.template_id && task.period_key) {
        const { data: existingRow, error: lookupErr } = await supabase
          .from("task_instances")
          .select("id")
          .eq("organization_id", data.organization.id)
          .eq("template_id", task.template_id)
          .eq("period_key", task.period_key)
          .maybeSingle();
        if (lookupErr) throw lookupErr;
        existingRowId = existingRow?.id ?? null;
      }

      if (existingRowId === null) {
        const { error: err } = await supabase.from("task_instances").insert({
          organization_id: data.organization.id,
          template_id: task.template_id ?? null,
          title: task.title,
          description: task.description ?? null,
          kind: task.kind,
          system_name: task.system_name ?? null,
          due_date: task.due_date,
          start_date: task.start_date ?? null,
          period_key: task.period_key ?? null,
          status: nextStatus,
          priority: task.priority,
          sector_sigla: task.sector_sigla ?? null,
          destination: task.destination ?? null,
          subject_id: task.subject_id ?? null,
          legislation_id: task.legislation_id ?? null,
          article_reference: task.article_reference ?? null,
          evidence_ref: evidenceRef ?? null,
          completed_at: completedAt,
          completed_by: nextStatus === "concluida" ? data.profile.id : null,
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("task_instances")
          .update({
            status: nextStatus,
            evidence_ref: evidenceRef ?? task.evidence_ref ?? null,
            completed_at: completedAt,
            completed_by: nextStatus === "concluida" ? data.profile.id : null,
          })
          .eq("id", existingRowId);
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const toggleTaskComplete = useCallback(
    async (task: TaskInstance, evidenceRef?: string) => {
      const next: TaskStatus = task.status === "concluida" ? "pendente" : "concluida";
      await updateTaskStatus(task, next, evidenceRef);
    },
    [updateTaskStatus]
  );

  const createManualTask = useCallback(
    async (input: Omit<TaskInstance, "id" | "organization_id">) => {
      if (!data) return;
      if (!configured) {
        const newId = Math.max(0, ...data.taskInstances.map((t) => t.id)) + 1;
        persistDemo({
          ...data,
          taskInstances: [
            ...data.taskInstances,
            { ...input, id: newId, organization_id: data.organization.id },
          ],
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("task_instances").insert({
        ...input,
        organization_id: data.organization.id,
      });
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const saveTaskInstance = useCallback(
    async (task: TaskInstance, patch: Partial<TaskInstance>) => {
      if (!data) return;
      const merged: TaskInstance = { ...task, ...patch };
      const completedAt =
        merged.status === "concluida"
          ? merged.completed_at ?? new Date().toISOString()
          : null;

      if (!configured) {
        const existingByKey =
          task.id < 0 && merged.template_id && merged.period_key
            ? data.taskInstances.find(
                (t) =>
                  t.template_id === merged.template_id &&
                  t.period_key === merged.period_key
              )
            : undefined;
        const targetId = existingByKey ? existingByKey.id : task.id;

        if (targetId < 0) {
          const newId = Math.max(0, ...data.taskInstances.map((t) => t.id)) + 1;
          const created: TaskInstance = {
            ...merged,
            id: newId,
            organization_id: data.organization.id,
            completed_at: completedAt,
          };
          persistDemo({
            ...data,
            taskInstances: [...data.taskInstances, created],
          });
        } else {
          persistDemo({
            ...data,
            taskInstances: data.taskInstances.map((t) =>
              t.id === targetId
                ? { ...merged, id: targetId, completed_at: completedAt }
                : t
            ),
          });
        }
        return;
      }

      const supabase = createClient();
      let existingRowId = task.id > 0 ? task.id : null;
      if (existingRowId === null && merged.template_id && merged.period_key) {
        const { data: existingRow, error: lookupErr } = await supabase
          .from("task_instances")
          .select("id")
          .eq("organization_id", data.organization.id)
          .eq("template_id", merged.template_id)
          .eq("period_key", merged.period_key)
          .maybeSingle();
        if (lookupErr) throw lookupErr;
        existingRowId = existingRow?.id ?? null;
      }

      if (existingRowId === null) {
        const { error: err } = await supabase.from("task_instances").insert({
          organization_id: data.organization.id,
          template_id: merged.template_id ?? null,
          title: merged.title,
          description: merged.description ?? null,
          kind: merged.kind,
          system_name: merged.system_name ?? null,
          due_date: merged.due_date,
          start_date: merged.start_date ?? null,
          period_key: merged.period_key ?? null,
          status: merged.status,
          priority: merged.priority,
          sector_sigla: merged.sector_sigla ?? null,
          destination: merged.destination ?? null,
          subject_id: merged.subject_id ?? null,
          legislation_id: merged.legislation_id ?? null,
          article_reference: merged.article_reference ?? null,
          evidence_ref: merged.evidence_ref ?? null,
          notes: merged.notes ?? null,
          completed_at: completedAt,
          completed_by:
            merged.status === "concluida" ? data.profile.id : null,
        });
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("task_instances")
          .update({
            title: merged.title,
            description: merged.description ?? null,
            kind: merged.kind,
            system_name: merged.system_name ?? null,
            due_date: merged.due_date,
            start_date: merged.start_date ?? null,
            status: merged.status,
            priority: merged.priority,
            sector_sigla: merged.sector_sigla ?? null,
            destination: merged.destination ?? null,
            subject_id: merged.subject_id ?? null,
            legislation_id: merged.legislation_id ?? null,
            article_reference: merged.article_reference ?? null,
            evidence_ref: merged.evidence_ref ?? null,
            notes: merged.notes ?? null,
            completed_at: completedAt,
            completed_by:
              merged.status === "concluida" ? data.profile.id : null,
          })
          .eq("id", existingRowId);
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteTaskInstance = useCallback(
    async (id: number) => {
      if (!data || id < 0) return;
      if (!configured) {
        persistDemo({
          ...data,
          taskInstances: data.taskInstances.filter((t) => t.id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("task_instances").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertTaskTemplate = useCallback(
    async (
      input: Partial<TaskTemplate> & Pick<TaskTemplate, "title" | "kind" | "recurrence_type" | "priority">,
      options?: { syncInstanceId?: number }
    ) => {
      if (!data) return;

      const buildSyncedTitle = (periodKey?: string | null) => {
        if (input.recurrence_type === "weekly" && periodKey) {
          const match = /-w(\d+)-tpl-/.exec(periodKey);
          if (match && !/\(Sem\.\s*\d+\)\s*$/.test(input.title)) {
            return `${input.title} (Sem. ${match[1]})`;
          }
        }
        return input.title;
      };

      const editableTemplatePayload = {
        title: input.title,
        description: input.description ?? null,
        kind: input.kind,
        system_name: input.system_name ?? null,
        recurrence_type: input.recurrence_type,
        day_value: input.day_value ?? null,
        months_filter: input.months_filter ?? null,
        window_end_day: input.window_end_day ?? null,
        sector_sigla: input.sector_sigla ?? null,
        destination: input.destination ?? null,
        priority: input.priority,
        subject_id: input.subject_id ?? null,
        legislation_id: input.legislation_id ?? null,
        article_reference: input.article_reference ?? null,
        procedure_code: input.procedure_code ?? null,
        active: input.active ?? true,
      };

      if (!configured) {
        if (input.id) {
          const nextTemplates = data.taskTemplates.map((t) =>
            t.id === input.id ? { ...t, ...editableTemplatePayload } : t
          );
          const syncId = options?.syncInstanceId;
          const nextInstances =
            syncId && syncId > 0
              ? data.taskInstances.map((ti) =>
                  ti.id === syncId
                    ? {
                        ...ti,
                        title: buildSyncedTitle(ti.period_key),
                        description: editableTemplatePayload.description,
                        system_name: editableTemplatePayload.system_name,
                        sector_sigla: editableTemplatePayload.sector_sigla,
                        destination: editableTemplatePayload.destination,
                        priority: editableTemplatePayload.priority,
                        subject_id: editableTemplatePayload.subject_id,
                        legislation_id: editableTemplatePayload.legislation_id,
                        article_reference: editableTemplatePayload.article_reference,
                      }
                    : ti
                )
              : data.taskInstances;
          persistDemo({
            ...data,
            taskTemplates: nextTemplates,
            taskInstances: nextInstances,
          });
        } else {
          const newId = Math.max(0, ...data.taskTemplates.map((t) => t.id)) + 1;
          const created: TaskTemplate = {
            id: newId,
            organization_id: data.organization.id,
            ...editableTemplatePayload,
          };
          persistDemo({ ...data, taskTemplates: [...data.taskTemplates, created] });
        }
        return;
      }

      const supabase = createClient();
      if (input.id) {
        const { error: err } = await supabase
          .from("task_templates")
          .update(editableTemplatePayload)
          .eq("id", input.id);
        if (err) throw err;

        if (options?.syncInstanceId && options.syncInstanceId > 0) {
          const { data: targetInst, error: instFetchErr } = await supabase
            .from("task_instances")
            .select("period_key")
            .eq("id", options.syncInstanceId)
            .maybeSingle();
          if (instFetchErr) throw instFetchErr;

          const { error: instErr } = await supabase
            .from("task_instances")
            .update({
              title: buildSyncedTitle(targetInst?.period_key),
              description: editableTemplatePayload.description,
              system_name: editableTemplatePayload.system_name,
              sector_sigla: editableTemplatePayload.sector_sigla,
              destination: editableTemplatePayload.destination,
              priority: editableTemplatePayload.priority,
              subject_id: editableTemplatePayload.subject_id,
              legislation_id: editableTemplatePayload.legislation_id,
              article_reference: editableTemplatePayload.article_reference,
            })
            .eq("id", options.syncInstanceId);
          if (instErr) throw instErr;
        }
      } else {
        const { error: err } = await supabase
          .from("task_templates")
          .insert({
            ...editableTemplatePayload,
            organization_id: data.organization.id,
          });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteTaskTemplate = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          taskTemplates: data.taskTemplates.filter((t) => t.id !== id),
          taskInstances: data.taskInstances.filter((ti) => ti.template_id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: instErr } = await supabase
        .from("task_instances")
        .delete()
        .eq("template_id", id);
      if (instErr) throw instErr;
      const { error: err } = await supabase.from("task_templates").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const searchNormative = useCallback(
    async (query: string, mode: "all" | "subject" | "legislation"): Promise<NormativeSearchResult> => {
      if (!data) return { subjects: [], legislations: [] };
      if (!configured) {
        return searchNormativeLocally(
          query,
          mode,
          data.subjects,
          data.legislations,
          data.subjectLegislations
        );
      }
      const supabase = createClient();
      const { data: res, error: err } = await supabase.rpc("search_normative_base", {
        p_query: query,
        p_mode: mode,
      });
      if (err) {
        return searchNormativeLocally(
          query,
          mode,
          data.subjects,
          data.legislations,
          data.subjectLegislations
        );
      }
      return res as NormativeSearchResult;
    },
    [configured, data]
  );

  const upsertSubject = useCallback(
    async (input: Partial<Subject> & Pick<Subject, "name" | "category">) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            subjects: data.subjects.map((s) => (s.id === input.id ? { ...s, ...input } : s)),
          });
        } else {
          const newId = Math.max(0, ...data.subjects.map((s) => s.id)) + 1;
          persistDemo({
            ...data,
            subjects: [
              ...data.subjects,
              {
                id: newId,
                organization_id: data.organization.id,
                name: input.name,
                category: input.category,
                summary: input.summary ?? null,
                tags: input.tags ?? [],
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("subjects").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("subjects")
          .insert({ ...input, tags: input.tags ?? [], organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteSubject = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          subjects: data.subjects.filter((s) => s.id !== id),
          subjectLegislations: data.subjectLegislations.filter((sl) => sl.subject_id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("subjects").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertLegislation = useCallback(
    async (
      input: Partial<Legislation> & Pick<Legislation, "code" | "title" | "norm_type" | "issuing_body" | "status">
    ) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            legislations: data.legislations.map((l) =>
              l.id === input.id ? { ...l, ...input } : l
            ),
          });
        } else {
          const newId = Math.max(0, ...data.legislations.map((l) => l.id)) + 1;
          persistDemo({
            ...data,
            legislations: [
              ...data.legislations,
              {
                id: newId,
                organization_id: data.organization.id,
                code: input.code,
                title: input.title,
                norm_type: input.norm_type,
                issuing_body: input.issuing_body,
                status: input.status,
                summary: input.summary ?? null,
                url: input.url ?? null,
                published_at: input.published_at ?? null,
                category: input.category ?? null,
                file_path: input.file_path ?? null,
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("legislations").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("legislations")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteLegislation = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          legislations: data.legislations.filter((l) => l.id !== id),
          subjectLegislations: data.subjectLegislations.filter((sl) => sl.legislation_id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("legislations").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertSubjectLegislation = useCallback(
    async (
      input: Partial<SubjectLegislation> &
        Pick<SubjectLegislation, "subject_id" | "legislation_id" | "article_reference">
    ) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            subjectLegislations: data.subjectLegislations.map((sl) =>
              sl.id === input.id ? { ...sl, ...input } : sl
            ),
          });
        } else {
          const newId = Math.max(0, ...data.subjectLegislations.map((sl) => sl.id)) + 1;
          persistDemo({
            ...data,
            subjectLegislations: [
              ...data.subjectLegislations,
              {
                id: newId,
                organization_id: data.organization.id,
                subject_id: input.subject_id,
                legislation_id: input.legislation_id,
                article_reference: input.article_reference,
                deadline_rule: input.deadline_rule ?? null,
                practical_notes: input.practical_notes ?? null,
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase
          .from("subject_legislations")
          .update(rest)
          .eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("subject_legislations")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteSubjectLegislation = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          subjectLegislations: data.subjectLegislations.filter((sl) => sl.id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("subject_legislations").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const updatePcmStatus = useCallback(
    async (
      documentId: number,
      year: number,
      month: number,
      status: PcmStatus,
      subprocessNumber?: string
    ) => {
      if (!data) return;
      if (!configured) {
        const existing = data.pcmMonthlyStatuses.find(
          (s) => s.document_id === documentId && s.year === year && s.month === month
        );
        const updatedList = existing
          ? data.pcmMonthlyStatuses.map((s) =>
              s.id === existing.id
                ? {
                    ...s,
                    status,
                    subprocess_number: subprocessNumber ?? s.subprocess_number,
                    updated_at: new Date().toISOString(),
                  }
                : s
            )
          : [
              ...data.pcmMonthlyStatuses,
              {
                id: Math.max(0, ...data.pcmMonthlyStatuses.map((s) => s.id)) + 1,
                organization_id: data.organization.id,
                document_id: documentId,
                year,
                month,
                status,
                subprocess_number: subprocessNumber ?? null,
                updated_at: new Date().toISOString(),
              },
            ];
        persistDemo({ ...data, pcmMonthlyStatuses: updatedList });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("pcm_monthly_status").upsert(
        {
          organization_id: data.organization.id,
          document_id: documentId,
          year,
          month,
          status,
          subprocess_number: subprocessNumber ?? null,
        },
        { onConflict: "document_id,year,month" }
      );
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertPcmDocument = useCallback(
    async (input: Partial<PcmDocument> & Pick<PcmDocument, "title" | "destination">) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            pcmDocuments: data.pcmDocuments.map((d) =>
              d.id === input.id ? { ...d, ...input } : d
            ),
          });
        } else {
          const newId = Math.max(0, ...data.pcmDocuments.map((d) => d.id)) + 1;
          persistDemo({
            ...data,
            pcmDocuments: [
              ...data.pcmDocuments,
              {
                id: newId,
                organization_id: data.organization.id,
                sort_order: input.sort_order ?? data.pcmDocuments.length + 1,
                destination: input.destination,
                deadline_label: input.deadline_label ?? null,
                deadline_business_day: input.deadline_business_day ?? null,
                title: input.title,
                legislation_code: input.legislation_code ?? null,
                sector_sigla: input.sector_sigla ?? null,
                notes: input.notes ?? null,
                active: input.active ?? true,
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("pcm_documents").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("pcm_documents")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deletePcmDocument = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          pcmDocuments: data.pcmDocuments.filter((d) => d.id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("pcm_documents").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const savePcmMeeting = useCallback(
    async (input: Omit<PcmMeeting, "id" | "organization_id">) => {
      if (!data) return;
      if (!configured) {
        const existing = data.pcmMeetings.find(
          (m) => m.year === input.year && m.month === input.month
        );
        const nextList = existing
          ? data.pcmMeetings.map((m) =>
              m.id === existing.id ? { ...m, ...input } : m
            )
          : [
              ...data.pcmMeetings,
              {
                ...input,
                id: Math.max(0, ...data.pcmMeetings.map((m) => m.id)) + 1,
                organization_id: data.organization.id,
              },
            ];
        persistDemo({ ...data, pcmMeetings: nextList });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("pcm_meetings").upsert(
        {
          ...input,
          organization_id: data.organization.id,
        },
        { onConflict: "organization_id,year,month" }
      );
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertInventory = useCallback(
    async (
      input: Partial<Inventory> & Pick<Inventory, "year" | "commission_name" | "report_status">
    ) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            inventories: data.inventories.map((inv) =>
              inv.id === input.id ? { ...inv, ...input } : inv
            ),
          });
        } else {
          const newId = Math.max(0, ...data.inventories.map((i) => i.id)) + 1;
          persistDemo({
            ...data,
            inventories: [
              {
                id: newId,
                organization_id: data.organization.id,
                year: input.year,
                commission_name: input.commission_name,
                sector_sigla: input.sector_sigla ?? null,
                portaria: input.portaria ?? null,
                portaria_bi: input.portaria_bi ?? null,
                subprocess_number: input.subprocess_number ?? null,
                report_status: input.report_status,
                report_date: input.report_date ?? null,
                result_bi: input.result_bi ?? null,
                steps_json: input.steps_json ?? {},
                improprieties_notes: input.improprieties_notes ?? null,
                archived: input.archived ?? false,
              },
              ...data.inventories,
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("inventories").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("inventories")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteInventory = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          inventories: data.inventories.filter((i) => i.id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("inventories").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertSpecialProcess = useCallback(
    async (
      input: Partial<SpecialProcess> & Pick<SpecialProcess, "process_type" | "title" | "status">
    ) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            specialProcesses: data.specialProcesses.map((sp) =>
              sp.id === input.id ? { ...sp, ...input } : sp
            ),
          });
        } else {
          const newId = Math.max(0, ...data.specialProcesses.map((s) => s.id)) + 1;
          persistDemo({
            ...data,
            specialProcesses: [
              {
                id: newId,
                organization_id: data.organization.id,
                process_type: input.process_type,
                title: input.title,
                reference_code: input.reference_code ?? null,
                sector_sigla: input.sector_sigla ?? null,
                responsible_name: input.responsible_name ?? null,
                status: input.status,
                start_date: input.start_date ?? null,
                due_date: input.due_date ?? null,
                duration_days: input.duration_days ?? null,
                steps_json: input.steps_json ?? [],
                notes: input.notes ?? null,
              },
              ...data.specialProcesses,
            ],
          });
        }
        return;
      }
      const editablePayload = {
        process_type: input.process_type,
        title: input.title,
        reference_code: input.reference_code ?? null,
        sector_sigla: input.sector_sigla ?? null,
        responsible_name: input.responsible_name ?? null,
        status: input.status,
        start_date: input.start_date ?? null,
        due_date: input.due_date ?? null,
        duration_days: input.duration_days ?? null,
        steps_json: input.steps_json ?? [],
        notes: input.notes ?? null,
      };
      const supabase = createClient();
      if (input.id) {
        const { error: err } = await supabase
          .from("special_processes")
          .update(editablePayload)
          .eq("id", input.id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("special_processes")
          .insert({ ...editablePayload, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteSpecialProcess = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({
          ...data,
          specialProcesses: data.specialProcesses.filter((s) => s.id !== id),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("special_processes").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertProcedure = useCallback(
    async (
      input: Partial<Procedure> & Pick<Procedure, "code" | "title" | "category" | "frequency">
    ) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            procedures: data.procedures.map((p) =>
              p.id === input.id ? { ...p, ...input } : p
            ),
          });
        } else {
          const newId = Math.max(0, ...data.procedures.map((p) => p.id)) + 1;
          persistDemo({
            ...data,
            procedures: [
              ...data.procedures,
              {
                id: newId,
                organization_id: data.organization.id,
                code: input.code,
                title: input.title,
                category: input.category,
                frequency: input.frequency,
                summary: input.summary ?? null,
                steps_json: input.steps_json ?? [],
                templates_json: input.templates_json ?? [],
                legislation_refs: input.legislation_refs ?? [],
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("procedures").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("procedures")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertRisk = useCallback(
    async (
      input: Partial<Risk> & Pick<Risk, "year" | "subprocess_name" | "risk_event" | "category">
    ) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            risks: data.risks.map((r) => (r.id === input.id ? { ...r, ...input } : r)),
          });
        } else {
          const newId = Math.max(0, ...data.risks.map((r) => r.id)) + 1;
          const created: Risk = {
            id: newId,
            organization_id: data.organization.id,
            year: input.year,
            subprocess_name: input.subprocess_name,
            risk_event: input.risk_event,
            causes: input.causes ?? null,
            consequences: input.consequences ?? null,
            category: input.category,
            is_budgetary: input.is_budgetary ?? false,
            responsible_name: input.responsible_name ?? null,
            responsible_email: input.responsible_email ?? null,
            responsible_ramal: input.responsible_ramal ?? null,
            sector_sigla: input.sector_sigla ?? null,
            designados: input.designados ?? null,
            current_controls: input.current_controls ?? null,
            control_design_eval: input.control_design_eval ?? null,
            control_op_eval: input.control_op_eval ?? null,
            inherent_impacts: input.inherent_impacts ?? {
              gestao: 3,
              regulacao: 3,
              reputacao: 3,
              servicos: 3,
              hierarquica: 3,
              orcamentario: 3,
            },
            inherent_probability: input.inherent_probability ?? 2,
            residual_impacts: input.residual_impacts ?? {
              gestao: 2,
              regulacao: 2,
              reputacao: 2,
              servicos: 2,
              hierarquica: 2,
              orcamentario: 2,
            },
            residual_probability: input.residual_probability ?? 1,
            response_type: input.response_type ?? "Mitigar",
            urgency: input.urgency ?? 2,
            trend: input.trend ?? 2,
            contingency_trigger: input.contingency_trigger ?? null,
            contingency_summary: input.contingency_summary ?? null,
            start_date: input.start_date ?? null,
            end_date: input.end_date ?? null,
            status: input.status ?? "Não Iniciado",
          };
          persistDemo({ ...data, risks: [...data.risks, created] });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("risks").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("risks")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteRisk = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        const planIds = new Set(
          data.riskActionPlans.filter((p) => p.risk_id === id).map((p) => p.id)
        );
        persistDemo({
          ...data,
          risks: data.risks.filter((r) => r.id !== id),
          riskActionPlans: data.riskActionPlans.filter((p) => p.risk_id !== id),
          riskActionItems: data.riskActionItems.filter((it) => !planIds.has(it.plan_id)),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("risks").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const toggleRiskActionItem = useCallback(
    async (itemId: number, completed: boolean, evidenceNotes?: string) => {
      if (!data) return;
      const completedAt = completed ? new Date().toISOString() : null;
      if (!configured) {
        persistDemo({
          ...data,
          riskActionItems: data.riskActionItems.map((it) =>
            it.id === itemId
              ? {
                  ...it,
                  completed,
                  completed_at: completedAt,
                  evidence_notes: evidenceNotes ?? it.evidence_notes,
                }
              : it
          ),
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase
        .from("risk_action_items")
        .update({
          completed,
          completed_at: completedAt,
          ...(evidenceNotes !== undefined ? { evidence_notes: evidenceNotes } : {}),
        })
        .eq("id", itemId);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const addRiskActionPlan = useCallback(
    async (
      input: Omit<RiskActionPlan, "id" | "organization_id"> & {
        items?: Array<{ description: string; weight_percent: number }>;
      }
    ) => {
      if (!data) return;
      const { items = [], ...planFields } = input;
      if (!configured) {
        const newPlanId = Math.max(0, ...data.riskActionPlans.map((p) => p.id)) + 1;
        let nextItemId = Math.max(0, ...data.riskActionItems.map((i) => i.id)) + 1;
        const createdPlan: RiskActionPlan = {
          ...planFields,
          id: newPlanId,
          organization_id: data.organization.id,
        };
        const createdItems: RiskActionItem[] = items.map((it, idx) => ({
          id: nextItemId++,
          organization_id: data.organization.id,
          plan_id: newPlanId,
          item_order: idx + 1,
          description: it.description,
          weight_percent: it.weight_percent,
          completed: false,
        }));
        persistDemo({
          ...data,
          riskActionPlans: [...data.riskActionPlans, createdPlan],
          riskActionItems: [...data.riskActionItems, ...createdItems],
        });
        return;
      }
      const supabase = createClient();
      const { data: planRow, error: err } = await supabase
        .from("risk_action_plans")
        .insert({ ...planFields, organization_id: data.organization.id })
        .select("*")
        .single();
      if (err) throw err;
      if (items.length > 0 && planRow) {
        const { error: itemsErr } = await supabase.from("risk_action_items").insert(
          items.map((it, idx) => ({
            organization_id: data.organization.id,
            plan_id: planRow.id,
            item_order: idx + 1,
            description: it.description,
            weight_percent: it.weight_percent,
            completed: false,
          }))
        );
        if (itemsErr) throw itemsErr;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const addRiskActionItem = useCallback(
    async (input: Omit<RiskActionItem, "id" | "organization_id">) => {
      if (!data) return;
      if (!configured) {
        const newId = Math.max(0, ...data.riskActionItems.map((i) => i.id)) + 1;
        persistDemo({
          ...data,
          riskActionItems: [
            ...data.riskActionItems,
            { ...input, id: newId, organization_id: data.organization.id },
          ],
        });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase
        .from("risk_action_items")
        .insert({ ...input, organization_id: data.organization.id });
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertSector = useCallback(
    async (input: Partial<Sector> & Pick<Sector, "sigla" | "nome">) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            sectors: data.sectors.map((s) => (s.id === input.id ? { ...s, ...input } : s)),
          });
        } else {
          const newId = Math.max(0, ...data.sectors.map((s) => s.id)) + 1;
          persistDemo({
            ...data,
            sectors: [
              ...data.sectors,
              {
                id: newId,
                organization_id: data.organization.id,
                sigla: input.sigla.toUpperCase(),
                nome: input.nome,
                email: input.email ?? null,
                ramal: input.ramal ?? null,
                active: input.active ?? true,
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("sectors").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("sectors")
          .insert({ ...input, sigla: input.sigla.toUpperCase(), organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteSector = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({ ...data, sectors: data.sectors.filter((s) => s.id !== id) });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("sectors").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertHoliday = useCallback(
    async (input: Partial<Holiday> & Pick<Holiday, "holiday_date" | "name" | "scope">) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            holidays: data.holidays.map((h) => (h.id === input.id ? { ...h, ...input } : h)),
          });
        } else {
          const newId = Math.max(0, ...data.holidays.map((h) => h.id)) + 1;
          persistDemo({
            ...data,
            holidays: [
              ...data.holidays,
              {
                id: newId,
                organization_id: data.organization.id,
                holiday_date: input.holiday_date,
                name: input.name,
                scope: input.scope,
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("holidays").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("holidays")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteHoliday = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({ ...data, holidays: data.holidays.filter((h) => h.id !== id) });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("holidays").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const upsertQuickLink = useCallback(
    async (input: Partial<QuickLink> & Pick<QuickLink, "category" | "name" | "url">) => {
      if (!data) return;
      if (!configured) {
        if (input.id) {
          persistDemo({
            ...data,
            quickLinks: data.quickLinks.map((q) => (q.id === input.id ? { ...q, ...input } : q)),
          });
        } else {
          const newId = Math.max(0, ...data.quickLinks.map((q) => q.id)) + 1;
          persistDemo({
            ...data,
            quickLinks: [
              ...data.quickLinks,
              {
                id: newId,
                organization_id: data.organization.id,
                category: input.category,
                name: input.name,
                url: input.url,
                description: input.description ?? null,
                sort_order: input.sort_order ?? data.quickLinks.length + 1,
              },
            ],
          });
        }
        return;
      }
      const supabase = createClient();
      if (input.id) {
        const { id, ...rest } = input;
        const { error: err } = await supabase.from("quick_links").update(rest).eq("id", id);
        if (err) throw err;
      } else {
        const { error: err } = await supabase
          .from("quick_links")
          .insert({ ...input, organization_id: data.organization.id });
        if (err) throw err;
      }
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  const deleteQuickLink = useCallback(
    async (id: number) => {
      if (!data) return;
      if (!configured) {
        persistDemo({ ...data, quickLinks: data.quickLinks.filter((q) => q.id !== id) });
        return;
      }
      const supabase = createClient();
      const { error: err } = await supabase.from("quick_links").delete().eq("id", id);
      if (err) throw err;
      await loadData();
    },
    [configured, data, loadData, persistDemo]
  );

  return (
    <SaciContext.Provider
      value={{
        data,
        loading,
        error,
        refresh: loadData,
        signOut,
        switchDemoOrganization,
        resetDemoData,
        updateOrganization,
        regenerateInviteCode,
        updateMemberRole,
        toggleTaskComplete,
        updateTaskStatus,
        createManualTask,
        saveTaskInstance,
        deleteTaskInstance,
        upsertTaskTemplate,
        deleteTaskTemplate,
        searchNormative,
        upsertSubject,
        deleteSubject,
        upsertLegislation,
        deleteLegislation,
        upsertSubjectLegislation,
        deleteSubjectLegislation,
        updatePcmStatus,
        upsertPcmDocument,
        deletePcmDocument,
        savePcmMeeting,
        upsertInventory,
        deleteInventory,
        upsertSpecialProcess,
        deleteSpecialProcess,
        upsertProcedure,
        upsertRisk,
        deleteRisk,
        toggleRiskActionItem,
        addRiskActionPlan,
        addRiskActionItem,
        upsertSector,
        deleteSector,
        upsertHoliday,
        deleteHoliday,
        upsertQuickLink,
        deleteQuickLink,
      }}
    >
      {children}
    </SaciContext.Provider>
  );
}

export function useSaci() {
  const ctx = useContext(SaciContext);
  if (!ctx) {
    throw new Error("useSaci deve ser usado dentro de SaciProvider.");
  }
  return ctx;
}
