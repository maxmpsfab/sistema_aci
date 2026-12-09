export type UserRole = "aci_admin" | "auxiliar";

export interface Organization {
  id: number;
  sigla: string;
  nome: string;
  ods: string;
  cidade: string;
  uf: string;
  invite_code: string;
  created_at?: string;
}

export interface Profile {
  id: string;
  organization_id: number;
  posto_graduacao: string;
  nome_guerra: string;
  nome_completo?: string | null;
  email: string;
  role: UserRole;
  avatar_url?: string | null;
}

export interface Sector {
  id: number;
  organization_id: number;
  sigla: string;
  nome: string;
  email?: string | null;
  ramal?: string | null;
  active: boolean;
}

export interface Holiday {
  id: number;
  organization_id: number;
  holiday_date: string; // YYYY-MM-DD
  name: string;
  scope: "nacional" | "estadual" | "municipal" | "om";
}

export const NORM_TYPES = [
  "ICA",
  "MCA",
  "NSCA",
  "DCA",
  "RADA",
  "Lei",
  "Decreto",
  "Medida Provisória",
  "Portaria",
  "Instrução Normativa",
  "Resolução",
  "Ofício",
  "MD",
  "FAX",
  "Parecer",
  "Nota",
  "Despacho",
  "Acórdão",
  "Manual",
  "Orientação",
  "BCA",
  "Modelo",
  "Outro",
] as const;

export type NormType = (typeof NORM_TYPES)[number];

export type LegislationStatus = "vigente" | "alterada" | "revogada";

export interface Legislation {
  id: number;
  organization_id: number;
  code: string;
  title: string;
  norm_type: NormType;
  issuing_body: string;
  status: LegislationStatus;
  summary?: string | null;
  url?: string | null;
  published_at?: string | null;
  /** Categoria/pasta temática do repositório (ex.: "Compras / Aquisição Exterior"). */
  category?: string | null;
  /** Caminho do arquivo relativo à pasta raiz do repositório. O conteúdo não é armazenado. */
  file_path?: string | null;
}

export interface Subject {
  id: number;
  organization_id: number;
  name: string;
  category: string;
  summary?: string | null;
  tags: string[];
}

export interface SubjectLegislation {
  id: number;
  organization_id: number;
  subject_id: number;
  legislation_id: number;
  article_reference: string;
  deadline_rule?: string | null;
  practical_notes?: string | null;
}

export interface SubjectWithLegislations extends Subject {
  legislations: Array<{
    link_id: number;
    legislation_id: number;
    code: string;
    title: string;
    norm_type: NormType;
    status: LegislationStatus;
    article_reference: string;
    deadline_rule?: string | null;
    practical_notes?: string | null;
  }>;
}

export interface LegislationWithSubjects extends Legislation {
  subjects: Array<{
    link_id: number;
    subject_id: number;
    name: string;
    category: string;
    article_reference: string;
    deadline_rule?: string | null;
    practical_notes?: string | null;
  }>;
}

export interface NormativeSearchResult {
  subjects: SubjectWithLegislations[];
  legislations: LegislationWithSubjects[];
}

export interface ProcedureStep {
  order: number;
  text: string;
}

export interface ProcedureTemplate {
  label: string;
  text: string;
}

export interface Procedure {
  id: number;
  organization_id: number;
  code: string;
  title: string;
  category: string;
  frequency: string;
  summary?: string | null;
  steps_json: ProcedureStep[];
  templates_json: ProcedureTemplate[];
  legislation_refs: string[];
}

export type TaskKind = "rotina_checklist" | "obrigacao_recorrente" | "avulsa";

export type RecurrenceType =
  | "daily"
  | "weekly"
  | "monthly_business_day"
  | "monthly_fixed_day"
  | "monthly_last_business_day"
  | "bimonthly_even"
  | "quarterly"
  | "specific_months"
  | "annual"
  | "on_demand";

export type TaskPriority = "baixa" | "media" | "alta" | "critica";

export type TaskStatus =
  | "pendente"
  | "em_andamento"
  | "concluida"
  | "atrasada"
  | "cancelada";

export interface TaskTemplate {
  id: number;
  organization_id: number;
  title: string;
  description?: string | null;
  kind: TaskKind;
  system_name?: string | null;
  recurrence_type: RecurrenceType;
  day_value?: number | null;
  months_filter?: number[] | null;
  window_end_day?: number | null;
  sector_sigla?: string | null;
  destination?: string | null;
  priority: TaskPriority;
  subject_id?: number | null;
  legislation_id?: number | null;
  article_reference?: string | null;
  procedure_code?: string | null;
  active: boolean;
}

export interface TaskInstance {
  id: number;
  organization_id: number;
  template_id?: number | null;
  title: string;
  description?: string | null;
  kind: TaskKind;
  system_name?: string | null;
  due_date: string; // YYYY-MM-DD
  start_date?: string | null;
  period_key?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  sector_sigla?: string | null;
  destination?: string | null;
  subject_id?: number | null;
  legislation_id?: number | null;
  article_reference?: string | null;
  evidence_ref?: string | null;
  notes?: string | null;
  completed_at?: string | null;
  completed_by?: string | null;
}

