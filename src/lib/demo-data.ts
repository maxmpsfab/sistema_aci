import ipevSeed from "./ipev-seed.json";
import legislationRepository from "./legislation-repository.json";
import subjectRepository from "./subject-repository.json";
import type {
  Holiday,
  Inventory,
  Legislation,
  NormType,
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
  SpecialProcessStatus,
  SpecialProcessType,
  Subject,
  SubjectLegislation,
  TaskInstance,
  TaskKind,
  TaskPriority,
  TaskTemplate,
  RecurrenceType,
} from "./types";

function buildIpevWorkspace(): SaciWorkspaceData {
  const orgId = 1;
  const org: Organization = {
    id: orgId,
    sigla: ipevSeed.organization.sigla,
    nome: ipevSeed.organization.nome,
    ods: ipevSeed.organization.ods,
    cidade: ipevSeed.organization.cidade,
    uf: ipevSeed.organization.uf,
    invite_code: ipevSeed.organization.invite_code,
  };

  const gapOrg: Organization = {
    id: 2,
    sigla: "GAP-SJ",
    nome: "Grupamento de Apoio de São José dos Campos",
    ods: "DCTA",
    cidade: "São José dos Campos",
    uf: "SP",
    invite_code: "GAPSJ-ACI-2026",
  };

  const profile: Profile = {
    id: "demo-cap-max",
    organization_id: orgId,
    posto_graduacao: "Cap",
    nome_guerra: "MAX",
    nome_completo: "Cap Max — Agente de Controle Interno",
    email: "maxmps@fab.mil.br",
    role: "aci_admin",
  };

  const teamMembers: Profile[] = [
    profile,
    {
      id: "demo-aux-1",
      organization_id: orgId,
      posto_graduacao: "1S",
      nome_guerra: "SILVA",
      nome_completo: "1S Auxiliar Controle Interno",
      email: "aux1.aci@fab.mil.br",
      role: "auxiliar",
    },
    {
      id: "demo-aux-2",
      organization_id: orgId,
      posto_graduacao: "2S",
      nome_guerra: "SANTOS",
      nome_completo: "2S Auxiliar Controle Interno",
      email: "aux2.aci@fab.mil.br",
      role: "auxiliar",
    },
  ];

  const sectors: Sector[] = ipevSeed.sectors.map((s, i) => ({
    id: i + 1,
    organization_id: orgId,
    sigla: s.sigla,
    nome: s.nome,
    email: s.email ?? null,
    ramal: s.ramal ?? null,
    active: true,
  }));

  const holidays: Holiday[] = ipevSeed.holidays.map((h, i) => ({
    id: i + 1,
    organization_id: orgId,
    holiday_date: h.holiday_date,
    name: h.name,
    scope: h.scope as Holiday["scope"],
  }));

  const legislations: Legislation[] = ipevSeed.legislations.map((l, i) => ({
    id: i + 1,
    organization_id: orgId,
    code: l.code,
    title: l.title,
    norm_type: l.norm_type as NormType,
    issuing_body: l.issuing_body,
    status: l.status as Legislation["status"],
    summary: l.summary,
  }));
  // Repositório local de legislações (apenas referências aos arquivos).
  for (const ref of legislationRepository) {
    const existing = legislations.find((l) => l.code === ref.code);
    if (existing) {
      existing.category = existing.category ?? ref.category;
      existing.file_path = existing.file_path ?? ref.file_path;
      continue;
    }
    legislations.push({
      id: legislations.length + 1,
      organization_id: orgId,
      code: ref.code,
      title: ref.title,
      norm_type: ref.norm_type as NormType,
      issuing_body: ref.issuing_body,
      status: ref.status as Legislation["status"],
      summary: ref.summary,
      published_at: ref.published_at,
      category: ref.category,
      file_path: ref.file_path,
    });
  }
  const seedCategories: Record<string, string> = subjectRepository.legislation_categories;
  for (const l of legislations) {
    if (!l.category && seedCategories[l.code]) l.category = seedCategories[l.code];
  }
  const legByCode = new Map(legislations.map((l) => [l.code, l.id]));

  const subjects: Subject[] = [...ipevSeed.subjects, ...subjectRepository.subjects].map((s, i) => ({
    id: i + 1,
    organization_id: orgId,
    name: s.name,
    category: s.category,
    summary: s.summary,
    tags: s.tags,
  }));
  const subByName = new Map(subjects.map((s) => [s.name, s.id]));

  const subjectLegislations: SubjectLegislation[] = [];
  [...ipevSeed.subject_legislations, ...subjectRepository.links].forEach((lk, i) => {
    const sid = subByName.get(lk.subject_name);
    const lid = legByCode.get(lk.legislation_code);
    if (sid && lid) {
      subjectLegislations.push({
        id: i + 1,
        organization_id: orgId,
        subject_id: sid,
        legislation_id: lid,
        article_reference: lk.article_reference,
        deadline_rule: lk.deadline_rule,
        practical_notes: lk.practical_notes,
      });
    }
  });

  const procedures: Procedure[] = ipevSeed.procedures.map((p, i) => ({
    id: i + 1,
    organization_id: orgId,
    code: p.code,
    title: p.title,
    category: p.category,
    frequency: p.frequency,
    summary: p.summary,
    steps_json: p.steps_json,
    templates_json: p.templates_json,
    legislation_refs: p.legislation_refs,
  }));

  const taskTemplates: TaskTemplate[] = ipevSeed.task_templates.map((t, i) => ({
    id: i + 1,
    organization_id: orgId,
    title: t.title,
    description: t.description,
    kind: t.kind as TaskKind,
    system_name: t.system_name,
    recurrence_type: t.recurrence_type as RecurrenceType,
    day_value: t.day_value,
    months_filter: t.months_filter,
    window_end_day: t.window_end_day,
    sector_sigla: t.sector_sigla,
    destination: t.destination,
    priority: t.priority as TaskPriority,
    legislation_id: legByCode.get(t.leg_code) ?? null,
    article_reference: t.article,
    procedure_code: t.proc_code,
    active: true,
  }));

  // Algumas instancias ja registradas para o mes atual (2026-12) para demonstrar historico e status
  const todayISO = new Date().toISOString().slice(0, 10);
  const currentMonthPrefix = todayISO.slice(0, 7);
  const taskInstances: TaskInstance[] = [
    {
      id: 1001,
      organization_id: orgId,
      template_id: taskTemplates.find((t) => t.day_value === 2 && t.kind === "obrigacao_recorrente")?.id ?? null,
      title: "Enviar Anexo J (Contratos) e Anexo E (Encargos) à SDCON/GAP-SJ",
      description: "Remeter Anexo J (CFO-F) e Anexo E (EAD-RH) para contratos.gapsj@fab.mil.br.",
      kind: "obrigacao_recorrente",
      system_name: "ZIMBRA",
      due_date: `${currentMonthPrefix}-02`,
      start_date: `${currentMonthPrefix}-01`,
      period_key: `${currentMonthPrefix}-tpl-${taskTemplates.find((t) => t.day_value === 2 && t.kind === "obrigacao_recorrente")?.id ?? 16}`,
      status: "concluida",
      priority: "critica",
      sector_sigla: "CFO-F / EAD-RH",
      destination: "GAP-SJ",
      legislation_id: legByCode.get("MD 558/GAP-SJ/19904") ?? null,
      article_reference: "Até 2º dia útil",
      evidence_ref: "E-mail enviado em 02/12 com cópia ACI",
      completed_at: new Date().toISOString(),
    },
    {
      id: 1002,
      organization_id: orgId,
      title: "Conferir Declarações de Isenção de Conflito de Interesses (Contratos 2027)",
      description: "Verificar assinatura dos fiscais designados no e-PAG conforme P-ACI-07 e Lei 12.813/2013.",
      kind: "avulsa",
      system_name: "SILOMS",
      due_date: `${currentMonthPrefix}-14`,
      start_date: `${currentMonthPrefix}-04`,
      status: "em_andamento",
      priority: "alta",
      sector_sigla: "CFO-F",
      destination: "IPEV",
      legislation_id: legByCode.get("Lei 12.813/2013") ?? null,
      article_reference: "P-ACI-07 item 4-c",
    },
    {
      id: 1003,
      organization_id: orgId,
      title: "Despacho de Documentos SILOMS e PCDP com o Diretor",
      description: "Consolidar folha de despacho na Nuvem do IPEV e acompanhar assinaturas do OD/VDIR.",
      kind: "avulsa",
      system_name: "SILOMS / SCDP",
      due_date: todayISO,
      start_date: todayISO,
      status: "pendente",
      priority: "alta",
      sector_sigla: "ACI",
      destination: "IPEV",
      legislation_id: legByCode.get("ICA 179-1") ?? null,
      article_reference: "P-ACI-10",
    },
  ];

  const pcmDocuments: PcmDocument[] = ipevSeed.pcm_documents.map((d, i) => ({
    id: i + 1,
    organization_id: orgId,
    sort_order: d.sort_order,
    destination: d.destination,
    deadline_label: d.deadline_label,
    deadline_business_day: d.deadline_business_day,
    title: d.title,
    legislation_code: d.legislation_code,
    sector_sigla: d.sector_sigla,
    notes: d.notes,
    active: true,
  }));

  const pcmMonthlyStatuses: PcmMonthlyStatus[] = [];
  let statusId = 1;
  ipevSeed.pcm_documents.forEach((d, docIdx) => {
    const docId = docIdx + 1;
    Object.entries(d.statuses_2026).forEach(([mStr, st]) => {
      pcmMonthlyStatuses.push({
        id: statusId++,
        organization_id: orgId,
        document_id: docId,
        year: 2026,
        month: Number(mStr),
        status: st as PcmStatus,
      });
    });
  });

  const pcmMeetings: PcmMeeting[] = [
    {
      id: 1,
      organization_id: orgId,
      year: 2026,
      month: 12,
      meeting_date: "2026-12-17",
      oficio_nup: "67790.000341/2026-44",
      subprocess_ipev: "SILOMS-PCM-12/2026",
      milestones_json: {
        d_minus_7_convocacao: true,
        d_minus_7_auditorio: true,
        d_minus_3_slides: false,
      },
      autuacao_order_json: {
        IPEV: false,
        "CFO-R": false,
        "CFO-X": false,
        "ESM-S": false,
        "ESM-MAA": false,
      },
      dgc_steps_json: {
        tg_extract: true,
        siloms_sign: true,
        dcta_email: false,
        aec_sefa: false,
      },
      notes: "Ordem obrigatória: IPEV → CFO-R → CFO-X → ESM-S → ESM-MAA.",
    },
  ];

  const inventories: Inventory[] = ipevSeed.inventories.map((inv, i) => ({
    id: i + 1,
    organization_id: orgId,
    year: inv.year,
    commission_name: inv.commission_name,
    sector_sigla: inv.sector_sigla,
    portaria: inv.portaria,
    portaria_bi: inv.portaria_bi,
    subprocess_number: inv.subprocess_number,
    report_status: inv.report_status,
    report_date: inv.report_date,
    result_bi: inv.result_bi,
    steps_json: inv.steps_json,
    archived: inv.archived,
  }));

  const specialProcesses: SpecialProcess[] = ipevSeed.special_processes.map((sp, i) => ({
    id: i + 1,
    organization_id: orgId,
    process_type: sp.process_type as SpecialProcessType,
    title: sp.title,
    reference_code: sp.reference_code,
    sector_sigla: sp.sector_sigla,
    responsible_name: sp.responsible_name,
    status: sp.status as SpecialProcessStatus,
    start_date: sp.start_date,
    due_date: sp.due_date,
    duration_days: sp.duration_days,
    steps_json: sp.steps_json,
  }));

  const risks: Risk[] = [];
  const riskActionPlans: RiskActionPlan[] = [];
  const riskActionItems: RiskActionItem[] = [];
  let planCounter = 1;
  let itemCounter = 1;

  ipevSeed.risks.forEach((r, rIdx) => {
    const riskId = rIdx + 1;
    risks.push({
      id: riskId,
      organization_id: orgId,
      year: r.year,
      subprocess_name: r.subprocess_name,
      risk_event: r.risk_event,
      causes: r.causes,
      consequences: r.consequences,
      category: r.category,
      is_budgetary: r.is_budgetary,
      responsible_name: r.responsible_name,
      responsible_email: r.responsible_email,
      responsible_ramal: r.responsible_ramal,
      sector_sigla: r.sector_sigla,
      designados: r.designados,
      current_controls: r.current_controls,
      control_design_eval: r.control_design_eval,
      control_op_eval: r.control_op_eval,
      inherent_impacts: r.inherent_impacts,
      inherent_probability: r.inherent_probability,
      residual_impacts: r.residual_impacts,
      residual_probability: r.residual_probability,
      response_type: r.response_type,
      urgency: r.urgency,
      trend: r.trend,
      contingency_trigger: r.contingency_trigger,
      contingency_summary: r.contingency_summary,
      start_date: r.start_date,
      end_date: r.end_date,
      status: r.status,
    });

    r.plans.forEach((p) => {
      const planId = planCounter++;
      riskActionPlans.push({
        id: planId,
        organization_id: orgId,
        risk_id: riskId,
        line_number: p.line_number,
        plan_type: p.plan_type as "PREVENTIVA" | "CONTINGÊNCIA",
        objective: p.objective,
        what_title: p.what_title,
        plan_summary: p.plan_summary,
        who_name: p.who_name,
        where_location: p.where_location,
        when_range: p.when_range,
      });

      p.items.forEach((it, itemIdx) => {
        riskActionItems.push({
          id: itemCounter++,
          organization_id: orgId,
          plan_id: planId,
          item_order: itemIdx + 1,
          description: it.description,
          weight_percent: it.weight_percent,
          completed: false,
        });
      });
    });
  });

  const quickLinks: QuickLink[] = ipevSeed.quick_links.map((q, i) => ({
    id: i + 1,
    organization_id: orgId,
    category: q.category,
    name: q.name,
    url: q.url,
    description: q.description,
    sort_order: q.sort_order,
  }));

  return {
    isDemoMode: true,
    profile,
    organization: org,
    availableOrganizations: [org, gapOrg],
    teamMembers,
    sectors,
    holidays,
    legislations,
    subjects,
    subjectLegislations,
    procedures,
    taskTemplates,
    taskInstances,
    pcmDocuments,
    pcmMonthlyStatuses,
    pcmMeetings,
    inventories,
    specialProcesses,
    risks,
    riskActionPlans,
    riskActionItems,
    quickLinks,
  };
}

