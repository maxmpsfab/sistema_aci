-- ============================================================================
-- SACI — Sistema da Assessoria de Controle Interno (Multi-OM)
-- Migration 0001: Schema inicial, extensoes, RLS Multi-OM, FTS PT-BR e RPCs
-- ============================================================================

-- 1. Extensoes necessarias (em schema dedicado)
create schema if not exists extensions;
grant usage on schema extensions to authenticated;
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- Funcao imutavel para indices GIN e tsvector gerado sem acentos
create or replace function public.immutable_unaccent(text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, $1);
$$;

-- Schema privado nao exposto via PostgREST/Data API para helpers SECURITY DEFINER
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ============================================================================
-- 2. Organizações Militares (OMs) e Perfis
-- ============================================================================

create table if not exists public.organizations (
  id bigint generated always as identity primary key,
  sigla text not null unique,
  nome text not null,
  ods text not null default 'DCTA',
  cidade text not null default 'São José dos Campos',
  uf text not null default 'SP',
  invite_code text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organizations_sigla_upper check (sigla = upper(trim(sigla)) and char_length(trim(sigla)) >= 2),
  constraint organizations_invite_upper check (invite_code = upper(trim(invite_code)) and char_length(trim(invite_code)) >= 6)
);

create trigger trg_organizations_updated_at
  before update on public.organizations
  for each row execute function private.set_updated_at();

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id bigint not null references public.organizations(id) on delete restrict,
  posto_graduacao text not null default 'Cap',
  nome_guerra text not null,
  nome_completo text,
  email text not null,
  role text not null default 'auxiliar' check (role in ('aci_admin', 'auxiliar')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_organization_id_idx on public.profiles (organization_id);
create index if not exists profiles_org_role_idx on public.profiles (organization_id, role);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 3. Setores e Feriados
-- ============================================================================

create table if not exists public.sectors (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  sigla text not null,
  nome text not null,
  email text,
  ramal text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint sectors_org_sigla_uq unique (organization_id, sigla)
);

create index if not exists sectors_organization_id_idx on public.sectors (organization_id);

create table if not exists public.holidays (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  holiday_date date not null,
  name text not null,
  scope text not null default 'nacional' check (scope in ('nacional', 'estadual', 'municipal', 'om')),
  created_at timestamptz not null default now(),
  constraint holidays_org_date_uq unique (organization_id, holiday_date)
);

create index if not exists holidays_organization_id_idx on public.holidays (organization_id);

-- ============================================================================
-- 4. Base Normativa (Legislações, Assuntos, Vínculos N:N e POPs)
-- ============================================================================

create table if not exists public.legislations (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  code text not null,
  title text not null,
  norm_type text not null default 'ICA' check (norm_type in ('ICA', 'MCA', 'RADA', 'Lei', 'Decreto', 'Portaria', 'Ofício', 'MD', 'FAX', 'Outro')),
  issuing_body text not null default 'COMAER',
  status text not null default 'vigente' check (status in ('vigente', 'alterada', 'revogada')),
  summary text,
  url text,
  published_at date,
  search_vector tsvector generated always as (
    setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(code, ''))), 'A') ||
    setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(title, ''))), 'A') ||
    setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(issuing_body, ''))), 'B') ||
    setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(summary, ''))), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint legislations_org_code_uq unique (organization_id, code)
);

create index if not exists legislations_organization_id_idx on public.legislations (organization_id);
create index if not exists legislations_search_vector_idx on public.legislations using gin (search_vector);
create index if not exists legislations_trgm_idx on public.legislations using gin (public.immutable_unaccent(lower(code || ' ' || title)) extensions.gin_trgm_ops);

create trigger trg_legislations_updated_at
  before update on public.legislations
  for each row execute function private.set_updated_at();

create table if not exists public.subjects (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  name text not null,
  category text not null default 'Geral',
  summary text,
  tags text[] not null default '{}',
  search_vector tsvector generated always as (
    setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(name, ''))), 'A') ||
    setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(category, ''))), 'B') ||
    setweight(to_tsvector('portuguese', public.immutable_unaccent(coalesce(summary, ''))), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subjects_org_name_uq unique (organization_id, name)
);

create index if not exists subjects_organization_id_idx on public.subjects (organization_id);
create index if not exists subjects_search_vector_idx on public.subjects using gin (search_vector);
create index if not exists subjects_trgm_idx on public.subjects using gin (public.immutable_unaccent(lower(name || ' ' || coalesce(summary, ''))) extensions.gin_trgm_ops);

create trigger trg_subjects_updated_at
  before update on public.subjects
  for each row execute function private.set_updated_at();

create table if not exists public.subject_legislations (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  subject_id bigint not null references public.subjects(id) on delete cascade,
  legislation_id bigint not null references public.legislations(id) on delete cascade,
  article_reference text not null default '',
  deadline_rule text,
  practical_notes text,
  created_at timestamptz not null default now(),
  constraint subject_legislations_uq unique (subject_id, legislation_id, article_reference)
);

create index if not exists subject_legislations_org_id_idx on public.subject_legislations (organization_id);
create index if not exists subject_legislations_subject_id_idx on public.subject_legislations (subject_id);
create index if not exists subject_legislations_legislation_id_idx on public.subject_legislations (legislation_id);

create table if not exists public.procedures (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  code text not null,
  title text not null,
  category text not null default 'Rotina ACI',
  frequency text not null default 'Sob demanda',
  summary text,
  steps_json jsonb not null default '[]'::jsonb,
  templates_json jsonb not null default '[]'::jsonb,
  legislation_refs text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint procedures_org_code_uq unique (organization_id, code)
);

create index if not exists procedures_organization_id_idx on public.procedures (organization_id);

create trigger trg_procedures_updated_at
  before update on public.procedures
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 5. Tarefas, Rotinas e Checklists
-- ============================================================================