export type PcmStatus =
  | "pendente"
  | "recebido"
  | "conferido"
  | "assinado"
  | "ok"
  | "na";

export interface PcmDocument {
  id: number;
  organization_id: number;
  sort_order: number;
  destination: string;
  deadline_label?: string | null;
  deadline_business_day?: number | null;
  title: string;
  legislation_code?: string | null;
  sector_sigla?: string | null;
  notes?: string | null;
  active: boolean;
}

export interface PcmMonthlyStatus {
  id: number;
  organization_id: number;
  document_id: number;
  year: number;
  month: number;
  status: PcmStatus;
  subprocess_number?: string | null;
  notes?: string | null;
  updated_at?: string;
}

export interface PcmMeeting {
  id: number;
  organization_id: number;
  year: number;
  month: number;
  meeting_date?: string | null;
  oficio_nup?: string | null;
  subprocess_ipev?: string | null;
  milestones_json: Record<string, boolean>;
  autuacao_order_json: Record<string, boolean>;
  dgc_steps_json: Record<string, boolean>;
  notes?: string | null;
}

export interface Inventory {
  id: number;
  organization_id: number;
  year: number;
  commission_name: string;
  sector_sigla?: string | null;
  portaria?: string | null;
  portaria_bi?: string | null;
  subprocess_number?: string | null;
  report_status: string;
  report_date?: string | null;
  result_bi?: string | null;
  steps_json: Record<string, boolean>;
  improprieties_notes?: string | null;
  archived: boolean;
}

export type SpecialProcessType =
  | "comissionamento"
  | "grat_rep"
  | "inspecao_interna"
  | "contrato"
  | "bmp_conferencia"
  | "bmp_desfazimento"
  | "reutilizar"
  | "agentes_adm"
  | "despacho_diretor"
  | "restos_pagar";

export type SpecialProcessStatus =
  | "aberto"
  | "em_andamento"
  | "aguardando_externo"
  | "concluido"
  | "cancelado";

export interface SpecialProcessStep {
  title: string;
  done: boolean;
}

export interface SpecialProcess {
  id: number;
  organization_id: number;
  process_type: SpecialProcessType;
  title: string;
  reference_code?: string | null;
  sector_sigla?: string | null;
  responsible_name?: string | null;
  status: SpecialProcessStatus;
  start_date?: string | null;
  due_date?: string | null;
  duration_days?: number | null;
  steps_json: SpecialProcessStep[];
  notes?: string | null;
}

export interface ImpactCriteria {
  gestao: number;
  regulacao: number;
  reputacao: number;
  servicos: number;
  hierarquica: number;
  orcamentario: number;
}

export interface Risk {
  id: number;
  organization_id: number;
  year: number;
  subprocess_name: string;
  risk_event: string;
  causes?: string | null;
  consequences?: string | null;
  category: string;
  is_budgetary: boolean;
  responsible_name?: string | null;
  responsible_email?: string | null;
  responsible_ramal?: string | null;
  sector_sigla?: string | null;
  designados?: string | null;
  current_controls?: string | null;
  control_design_eval?: string | null;
  control_op_eval?: string | null;
  inherent_impacts: ImpactCriteria;
  inherent_probability: number;
  residual_impacts: ImpactCriteria;
  residual_probability: number;
  response_type: string;
  urgency: number;
  trend: number;
  contingency_trigger?: string | null;
  contingency_summary?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: string;
}

export interface RiskActionPlan {
  id: number;
  organization_id: number;
  risk_id: number;
  line_number: number;
  plan_type: "PREVENTIVA" | "CONTINGÊNCIA";
  objective: string;
  what_title: string;
  plan_summary?: string | null;
  who_name?: string | null;
  where_location?: string | null;
  when_range?: string | null;
}

export interface RiskActionItem {
  id: number;
  organization_id: number;
  plan_id: number;
  item_order: number;
  description: string;
  weight_percent: number;
  completed: boolean;
  completed_at?: string | null;
  evidence_notes?: string | null;
}

export interface RiskWithPlans extends Risk {
  plans: Array<
    RiskActionPlan & {
      items: RiskActionItem[];
    }
  >;
}

export interface QuickLink {
  id: number;
  organization_id: number;
  category: string;
  name: string;
  url: string;
  description?: string | null;
  sort_order: number;
}

export interface SaciWorkspaceData {
  isDemoMode: boolean;
  profile: Profile;
  organization: Organization;
  availableOrganizations: Organization[];
  teamMembers: Profile[];
  sectors: Sector[];
  holidays: Holiday[];
  legislations: Legislation[];
  subjects: Subject[];
  subjectLegislations: SubjectLegislation[];
  procedures: Procedure[];
  taskTemplates: TaskTemplate[];
  taskInstances: TaskInstance[];
  pcmDocuments: PcmDocument[];
  pcmMonthlyStatuses: PcmMonthlyStatus[];
  pcmMeetings: PcmMeeting[];
  inventories: Inventory[];
  specialProcesses: SpecialProcess[];
  risks: Risk[];
  riskActionPlans: RiskActionPlan[];
  riskActionItems: RiskActionItem[];
  quickLinks: QuickLink[];
}