export function buildGapSjDemoWorkspace(): SaciWorkspaceData {
  const base = buildIpevWorkspace();
  const orgId = 2;
  const gapOrg = base.availableOrganizations[1];
  return {
    ...base,
    organization: gapOrg,
    profile: {
      ...base.profile,
      organization_id: orgId,
      posto_graduacao: "Maj",
      nome_guerra: "ACI GAP-SJ",
      nome_completo: "Agente de Controle Interno do GAP-SJ",
      email: "aci.gapsj@fab.mil.br",
    },
    teamMembers: [
      {
        id: "demo-gapsj-admin",
        organization_id: orgId,
        posto_graduacao: "Maj",
        nome_guerra: "ACI GAP-SJ",
        email: "aci.gapsj@fab.mil.br",
        role: "aci_admin",
      },
    ],
    sectors: base.sectors.slice(0, 7).map((s) => ({ ...s, organization_id: orgId })),
    holidays: base.holidays.map((h) => ({ ...h, organization_id: orgId })),
    legislations: base.legislations.slice(0, 6).map((l) => ({ ...l, organization_id: orgId })),
    subjects: base.subjects.slice(0, 5).map((s) => ({ ...s, organization_id: orgId })),
    subjectLegislations: base.subjectLegislations
      .filter((sl) => sl.subject_id <= 5 && sl.legislation_id <= 6)
      .map((sl) => ({ ...sl, organization_id: orgId })),
    procedures: base.procedures.slice(0, 5).map((p) => ({ ...p, organization_id: orgId })),
    taskTemplates: base.taskTemplates.slice(0, 10).map((t) => ({ ...t, organization_id: orgId, destination: "GAP-SJ" })),
    taskInstances: [
      {
        id: 2001,
        organization_id: orgId,
        title: "Consolidar Prestação de Contas das OMs Apoiadas (GAP-SJ)",
        description: "Receber anexos 7C, Q, R, 13O, 13K, N, 13L e B até o 3º dia útil.",
        kind: "obrigacao_recorrente",
        system_name: "SILOMS",
        due_date: new Date().toISOString().slice(0, 10),
        start_date: new Date().toISOString().slice(0, 8) + "01",
        status: "pendente",
        priority: "critica",
        sector_sigla: "ACI",
        destination: "SEFA / DIREF",
      },
    ],
    pcmDocuments: base.pcmDocuments.slice(0, 10).map((d) => ({ ...d, organization_id: orgId, destination: "GAP-SJ" })),
    pcmMonthlyStatuses: base.pcmMonthlyStatuses
      .filter((ms) => ms.document_id <= 10)
      .map((ms) => ({ ...ms, organization_id: orgId, status: ms.month <= 6 ? "ok" : "pendente" })),
    pcmMeetings: [],
    inventories: [
      {
        id: 901,
        organization_id: orgId,
        year: 2026,
        commission_name: "Comissão de Inventário Analítico do GAP-SJ (BMP)",
        sector_sigla: "CFO-R",
        portaria: "12/GAP-SJ",
        report_status: "Em andamento",
        steps_json: { cronograma: true, oficio_ead: true, portaria_bi: true },
        archived: false,
      },
    ],
    specialProcesses: [],
    risks: [],
    riskActionPlans: [],
    riskActionItems: [],
    quickLinks: base.quickLinks.slice(0, 6).map((q) => ({ ...q, organization_id: orgId })),
  };
}

export function getInitialDemoWorkspace(orgSigla = "IPEV"): SaciWorkspaceData {
  if (orgSigla === "GAP-SJ") {
    return buildGapSjDemoWorkspace();
  }
  return buildIpevWorkspace();
}