create table if not exists public.task_templates (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  title text not null,
  description text,
  kind text not null default 'obrigacao_recorrente' check (kind in ('rotina_checklist', 'obrigacao_recorrente', 'avulsa')),
  system_name text,
  recurrence_type text not null default 'monthly_business_day' check (
    recurrence_type in (
      'daily',
      'weekly',
      'monthly_business_day',
      'monthly_fixed_day',
      'monthly_last_business_day',
      'bimonthly_even',
      'quarterly',
      'specific_months',
      'annual',
      'on_demand'
    )
  ),
  day_value smallint,
  months_filter smallint[],
  window_end_day smallint,
  sector_sigla text,
  destination text,
  priority text not null default 'media' check (priority in ('baixa', 'media', 'alta', 'critica')),
  subject_id bigint references public.subjects(id) on delete set null,
  legislation_id bigint references public.legislations(id) on delete set null,
  article_reference text,
  procedure_code text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists task_templates_organization_id_idx on public.task_templates (organization_id);
create index if not exists task_templates_subject_id_idx on public.task_templates (subject_id);
create index if not exists task_templates_legislation_id_idx on public.task_templates (legislation_id);

create trigger trg_task_templates_updated_at
  before update on public.task_templates
  for each row execute function private.set_updated_at();

create table if not exists public.task_instances (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  template_id bigint references public.task_templates(id) on delete set null,
  title text not null,
  description text,
  kind text not null default 'avulsa' check (kind in ('rotina_checklist', 'obrigacao_recorrente', 'avulsa')),
  system_name text,
  due_date date not null,
  start_date date,
  period_key text,
  status text not null default 'pendente' check (status in ('pendente', 'em_andamento', 'concluida', 'atrasada', 'cancelada')),
  priority text not null default 'media' check (priority in ('baixa', 'media', 'alta', 'critica')),
  sector_sigla text,
  destination text,
  subject_id bigint references public.subjects(id) on delete set null,
  legislation_id bigint references public.legislations(id) on delete set null,
  article_reference text,
  evidence_ref text,
  notes text,
  completed_at timestamptz,
  completed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists task_instances_organization_id_idx on public.task_instances (organization_id);
create index if not exists task_instances_template_id_idx on public.task_instances (template_id);
create index if not exists task_instances_subject_id_idx on public.task_instances (subject_id);
create index if not exists task_instances_legislation_id_idx on public.task_instances (legislation_id);
create index if not exists task_instances_completed_by_idx on public.task_instances (completed_by);
create index if not exists task_instances_org_due_status_idx on public.task_instances (organization_id, due_date, status);
create unique index if not exists task_instances_template_period_uq
  on public.task_instances (organization_id, template_id, period_key)
  where template_id is not null and period_key is not null;

create trigger trg_task_instances_updated_at
  before update on public.task_instances
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 6. Prestação de Contas Mensal (PCM) & DGC
-- ============================================================================

create table if not exists public.pcm_documents (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  sort_order integer not null default 0,
  destination text not null default 'IPEV',
  deadline_label text,
  deadline_business_day smallint,
  title text not null,
  legislation_code text,
  sector_sigla text,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists pcm_documents_organization_id_idx on public.pcm_documents (organization_id);

create table if not exists public.pcm_monthly_status (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  document_id bigint not null references public.pcm_documents(id) on delete cascade,
  year smallint not null,
  month smallint not null check (month between 1 and 12),
  status text not null default 'pendente' check (status in ('pendente', 'recebido', 'conferido', 'assinado', 'ok', 'na')),
  subprocess_number text,
  notes text,
  updated_at timestamptz not null default now(),
  constraint pcm_monthly_status_uq unique (document_id, year, month)
);

create index if not exists pcm_monthly_status_org_idx on public.pcm_monthly_status (organization_id);
create index if not exists pcm_monthly_status_doc_idx on public.pcm_monthly_status (document_id);
create index if not exists pcm_monthly_status_org_ym_idx on public.pcm_monthly_status (organization_id, year, month);

create trigger trg_pcm_monthly_status_updated_at
  before update on public.pcm_monthly_status
  for each row execute function private.set_updated_at();

create table if not exists public.pcm_meetings (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  year smallint not null,
  month smallint not null check (month between 1 and 12),
  meeting_date date,
  oficio_nup text,
  subprocess_ipev text,
  milestones_json jsonb not null default '{}'::jsonb,
  autuacao_order_json jsonb not null default '{}'::jsonb,
  dgc_steps_json jsonb not null default '{}'::jsonb,
  notes text,
  updated_at timestamptz not null default now(),
  constraint pcm_meetings_org_ym_uq unique (organization_id, year, month)
);

create index if not exists pcm_meetings_organization_id_idx on public.pcm_meetings (organization_id);

create trigger trg_pcm_meetings_updated_at
  before update on public.pcm_meetings
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 7. Inventários Analíticos e Processos Especiais
-- ============================================================================

create table if not exists public.inventories (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  year smallint not null,
  commission_name text not null,
  sector_sigla text,
  portaria text,
  portaria_bi text,
  subprocess_number text,
  report_status text not null default 'Pendente',
  report_date date,
  result_bi text,
  steps_json jsonb not null default '{}'::jsonb,
  improprieties_notes text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inventories_organization_id_idx on public.inventories (organization_id);

create trigger trg_inventories_updated_at
  before update on public.inventories
  for each row execute function private.set_updated_at();

create table if not exists public.special_processes (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  process_type text not null check (
    process_type in (
      'comissionamento',
      'grat_rep',
      'inspecao_interna',
      'contrato',
      'bmp_conferencia',
      'bmp_desfazimento',
      'reutilizar',
      'agentes_adm',
      'despacho_diretor',
      'restos_pagar'
    )
  ),
  title text not null,
  reference_code text,
  sector_sigla text,
  responsible_name text,
  status text not null default 'aberto' check (status in ('aberto', 'em_andamento', 'aguardando_externo', 'concluido', 'cancelado')),
  start_date date,
  due_date date,
  duration_days integer,
  steps_json jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists special_processes_organization_id_idx on public.special_processes (organization_id);

create trigger trg_special_processes_updated_at
  before update on public.special_processes
  for each row execute function private.set_updated_at();

-- ============================================================================
-- 8. Gestão de Riscos & Planos de Ação 5W2H
-- ============================================================================

create table if not exists public.risks (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  year smallint not null default 2027,
  subprocess_name text not null,
  risk_event text not null,
  causes text,
  consequences text,
  category text not null default 'Operacional',
  is_budgetary boolean not null default false,
  responsible_name text,
  responsible_email text,
  responsible_ramal text,
  sector_sigla text,
  designados text,
  current_controls text,
  control_design_eval text,
  control_op_eval text,
  inherent_impacts jsonb not null default '{"gestao":3,"regulacao":3,"reputacao":3,"servicos":3,"hierarquica":3,"orcamentario":3}'::jsonb,
  inherent_probability smallint not null default 2 check (inherent_probability between 1 and 5),
  residual_impacts jsonb not null default '{"gestao":2,"regulacao":2,"reputacao":2,"servicos":2,"hierarquica":2,"orcamentario":2}'::jsonb,
  residual_probability smallint not null default 1 check (residual_probability between 1 and 5),
  response_type text not null default 'Mitigar',
  urgency smallint not null default 2 check (urgency between 1 and 5),
  trend smallint not null default 2 check (trend between 1 and 5),
  contingency_trigger text,
  contingency_summary text,
  start_date date,
  end_date date,
  status text not null default 'Não Iniciado',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists risks_organization_id_idx on public.risks (organization_id);

create trigger trg_risks_updated_at
  before update on public.risks
  for each row execute function private.set_updated_at();

create table if not exists public.risk_action_plans (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  risk_id bigint not null references public.risks(id) on delete cascade,
  line_number smallint not null default 1,
  plan_type text not null default 'PREVENTIVA' check (plan_type in ('PREVENTIVA', 'CONTINGÊNCIA')),
  objective text not null default 'Melhorar o Controle Existente',
  what_title text not null,
  plan_summary text,
  who_name text,
  where_location text,
  when_range text,
  created_at timestamptz not null default now()
);

create index if not exists risk_action_plans_org_id_idx on public.risk_action_plans (organization_id);
create index if not exists risk_action_plans_risk_id_idx on public.risk_action_plans (risk_id);

create table if not exists public.risk_action_items (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  plan_id bigint not null references public.risk_action_plans(id) on delete cascade,
  item_order smallint not null default 1,
  description text not null,
  weight_percent numeric(5,2) not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  evidence_notes text
);

create index if not exists risk_action_items_org_id_idx on public.risk_action_items (organization_id);
create index if not exists risk_action_items_plan_id_idx on public.risk_action_items (plan_id);

-- ============================================================================
-- 9. Mundo Eletrônico (Links Rápidos)
-- ============================================================================

create table if not exists public.quick_links (
  id bigint generated always as identity primary key,
  organization_id bigint not null references public.organizations(id) on delete cascade,
  category text not null default 'Sistemas',
  name text not null,
  url text not null,
  description text,
  sort_order integer not null default 0
);

create index if not exists quick_links_organization_id_idx on public.quick_links (organization_id);

-- ============================================================================
-- 10. Funções Auxiliares Privadas para RLS & Proteção de Perfil
-- ============================================================================

create or replace function private.current_user_org_id()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select organization_id
  from public.profiles
  where id = (select auth.uid())
  limit 1;
$$;

create or replace function private.is_org_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'aci_admin'
  );
$$;

revoke all on function private.current_user_org_id() from public, anon, service_role;
grant execute on function private.current_user_org_id() to authenticated;

revoke all on function private.is_org_admin() from public, anon, service_role;
grant execute on function private.is_org_admin() to authenticated;

-- Impede alteracao indevida de organization_id ou escalonamento de role por usuarios nao-admin
create or replace function private.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_user in ('postgres', 'supabase_admin') then
    return new;
  end if;

  if new.organization_id is distinct from old.organization_id then
    raise exception 'Nao e permitido alterar a organizacao do perfil diretamente.';
  end if;

  if new.role is distinct from old.role then
    if not (
      exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
          and p.organization_id = old.organization_id
          and p.role = 'aci_admin'
      )
    ) then
      raise exception 'Apenas o administrador da ACI pode alterar perfis de acesso.';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.guard_profile_update() from public, anon, service_role;

create trigger trg_profiles_guard_update
  before update on public.profiles
  for each row execute function private.guard_profile_update();

-- ============================================================================
-- 11. Privilégios (GRANT / REVOKE) & Row Level Security (RLS)
-- ============================================================================

-- Revoga qualquer privilegio de anon em todas as tabelas
revoke all on table
  public.organizations,
  public.profiles,
  public.sectors,
  public.holidays,
  public.legislations,
  public.subjects,
  public.subject_legislations,
  public.procedures,
  public.task_templates,
  public.task_instances,
  public.pcm_documents,
  public.pcm_monthly_status,
  public.pcm_meetings,
  public.inventories,
  public.special_processes,
  public.risks,
  public.risk_action_plans,
  public.risk_action_items,
  public.quick_links
from anon, public;

-- Grants para authenticated
grant select, update on table public.organizations to authenticated;
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table
  public.sectors,
  public.holidays,
  public.legislations,
  public.subjects,
  public.subject_legislations,
  public.procedures,
  public.task_templates,
  public.task_instances,
  public.pcm_documents,
  public.pcm_monthly_status,
  public.pcm_meetings,
  public.inventories,
  public.special_processes,
  public.risks,
  public.risk_action_plans,
  public.risk_action_items,
  public.quick_links
to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Habilita RLS em todas as tabelas
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.sectors enable row level security;
alter table public.holidays enable row level security;
alter table public.legislations enable row level security;
alter table public.subjects enable row level security;
alter table public.subject_legislations enable row level security;
alter table public.procedures enable row level security;
alter table public.task_templates enable row level security;
alter table public.task_instances enable row level security;
alter table public.pcm_documents enable row level security;
alter table public.pcm_monthly_status enable row level security;
alter table public.pcm_meetings enable row level security;
alter table public.inventories enable row level security;
alter table public.special_processes enable row level security;
alter table public.risks enable row level security;
alter table public.risk_action_plans enable row level security;
alter table public.risk_action_items enable row level security;
alter table public.quick_links enable row level security;

-- Policies: organizations
create policy organizations_select_own
  on public.organizations for select to authenticated
  using (id = (select private.current_user_org_id()));

create policy organizations_update_admin
  on public.organizations for update to authenticated
  using (id = (select private.current_user_org_id()) and (select private.is_org_admin()))
  with check (id = (select private.current_user_org_id()) and (select private.is_org_admin()));

-- Policies: profiles
create policy profiles_select_same_org
  on public.profiles for select to authenticated
  using (organization_id = (select private.current_user_org_id()) or id = (select auth.uid()));

create policy profiles_update_self_or_admin
  on public.profiles for update to authenticated
  using (
    id = (select auth.uid())
    or (organization_id = (select private.current_user_org_id()) and (select private.is_org_admin()))
  )
  with check (
    organization_id = (select private.current_user_org_id())
    and (id = (select auth.uid()) or (select private.is_org_admin()))
  );

-- Macro auxiliar de criacao de policies Multi-OM padrao
do $$
declare
  tbl text;
  tables text[] := array[
    'sectors',
    'holidays',
    'legislations',
    'subjects',
    'subject_legislations',
    'procedures',
    'task_templates',
    'task_instances',
    'pcm_documents',
    'pcm_monthly_status',
    'pcm_meetings',
    'inventories',
    'special_processes',
    'risks',
    'risk_action_plans',
    'risk_action_items',
    'quick_links'
  ];
begin
  foreach tbl in array tables loop
    execute format('
      create policy %I on public.%I for select to authenticated
      using (organization_id = (select private.current_user_org_id()));
    ', tbl || '_select_org', tbl);

    execute format('
      create policy %I on public.%I for insert to authenticated
      with check (organization_id = (select private.current_user_org_id()));
    ', tbl || '_insert_org', tbl);

    execute format('
      create policy %I on public.%I for update to authenticated
      using (organization_id = (select private.current_user_org_id()))
      with check (organization_id = (select private.current_user_org_id()));
    ', tbl || '_update_org', tbl);

    execute format('
      create policy %I on public.%I for delete to authenticated
      using (organization_id = (select private.current_user_org_id()));
    ', tbl || '_delete_org', tbl);
  end loop;
end $$;

-- ============================================================================
-- 12. Starter Pack FAB para Novas OMs e Onboarding Multi-OM
-- ============================================================================

create or replace function private.seed_fab_starter_pack(p_org_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_leg_179 bigint;
  v_leg_172_3 bigint;
  v_leg_172_4 bigint;
  v_leg_79_1 bigint;
  v_leg_12813 bigint;
  v_sub_bmp bigint;
  v_sub_pcm bigint;
  v_sub_inv bigint;
  v_sub_conflito bigint;
begin
  -- Setores padrao de uma OM FAB
  insert into public.sectors (organization_id, sigla, nome) values
    (p_org_id, 'ACI', 'Assessoria de Controle Interno'),
    (p_org_id, 'CFO-R', 'Seção de Registro / Bens Móveis Permanentes'),
    (p_org_id, 'CFO-X', 'Almoxarifado / Material de Consumo'),
    (p_org_id, 'CFO-C', 'Seção de Licitações e Contratos / Orçamento'),
    (p_org_id, 'CFO-F', 'Seção de Finanças'),
    (p_org_id, 'EAD-RH', 'Seção de Recursos Humanos'),
    (p_org_id, 'EAD-I', 'Infraestrutura / Telecomunicações'),
    (p_org_id, 'CTI', 'Tecnologia da Informação')
  on conflict (organization_id, sigla) do nothing;

  -- Feriados nacionais 2026-2027
  insert into public.holidays (organization_id, holiday_date, name, scope) values
    (p_org_id, '2026-01-01', 'Confraternização Universal', 'nacional'),
    (p_org_id, '2026-04-03', 'Sexta-feira Santa', 'nacional'),
    (p_org_id, '2026-04-21', 'Tiradentes', 'nacional'),
    (p_org_id, '2026-05-01', 'Dia do Trabalhador', 'nacional'),
    (p_org_id, '2026-09-07', 'Independência do Brasil', 'nacional'),
    (p_org_id, '2026-10-12', 'Nossa Senhora Aparecida', 'nacional'),
    (p_org_id, '2026-11-02', 'Finados', 'nacional'),
    (p_org_id, '2026-11-15', 'Proclamação da República', 'nacional'),
    (p_org_id, '2026-11-20', 'Dia da Consciência Negra', 'nacional'),
    (p_org_id, '2026-12-25', 'Natal', 'nacional'),
    (p_org_id, '2027-01-01', 'Confraternização Universal', 'nacional'),
    (p_org_id, '2027-03-26', 'Sexta-feira Santa', 'nacional'),
    (p_org_id, '2027-04-21', 'Tiradentes', 'nacional'),
    (p_org_id, '2027-05-01', 'Dia do Trabalhador', 'nacional'),
    (p_org_id, '2027-09-07', 'Independência do Brasil', 'nacional'),
    (p_org_id, '2027-10-12', 'Nossa Senhora Aparecida', 'nacional'),
    (p_org_id, '2027-11-02', 'Finados', 'nacional'),
    (p_org_id, '2027-11-15', 'Proclamação da República', 'nacional'),
    (p_org_id, '2027-11-20', 'Dia da Consciência Negra', 'nacional'),
    (p_org_id, '2027-12-25', 'Natal', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  -- Legislacoes base COMAER
  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary) values
    (p_org_id, 'ICA 179-1', 'Atividades de Controle Interno no Comando da Aeronáutica', 'ICA', 'CENCIAR / SEFA', 'vigente', 'Normatiza os controles, anexos mensais, cargos regimentais, agentes da administração e prazos da ACI.'),
    (p_org_id, 'MCA 172-3', 'Manual de Administração Financeira, Contabilidade e Auditoria (Módulo 13)', 'MCA', 'SEFA / DIREF', 'vigente', 'Estabelece demonstrativos mensais de prestação de contas (Anexos 13A a 13O, 7C e DGC).'),
    (p_org_id, 'MCA 172-4', 'Manual Eletrônico de Administração da Aeronáutica — RADA-e (Módulo 15)', 'MCA', 'SEFA', 'vigente', 'Disciplina procedimentos patrimoniais e demonstrativos consolidados de material de consumo.'),
    (p_org_id, 'ICA 79-1', 'Inspeção Interna e Conformidade Administrativa', 'ICA', 'CENCIAR', 'vigente', 'Regula a Visita de Inspeção Interna, comissões, relatório e publicação da solução do Dirigente Máximo.'),
    (p_org_id, 'Lei 12.813/2013', 'Lei de Conflito de Interesses no Exercício de Cargo ou Emprego do Poder Executivo Federal', 'Lei', 'Presidência da República', 'vigente', 'Dispõe sobre conflito de interesses, impedimentos de fiscalização e atividades privadas.')
  on conflict (organization_id, code) do nothing;

  select id into v_leg_179 from public.legislations where organization_id = p_org_id and code = 'ICA 179-1';
  select id into v_leg_172_3 from public.legislations where organization_id = p_org_id and code = 'MCA 172-3';
  select id into v_leg_172_4 from public.legislations where organization_id = p_org_id and code = 'MCA 172-4';
  select id into v_leg_79_1 from public.legislations where organization_id = p_org_id and code = 'ICA 79-1';
  select id into v_leg_12813 from public.legislations where organization_id = p_org_id and code = 'Lei 12.813/2013';

  insert into public.subjects (organization_id, name, category, summary, tags) values
    (p_org_id, 'Alterações Patrimoniais de Bens Móveis Permanentes', 'Patrimônio', 'Registro e acompanhamento de movimentações patrimoniais de BMP.', array['BMP', 'patrimonio', 'prazo']),
    (p_org_id, 'Prestação de Contas Mensal (PCM)', 'Contas e Finanças', 'Recebimento, conferência e envio dos demonstrativos mensais da UG.', array['PCM', 'SILOMS', 'anexos']),
    (p_org_id, 'Comissões de Inventário Analítico', 'Inventários', 'Nomeação, cronograma, relatório e publicação de inventários anuais.', array['inventario', 'comissao', 'BI']),
    (p_org_id, 'Conflito de Interesses e Integridade', 'Integridade', 'Prevenção de conflitos de interesses na fiscalização de contratos e atividades privadas.', array['integridade', 'contratos', 'etica'])
  on conflict (organization_id, name) do nothing;

  select id into v_sub_bmp from public.subjects where organization_id = p_org_id and name = 'Alterações Patrimoniais de Bens Móveis Permanentes';
  select id into v_sub_pcm from public.subjects where organization_id = p_org_id and name = 'Prestação de Contas Mensal (PCM)';
  select id into v_sub_inv from public.subjects where organization_id = p_org_id and name = 'Comissões de Inventário Analítico';
  select id into v_sub_conflito from public.subjects where organization_id = p_org_id and name = 'Conflito de Interesses e Integridade';

  insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes) values
    (p_org_id, v_sub_bmp, v_leg_179, 'Item 5.7.2.4', '2 dias úteis', 'Acompanhar movimentações e variações patrimoniais junto à seção de registro.'),
    (p_org_id, v_sub_pcm, v_leg_172_3, 'Módulo 13', 'Até 2º / 3º dia útil', 'Conferir anexos 13A a 13O no SILOMS e enviar demonstrativos dentro do prazo.'),
    (p_org_id, v_sub_pcm, v_leg_172_4, 'Módulo 15 (item 15.1.3.1 "b")', '3º dia útil', 'Anexo N substitui o antigo Anexo EE para material de consumo por conta corrente.'),
    (p_org_id, v_sub_inv, v_leg_179, 'Item 5.3, Letra b', 'Anual', 'Coordenar nomeação das comissões, portaria em BI e publicação do resultado.'),
    (p_org_id, v_sub_conflito, v_leg_12813, 'Arts. 5º e 6º', 'Contínuo / Pré-designação', 'Exigir declaração de isenção de conflito de interesses de fiscais de contrato.')
  on conflict do nothing;

  -- Links padrao do Mundo Eletronico
  insert into public.quick_links (organization_id, category, name, url, description, sort_order) values
    (p_org_id, 'Sistemas Corporativos', 'SILOMS (Aquisição e Contratos)', 'https://www.siloms.intraer/', 'Documentos na unidade, para assinatura e prestação de contas.', 1),
    (p_org_id, 'Sistemas Corporativos', 'SIGADAER', 'https://www.sigadaer.intraer/', 'Ofícios, processos e conferência de portarias.', 2),
    (p_org_id, 'Finanças e Contabilidade', 'Tesouro Gerencial', 'https://www.tesourogerencial.tesouro.gov.br/', 'Execução orçamentária, restos a pagar e relatório DGC.', 3),
    (p_org_id, 'Finanças e Contabilidade', 'SIAFI Web / HOD', 'https://siafi.tesouro.gov.br/', 'Mensagens SIAFI, REGCONFOP (dia 5) e Rol de Agentes.', 4),
    (p_org_id, 'Gestão e Pessoal', 'GPAER', 'https://www.gpaer.intraer/', 'Lançamento mensal de percentuais de Riscos e Calendário Adm.', 5),
    (p_org_id, 'Gestão e Pessoal', 'SCDP', 'https://www2.scdp.gov.br/', 'Conferência de Propostas de Concessão de Diárias e Passagens.', 6);

  -- Anexos padrao de Prestacao de Contas Mensal (ICA 179-1 / MCA 172-3)
  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla) values
    (p_org_id, 1, 'OM', null, null, 'ANEXO 13A - Demonstrativo de Conciliação de Bens Móveis Permanentes (BMP)', 'MCA 172-3', 'CFO-R'),
    (p_org_id, 2, 'OM', null, null, 'ANEXO 13C - Demonstrativo de Conciliação de Bens de Estoque (Consumo)', 'MCA 172-3', 'CFO-X'),
    (p_org_id, 3, 'OM', null, null, 'ANEXO 13D - Demonstrativo Sintético da Execução de Restos a Pagar não Processados', 'MCA 172-3', 'CFO-X'),
    (p_org_id, 4, 'OM', null, null, 'ANEXO 13E - Demonstrativo Sintético da Execução de Restos a Pagar Processados', 'MCA 172-3', 'CFO-X'),
    (p_org_id, 5, 'OM', null, null, 'ANEXO 13F - Demonstrativo Sintético da Execução Orçamentária', 'MCA 172-3', 'CFO-C'),
    (p_org_id, 6, 'GAP', '3º dia útil', 3, 'ANEXO 13K / Anexo N - Demonstrativo Consolidado de Material de Consumo', 'MCA 172-3', 'CFO-X'),
    (p_org_id, 7, 'OM', null, null, 'ANEXO 13N - Demonstrativo Sintético da Movimentação dos Bens Móveis Permanentes', 'MCA 172-3', 'CFO-R'),
    (p_org_id, 8, 'GAP', '3º dia útil', 3, 'Anexo 13O - Controle de Processos de Suprimento de Fundos', 'MCA 172-3', 'CFO-F'),
    (p_org_id, 9, 'GAP', '3º dia útil', 3, 'Anexo 7C - Obras em Andamento', 'MCA 172-3', 'EAD-I'),
    (p_org_id, 10, 'OM', null, null, 'Anexo A – Cargos Regimentais', 'ICA 179-1', 'CFO-R'),
    (p_org_id, 11, 'GAP', '3º dia útil', 3, 'Anexo B – Agentes da Administração', 'ICA 179-1', 'CFO-R'),
    (p_org_id, 12, 'OM', null, null, 'Anexo C – Delegações de Competência', 'ICA 179-1', 'EAD-RH'),
    (p_org_id, 13, 'OM', null, null, 'Anexo D – Comissões em Atividade', 'ICA 179-1', 'EAD-RH'),
    (p_org_id, 14, 'GAP', '2º dia útil', 2, 'Anexo E – Encargos Individuais', 'ICA 179-1', 'EAD-RH'),
    (p_org_id, 15, 'OM', null, null, 'Anexo G - Controle sobre os Processos Administrativos de Gestão', 'ICA 179-1', 'CFO-C'),
    (p_org_id, 16, 'OM', null, null, 'Anexo H – Créditos Disponíveis', 'ICA 179-1', 'CFO-C'),
    (p_org_id, 17, 'OM', null, null, 'Anexo I – Aquisições e Contratações', 'ICA 179-1', 'CFO-C'),
    (p_org_id, 18, 'GAP', '2º dia útil', 2, 'Anexo J – Contratos Administrativos', 'ICA 179-1', 'CFO-F'),
    (p_org_id, 19, 'OM', null, null, 'Anexo L - Instrumentos de Parceria / Convênios', 'ICA 179-1', 'ACI'),
    (p_org_id, 20, 'DIREF', '10º dia', 10, 'DGC - Demonstrativo Geral de Custos', 'MCA 172-3', 'ACI');

  -- Rotinas e obrigacoes padrao de ACI
  insert into public.task_templates (organization_id, title, description, kind, system_name, recurrence_type, day_value, sector_sigla, destination, priority, legislation_id, procedure_code) values
    (p_org_id, 'MAC — Documentos na unidade', 'Conferir e avançar subprocessos no SILOMS.', 'rotina_checklist', 'MAC', 'daily', null, 'ACI', 'OM', 'alta', v_leg_179, 'P-ACI-01'),
    (p_org_id, 'MAC — Documentos para assinatura', 'Conferir e assinar documentos pendentes no SILOMS.', 'rotina_checklist', 'MAC', 'daily', null, 'ACI', 'OM', 'alta', v_leg_179, 'P-ACI-01'),
    (p_org_id, 'SIGADAER — Verificar caixa de entrada e rascunhos', 'Acompanhar processos e conferir portarias.', 'rotina_checklist', 'SIGADAER', 'daily', null, 'ACI', 'OM', 'alta', v_leg_179, 'P-ACI-01'),
    (p_org_id, 'SIAFI — Conformidade (REGCONFOP)', 'Registrar conformidade mensal até o dia 5.', 'obrigacao_recorrente', 'SIAFI', 'monthly_fixed_day', 5, 'ACI', 'SIAFI', 'critica', v_leg_172_3, 'P-ACI-01'),
    (p_org_id, 'Enviar Anexo J e Anexo E ao GAP / ODS', 'Remeter anexos de contratos e encargos até o 2º dia útil.', 'obrigacao_recorrente', 'ZIMBRA', 'monthly_business_day', 2, 'CFO-F / EAD-RH', 'GAP', 'critica', v_leg_179, 'P-ACI-02'),
    (p_org_id, 'Extrair, assinar e enviar DGC (AEC-SEFA)', 'Enviar relatório DGC entre os dias 8 e 15.', 'obrigacao_recorrente', 'AEC-SEFA', 'monthly_fixed_day', 8, 'ACI', 'DIREF', 'critica', v_leg_172_3, 'P-ACI-03'),
    (p_org_id, 'Abrir subprocessos de Prestação de Contas no SILOMS', 'Abrir até o antepenúltimo dia útil do mês.', 'obrigacao_recorrente', 'SILOMS', 'monthly_last_business_day', 3, 'ACI', 'OM', 'critica', v_leg_172_3, 'P-ACI-04');

  -- POPs base
  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, legislation_refs) values
    (p_org_id, 'P-ACI-01', 'ACESSO AOS SISTEMAS', 'Sistemas e Rotinas', 'Diário / Semanal / Mensal', 'Rotina diária de conferência em SILOMS, SIGADAER, TG, SIAFI, SCDP, GPAER e Portal da OM.', '[{"order":1,"text":"Conferir Documentos na Unidade e para Assinatura no SILOMS."},{"order":2,"text":"Verificar caixa de entrada no SIGADAER e mensagens no SIAFI WEB."},{"order":3,"text":"Registrar conformidade REGCONFOP no SIAFI até o dia 5."}]'::jsonb, array['ICA 179-1','MCA 172-3']),
    (p_org_id, 'P-ACI-04', 'PRESTAÇÃO DE CONTAS MENSAL', 'Prestação de Contas', 'Mensal (D-7 a D+7)', 'Rito de convocação, recebimento dos anexos até 2º dia útil, reunião de PCM, ata e autuação.', '[{"order":1,"text":"Abrir subprocessos no SILOMS até o antepenúltimo dia útil."},{"order":2,"text":"Emitir convocação D-7 du (motivo 7496)."},{"order":3,"text":"Publicar Ata D+2 du (motivo 8050) e consolidar processo D+7 du."}]'::jsonb, array['ICA 179-1','MCA 172-3']),
    (p_org_id, 'P-ACI-14', 'NOMEAÇÃO DE COMISSÕES PARA INVENTÁRIOS ANALÍTICOS', 'Inventários', 'Anual', 'Coordenação anual de inventários de BMP, Almoxarifado, Material Aeronáutico e Material Bélico.', '[{"order":1,"text":"Definir cronograma e solicitar portarias em BI."},{"order":2,"text":"Acompanhar relatório, inconsistências, publicação de resultado e arquivamento no SILOMS."}]'::jsonb, array['ICA 179-1']);
end;
$$;

revoke all on function private.seed_fab_starter_pack(bigint) from public, anon, authenticated, service_role;

create or replace function public.complete_onboarding(
  p_mode text,
  p_posto_graduacao text,
  p_nome_guerra text,
  p_nome_completo text default null,
  p_invite_code text default null,
  p_org_sigla text default null,
  p_org_nome text default null,
  p_org_ods text default 'DCTA',
  p_org_cidade text default 'São José dos Campos',
  p_org_uf text default 'SP',
  p_load_starter_pack boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text;
  v_org_id bigint;
  v_role text := 'auxiliar';
  v_has_admin boolean;
  v_sigla text;
  v_code text;
begin
  if v_uid is null then
    raise exception 'Usuário não autenticado.';
  end if;

  if exists (select 1 from public.profiles where id = v_uid) then
    select organization_id, role into v_org_id, v_role from public.profiles where id = v_uid;
    return jsonb_build_object('organization_id', v_org_id, 'role', v_role, 'already_onboarded', true);
  end if;

  select email into v_email from auth.users where id = v_uid;
  if v_email is null then
    v_email := '';
  end if;

  if p_mode = 'join' then
    v_code := upper(trim(coalesce(p_invite_code, '')));
    select id into v_org_id
    from public.organizations
    where invite_code = v_code
    limit 1;

    if v_org_id is null then
      raise exception 'Código de convite da OM não encontrado. Verifique com o ACI responsável.';
    end if;

    -- Se a OM ainda nao possui nenhum aci_admin (ex: primeiro acesso na OM IPEV), promove o primeiro usuario
    select exists (
      select 1 from public.profiles where organization_id = v_org_id and role = 'aci_admin'
    ) into v_has_admin;

    if not v_has_admin then
      v_role := 'aci_admin';
    else
      v_role := 'auxiliar';
    end if;

  elsif p_mode = 'create' then
    v_sigla := upper(regexp_replace(trim(coalesce(p_org_sigla, '')), '[^A-Za-z0-9_-]', '', 'g'));
    if char_length(v_sigla) < 2 then
      raise exception 'Informe uma sigla válida para a OM (mínimo 2 caracteres).';
    end if;
    if char_length(trim(coalesce(p_org_nome, ''))) < 3 then
      raise exception 'Informe o nome completo da OM.';
    end if;
    if exists (select 1 from public.organizations where sigla = v_sigla) then
      raise exception 'Já existe uma OM cadastrada com a sigla %. Solicite o código de convite.', v_sigla;
    end if;

    v_code := v_sigla || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

    insert into public.organizations (sigla, nome, ods, cidade, uf, invite_code)
    values (
      v_sigla,
      trim(p_org_nome),
      coalesce(nullif(trim(p_org_ods), ''), 'COMAER'),
      coalesce(nullif(trim(p_org_cidade), ''), 'Não informada'),
      upper(coalesce(nullif(trim(p_org_uf), ''), 'SP')),
      v_code
    )
    returning id into v_org_id;

    v_role := 'aci_admin';

    if coalesce(p_load_starter_pack, true) then
      perform private.seed_fab_starter_pack(v_org_id);
    end if;
  else
    raise exception 'Modo de onboarding inválido: %.', p_mode;
  end if;

  insert into public.profiles (id, organization_id, posto_graduacao, nome_guerra, nome_completo, email, role)
  values (
    v_uid,
    v_org_id,
    coalesce(nullif(trim(p_posto_graduacao), ''), 'Cap'),
    upper(coalesce(nullif(trim(p_nome_guerra), ''), 'USUÁRIO')),
    nullif(trim(coalesce(p_nome_completo, '')), ''),
    v_email,
    v_role
  );

  return jsonb_build_object(
    'organization_id', v_org_id,
    'role', v_role,
    'already_onboarded', false
  );
end;
$$;

revoke all on function public.complete_onboarding(text, text, text, text, text, text, text, text, text, text, boolean) from public, anon;
grant execute on function public.complete_onboarding(text, text, text, text, text, text, text, text, text, text, boolean) to authenticated;

create or replace function public.regenerate_org_invite_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org_id bigint := private.current_user_org_id();
  v_sigla text;
  v_new_code text;
begin
  if v_org_id is null or not private.is_org_admin() then
    raise exception 'Apenas o administrador da ACI pode regenerar o código de convite da OM.';
  end if;

  select sigla into v_sigla from public.organizations where id = v_org_id;
  v_new_code := v_sigla || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  update public.organizations
  set invite_code = v_new_code
  where id = v_org_id;

  return v_new_code;
end;
$$;

revoke all on function public.regenerate_org_invite_code() from public, anon;
grant execute on function public.regenerate_org_invite_code() to authenticated;

-- ============================================================================
-- 13. Busca Bidirecional na Base Normativa (Assunto <-> Legislação)
-- ============================================================================

create or replace function public.search_normative_base(
  p_query text default '',
  p_mode text default 'all'
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_q text := trim(coalesce(p_query, ''));
  v_q_norm text := public.immutable_unaccent(lower(trim(coalesce(p_query, ''))));
  v_tsq tsquery;
  v_subjects jsonb := '[]'::jsonb;
  v_legislations jsonb := '[]'::jsonb;
begin
  if v_q <> '' then
    v_tsq := websearch_to_tsquery('portuguese', public.immutable_unaccent(v_q));
  end if;

  if p_mode in ('all', 'subject') then
    select coalesce(jsonb_agg(row_obj order by rank_score desc, s_name asc), '[]'::jsonb)
    into v_subjects
    from (
      select
        s.name as s_name,
        case
          when v_q = '' then 1.0
          else
            coalesce(ts_rank(s.search_vector, v_tsq), 0) * 2.0
            + case when public.immutable_unaccent(lower(s.name)) like '%' || v_q_norm || '%' then 1.5 else 0 end
            + case when exists (
                select 1 from public.subject_legislations sl2
                join public.legislations l2 on l2.id = sl2.legislation_id
                where sl2.subject_id = s.id
                  and (
                    public.immutable_unaccent(lower(l2.code || ' ' || l2.title)) like '%' || v_q_norm || '%'
                    or public.immutable_unaccent(lower(coalesce(sl2.article_reference, ''))) like '%' || v_q_norm || '%'
                  )
              ) then 0.8 else 0 end
        end as rank_score,
        jsonb_build_object(
          'id', s.id,
          'name', s.name,
          'category', s.category,
          'summary', s.summary,
          'tags', s.tags,
          'legislations', coalesce((
            select jsonb_agg(
              jsonb_build_object(
                'link_id', sl.id,
                'legislation_id', l.id,
                'code', l.code,
                'title', l.title,
                'norm_type', l.norm_type,
                'status', l.status,
                'article_reference', sl.article_reference,
                'deadline_rule', sl.deadline_rule,
                'practical_notes', sl.practical_notes
              ) order by l.code
            )
            from public.subject_legislations sl
            join public.legislations l on l.id = sl.legislation_id
            where sl.subject_id = s.id
          ), '[]'::jsonb)
        ) as row_obj
      from public.subjects s
      where v_q = ''
        or (v_tsq is not null and s.search_vector @@ v_tsq)
        or public.immutable_unaccent(lower(s.name || ' ' || s.category || ' ' || coalesce(s.summary, ''))) like '%' || v_q_norm || '%'
        or exists (
          select 1 from unnest(s.tags) t
          where public.immutable_unaccent(lower(t)) like '%' || v_q_norm || '%'
        )
        or exists (
          select 1 from public.subject_legislations sl
          join public.legislations l on l.id = sl.legislation_id
          where sl.subject_id = s.id
            and (
              public.immutable_unaccent(lower(l.code || ' ' || l.title || ' ' || coalesce(sl.article_reference, '') || ' ' || coalesce(sl.deadline_rule, ''))) like '%' || v_q_norm || '%'
            )
        )
    ) sub;
  end if;

  if p_mode in ('all', 'legislation') then
    select coalesce(jsonb_agg(row_obj order by rank_score desc, l_code asc), '[]'::jsonb)
    into v_legislations
    from (
      select
        l.code as l_code,
        case
          when v_q = '' then 1.0
          else
            coalesce(ts_rank(l.search_vector, v_tsq), 0) * 2.0
            + case when public.immutable_unaccent(lower(l.code)) like '%' || v_q_norm || '%' then 2.0 else 0 end
            + case when public.immutable_unaccent(lower(l.title)) like '%' || v_q_norm || '%' then 1.0 else 0 end
        end as rank_score,
        jsonb_build_object(
          'id', l.id,
          'code', l.code,
          'title', l.title,
          'norm_type', l.norm_type,
          'issuing_body', l.issuing_body,
          'status', l.status,
          'summary', l.summary,
          'url', l.url,
          'published_at', l.published_at,
          'subjects', coalesce((
            select jsonb_agg(
              jsonb_build_object(
                'link_id', sl.id,
                'subject_id', s.id,
                'name', s.name,
                'category', s.category,
                'article_reference', sl.article_reference,
                'deadline_rule', sl.deadline_rule,
                'practical_notes', sl.practical_notes
              ) order by s.name
            )
            from public.subject_legislations sl
            join public.subjects s on s.id = sl.subject_id
            where sl.legislation_id = l.id
          ), '[]'::jsonb)
        ) as row_obj
      from public.legislations l
      where v_q = ''
        or (v_tsq is not null and l.search_vector @@ v_tsq)
        or public.immutable_unaccent(lower(l.code || ' ' || l.title || ' ' || l.issuing_body || ' ' || coalesce(l.summary, ''))) like '%' || v_q_norm || '%'
        or exists (
          select 1 from public.subject_legislations sl
          join public.subjects s on s.id = sl.subject_id
          where sl.legislation_id = l.id
            and public.immutable_unaccent(lower(s.name || ' ' || coalesce(sl.article_reference, ''))) like '%' || v_q_norm || '%'
        )
    ) leg;
  end if;

  return jsonb_build_object(
    'subjects', v_subjects,
    'legislations', v_legislations
  );
end;
$$;

revoke all on function public.search_normative_base(text, text) from public, anon;
grant execute on function public.search_normative_base(text, text) to authenticated;
