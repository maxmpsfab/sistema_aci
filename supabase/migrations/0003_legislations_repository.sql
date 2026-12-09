-- ============================================================================
-- SACI — Repositório de Legislações (referências aos arquivos locais)
-- Guarda apenas metadados e o caminho relativo de cada arquivo da pasta
-- "Legislações" da ACI. O conteúdo dos documentos NÃO é armazenado no banco.
-- Idempotente.
-- ============================================================================

-- 1. Novas colunas de referência
alter table public.legislations add column if not exists category text;
alter table public.legislations add column if not exists file_path text;

create index if not exists legislations_category_idx on public.legislations (organization_id, category);

-- 2. Tipos de documento ampliados (pareceres, notas, manuais, NSCA etc.)
alter table public.legislations drop constraint if exists legislations_norm_type_check;
alter table public.legislations add constraint legislations_norm_type_check check (norm_type in (
  'ICA', 'MCA', 'NSCA', 'DCA', 'RADA', 'Lei', 'Decreto', 'Medida Provisória', 'Portaria',
  'Instrução Normativa', 'Resolução', 'Ofício', 'MD', 'FAX', 'Parecer', 'Nota', 'Despacho',
  'Acórdão', 'Manual', 'Orientação', 'BCA', 'Modelo', 'Outro'
));

-- 3. Busca bidirecional passa a devolver e pesquisar categoria e arquivo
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
          'category', l.category,
          'file_path', l.file_path,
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
        or public.immutable_unaccent(lower(l.code || ' ' || l.title || ' ' || l.issuing_body || ' ' || coalesce(l.summary, '') || ' ' || coalesce(l.category, '') || ' ' || coalesce(l.file_path, ''))) like '%' || v_q_norm || '%'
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

-- 4. Carga inicial do repositório do IPEV (178 documentos)
do $$
declare
  v_org_id bigint;
begin
  select id into v_org_id from public.organizations where sigla = 'IPEV';
  if v_org_id is null then
    raise notice 'Organização IPEV não encontrada; carga do repositório ignorada.';
    return;
  end if;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary, published_at, category, file_path)
  select v_org_id, v.code, v.title, v.norm_type, v.issuing_body, v.status, v.summary, v.published_at, v.category, v.file_path
  from (values
    ('ICA 179-1', 'Procedimentos de Controle da Gestão', 'ICA', 'CENCIAR / SEFA', 'vigente', 'Norma base da ACI: controles, anexos mensais, cargos regimentais e prazos de controle interno.', '2020-01-01'::date, 'ACI', 'ACI\ICA 179-1.pdf'),
    ('Módulo 14 - Controle Interno', 'Manual de Procedimentos das Unidades de Apoio e Apoiadas — Módulo 14 (Controle Interno)', 'Manual', 'SEFA / CAA', 'vigente', 'Atribuições do setor de controle interno nas unidades de apoio e apoiadas.', '2020-04-30'::date, 'ACI', 'ACI\Modulo_14.pdf'),
    ('Nota 00002/2025/CNCIC/CGU/AGU', 'Minuta de chamamento público para Acordo de Cooperação', 'Nota', 'AGU / CNCIC', 'vigente', 'Minuta padrão de chamamento público para acordo de cooperação (Portaria SEGES/MGI 3.506/2025).', '2025-01-01'::date, 'Acordos de Cooperação', 'Acordos de Cooperação\Minuta para chamamento Público Acordo de Cooperação.PDF'),
    ('Nota 00008/2025/CNCIC/CGU/AGU', 'Lista de verificação para celebração de Acordo de Cooperação', 'Nota', 'AGU / CNCIC', 'vigente', 'Check list da CNCIC para acordo de cooperação, com ou sem compartilhamento patrimonial.', '2025-01-01'::date, 'Acordos de Cooperação', 'Acordos de Cooperação\Lista de verificação (check list) para celebração de Acordo de Cooperação.PDF'),
    ('Acórdão TCU 947/2025-Plenário', 'Acórdão 947/2025 — Plenário (Representação: fraude em licitação)', 'Acórdão', 'TCU', 'vigente', 'Pedido de reexame em representação (TC 028.421/2016-7) sobre fraude em licitações.', '2025-01-01'::date, 'Acórdãos TCU', 'Acordão -TCU\Acórdão 947 de 2025 Plenário - Representação Fraude.pdf'),
    ('BCA 127/2026', 'Boletim do Comando da Aeronáutica nº 127, de 21 jul. 2026', 'BCA', 'GABAER', 'vigente', 'Publicação referente a ajuda de custo (delegação de competência e atos correlatos).', '2026-07-21'::date, 'Ajuda de Custo', 'Ajuda de Custo\BCA n 127 de 21 de julho de 2026.PDF'),
    ('Decreto 11.645/2023', 'Nova tabela de diárias de militares', 'Decreto', 'Presidência da República', 'vigente', 'Altera o Decreto 4.307/2002 para dispor sobre os valores de diárias de militares em deslocamentos no País.', '2023-08-16'::date, 'Ajuda de Custo', 'Ajuda de Custo\Decreto 11645 de 16 de agosto de 2023 - Nova Tabela Diárias Militares.pdf'),
    ('IC 003/DCTA/2024', 'Instrução de Comando — concessão de ajuda de custo no DCTA', 'Outro', 'DCTA', 'vigente', 'Padroniza procedimentos para concessão de ajuda de custo no âmbito do DCTA (Portaria GABAER 518/GC4).', '2024-12-02'::date, 'Ajuda de Custo', 'Ajuda de Custo\2025 IC Comissionamento DCTA.pdf'),
    ('Lei 13.954/2019', 'Reestruturação da carreira militar (Lei 13.954/2019)', 'Lei', 'Presidência da República', 'vigente', 'Altera o Estatuto dos Militares e a MP 2.215-10; inclui a Tabela de Ajuda de Custo (Anexo V).', '2019-12-16'::date, 'Ajuda de Custo', 'Ajuda de Custo\L13954.pdf'),
    ('Portaria GABAER 1689/GC4', 'Altera a Portaria 518/GC4 (ajuda de custo ou diária)', 'Portaria', 'GABAER', 'vigente', 'Altera a Portaria 518/GC4/2023 sobre ajuda de custo ou diária sem desligamento da OM de origem.', '2026-07-07'::date, 'Ajuda de Custo', 'Ajuda de Custo\Portaria GABAERGC4 n 1689 de 7 de julho de 2026-2.PDF'),
    ('Portaria GABAER 518/GC4', 'Ajuda de custo ou diária sem desligamento da OM de origem', 'Portaria', 'GABAER', 'alterada', 'Define condições para pagamento de ajuda de custo ou diária em movimentação/afastamento sem desligamento da OM.', '2023-06-06'::date, 'Ajuda de Custo', 'Ajuda de Custo\Portaria 518-GC4.pdf'),
    ('Nota Técnica 00301/2026/COMAT/SGA/AGU', 'Ajuda de custo — servidores civis', 'Nota', 'AGU / SGA', 'vigente', 'Orientação acerca da concessão de ajuda de custo a servidores.', '2026-07-10'::date, 'Ajuda de Custo / Servidor', 'Ajuda de Custo\Servidor\NOTA TÉCNICA N 00301 2026 COMAT SGA AGU.pdf'),
    ('ON Ajuda de Custo - Servidor', 'Orientação normativa — ajuda de custo de servidores', 'Orientação', 'AGU', 'vigente', 'Orientação normativa sobre ajuda de custo aplicável a servidores civis.', null::date, 'Ajuda de Custo / Servidor', 'Ajuda de Custo\Servidor\orientação normativa - Servidor.pdf'),
    ('Ofício-Circular 0005/2026/GABSGA/SGA/AGU', 'Ajuda de custo de servidores — divulgação de orientação', 'Ofício', 'AGU / SGA', 'vigente', 'Ofício-circular da SGA/AGU que divulga a orientação sobre ajuda de custo de servidores.', '2026-06-18'::date, 'Ajuda de Custo / Servidor', 'Ajuda de Custo\Servidor\OFÍCIO-CIRCULAR N 0005 2026 GABSGA SGA AGU.pdf'),
    ('Apresentação Novo Plano de Contas (dez/2025)', 'Apresentação do novo plano de contas', 'Outro', 'SEFA / DIREF', 'vigente', 'Apresentação do novo plano de contas (04 dez. 2025).', '2025-12-04'::date, 'Apropriação de Custos', 'Apropriação de Custos\APRESENTACAO_DO_NOVO_PLANO_DE_CONTAS-04dez25.pdf'),
    ('Módulo 19 - Apropriação de Custos', 'Manual Eletrônico de Execução Orçamentária, Financeira e Patrimonial — Módulo 19 (Apropriação de Custos)', 'Manual', 'SEFA / DIREF', 'vigente', 'Modelo de gerenciamento de custos, objetos e centros de custos e apropriação no SIAFI.', '2026-01-01'::date, 'Apropriação de Custos', 'Apropriação de Custos\modulo_19-1.pdf'),
    ('MCA 176-1', 'Manual do Sistema de Comércio Exterior do COMAER', 'MCA', 'COMGAP / CELOG', 'vigente', 'Manual do Sistema de Comércio Exterior do Comando da Aeronáutica (edição 2024).', '2024-01-01'::date, 'Aquisição Exterior', 'Aquisição Exterior\MCA 176-12024 Manual do Sistema de Comercio Exterior do Comando da Aeronautica.PDF'),
    ('Ofício 47/DLC/663', 'Auditoria do CENCIAR — demanda planejada x executada (CABW)', 'Ofício', 'CABW', 'vigente', 'Recomendações da auditoria de gestão do CENCIAR na CABW.', '2025-04-08'::date, 'Aquisição Exterior', 'Aquisição Exterior\Ofício nº 47_DLC_663, de 08 abr.pdf'),
    ('Ofício 50/SDTC/843', 'Auditoria do CENCIAR na CABW — demanda planejada x executada', 'Ofício', 'CELOG', 'vigente', 'Orientação do CELOG sobre demanda planejada x executada em aquisições no exterior.', '2025-04-17'::date, 'Aquisição Exterior', 'Aquisição Exterior\Auditoria do CENCIAR na CABW - Orientação Demanda Planejada x Demanda Executada.pdf'),
    ('Minuta Relatório Análise Preliminar - Ativo Imobilizado', 'Minuta de relatório de análise preliminar — auditoria financeira de bens móveis e imóveis', 'Modelo', 'EMAER / CENCIAR', 'vigente', 'Minuta (DOCX) do relatório preliminar da auditoria financeira do ativo imobilizado.', '2026-04-08'::date, 'Auditoria Financeira do Ativo Imobilizado', 'Auditoria Financeira sob o Ciclo Contábil do Ativo Imobilizado\Minuta de Relatorio de Analise Preliminar - Auditoria Financeira Bens Moveis e Bens Imoveis.DOCX'),
    ('Ofício 18/EGI2/4674', 'Auditoria financeira sob o ciclo contábil do ativo imobilizado', 'Ofício', 'EMAER', 'vigente', 'Ofício do EMAER sobre a auditoria financeira do ativo imobilizado.', '2026-04-08'::date, 'Auditoria Financeira do Ativo Imobilizado', 'Auditoria Financeira sob o Ciclo Contábil do Ativo Imobilizado\Oficio n 18EGI24674 de 08 abr. 2026 do EMAER.PDF'),
    ('e-Aud - Guia de Acesso', 'e-Aud — Guia de acesso ao sistema', 'Manual', 'CGU', 'vigente', 'Guia da CGU para criação de login e acesso ao e-Aud.', '2021-02-01'::date, 'Auditoria Financeira do Ativo Imobilizado', 'Auditoria Financeira sob o Ciclo Contábil do Ativo Imobilizado\Guia de Acesso ao Sistema.PDF'),
    ('e-Aud - Guia de Monitoramento', 'e-Aud — Guia de monitoramento de recomendações', 'Manual', 'CGU', 'vigente', 'Guia da CGU para monitoramento de recomendações no e-Aud.', '2021-02-01'::date, 'Auditoria Financeira do Ativo Imobilizado', 'Auditoria Financeira sob o Ciclo Contábil do Ativo Imobilizado\Guia de Monitoramento de Recomendacoes.PDF'),
    ('DIEx 2608/APG', 'DIEx nº 2608/APG — auxílio-fardamento (pagamento cumulativo)', 'Outro', 'Exército (APG)', 'vigente', 'Documento do Exército sobre pagamento cumulativo de auxílio-fardamento.', null::date, 'Aux Fardamento / Pagamento Cumulativo', 'Aux Fardamento\Pagamento Cumulativo\DIEx n 2608APG 8APG Sub Ch APG Ch.PDF'),
    ('DIEx 3855-S1.1/D1/CPEx', 'DIEx nº 3855 — auxílio-fardamento (pagamento cumulativo)', 'Outro', 'Exército (CPEx)', 'vigente', 'Documento do Exército sobre pagamento cumulativo de auxílio-fardamento.', null::date, 'Aux Fardamento / Pagamento Cumulativo', 'Aux Fardamento\Pagamento Cumulativo\DIEx n 3855-S1.1 D1 CPEx.PDF'),
    ('Modelo Requerimento Aux Fardamento (cumulativo)', 'Modelo de requerimento — auxílio-fardamento cumulativo', 'Modelo', 'SEFA', 'vigente', 'Modelo editável de requerimento.', null::date, 'Aux Fardamento / Pagamento Cumulativo', 'Aux Fardamento\Pagamento Cumulativo\Modelo de Requerimento.docx'),
    ('Ofício 258/AJUR/2575', 'Auxílio-fardamento — pagamento cumulativo', 'Ofício', 'SEFA', 'vigente', 'Orientação da SEFA sobre pagamento cumulativo do auxílio-fardamento.', '2026-06-19'::date, 'Aux Fardamento / Pagamento Cumulativo', 'Aux Fardamento\Pagamento Cumulativo\Oficio n 258AJUR2575 de 19 jun. 2026 doa SEFA.PDF'),
    ('Parecer 00250/2026/CONJUR-EB/CGU/AGU', 'Parecer sobre pagamento cumulativo de auxílio-fardamento', 'Parecer', 'AGU / CONJUR-EB', 'vigente', 'Parecer da CONJUR-EB sobre pagamento cumulativo do auxílio-fardamento.', '2026-01-01'::date, 'Aux Fardamento / Pagamento Cumulativo', 'Aux Fardamento\Pagamento Cumulativo\Parecer n 002502026CONJUREBCGUAGU.PDF'),
    ('BCA 074/2026', 'Boletim do Comando da Aeronáutica nº 074, de 27 abr. 2026', 'BCA', 'GABAER', 'vigente', 'Publicação referente ao complemento do auxílio-fardamento.', '2026-04-27'::date, 'Aux Fardamento / Pagamento Integral', 'Aux Fardamento\Pagamento Integral\bca_74_27-04-2026.pdf'),
    ('Cartilha SDPP - Auxílio-Fardamento', 'Cartilha SDPP — auxílio-fardamento', 'Manual', 'SDPP', 'vigente', 'Cartilha da SDPP sobre o pagamento do auxílio-fardamento.', null::date, 'Aux Fardamento / Pagamento Integral', 'Aux Fardamento\Pagamento Integral\Cartilha SDPP.PDF'),
    ('Modelo Requerimento Aux Fardamento (integral)', 'Modelo de requerimento — diferença de auxílio-fardamento', 'Modelo', 'SEFA', 'vigente', 'Modelo de requerimento do complemento retroativo (Decreto 12.645/2025).', null::date, 'Aux Fardamento / Pagamento Integral', 'Aux Fardamento\Pagamento Integral\REQUERIMENTO.OCR.PDF'),
    ('Ofício 173/AJUR/1616', 'Complemento do auxílio-fardamento — orientações', 'Ofício', 'SEFA', 'vigente', 'Orientações da SEFA sobre o complemento do auxílio-fardamento.', '2026-04-30'::date, 'Aux Fardamento / Pagamento Integral', 'Aux Fardamento\Pagamento Integral\Oficio n 173AJUR1616 de 30 abr. 2026 da SEFA.PDF'),
    ('Orientações Aux Fardamento (SEFA)', 'Orientações e procedimentos — pagamento retroativo do complemento do auxílio-fardamento', 'Orientação', 'SEFA', 'vigente', 'Quem pode requerer, prazos e procedimento administrativo do complemento retroativo.', null::date, 'Aux Fardamento / Pagamento Integral', 'Aux Fardamento\Pagamento Integral\ORIENTACOES E PROCEDIMENTOS.PDF'),
    ('Parecer 00623/2025/COJAER/CGU/AGU', 'Parecer sobre o complemento do auxílio-fardamento', 'Parecer', 'AGU / COJAER', 'vigente', 'Parecer da COJAER (interessada SEFA) sobre o pagamento do auxílio-fardamento.', '2025-01-01'::date, 'Aux Fardamento / Pagamento Integral', 'Aux Fardamento\Pagamento Integral\PARECER N 00623_2025_COJAER_CGU_AGU.pdf'),
    ('Manual SISADM Cap. 9.1 - REUTILIZAR', 'Bens móveis permanentes para reuso — REUTILIZAR (Cap. 9.1 do Manual do SISADM)', 'Manual', 'DIRAD', 'vigente', 'Gestão do material permanente ocioso ou a recuperar no Projeto REUTILIZAR.', null::date, 'BMP', 'BMP\CAPTULO_91_BENS_MVEIS_PERMANENTES_PARA_REUSO__REUTILIZAR.pdf'),
    ('Ofício 120/SRG/6442', 'Procedimentos e prazos — Projeto REUTILIZAR', 'Ofício', 'GAP-SJ', 'vigente', 'Procedimentos e prazos do GAP-SJ para as diretrizes da DIRAD no Projeto REUTILIZAR.', '2026-07-10'::date, 'BMP', 'BMP\Procedimentos e prazos relacionados as diretrizes emitidas pela DIRAD - Projeto REUTILIZAR.pdf'),
    ('Ofício 39/AP1/9975', 'Projeto REUTILIZAR — alienação de bens inservíveis (GAP-LS, MN, RF, SP)', 'Ofício', 'DIRAD', 'vigente', 'Diretrizes da DIRAD para alienação de bens inservíveis.', '2026-06-16'::date, 'BMP', 'BMP\Oficio 39AP19975 de 16 jun. 2026 da DIRAD.PDF'),
    ('Ofício 41/AP1/10125', 'Projeto REUTILIZAR — alienação de bens inservíveis (inclui GAP-SJ)', 'Ofício', 'DIRAD', 'vigente', 'Diretrizes da DIRAD para alienação de bens inservíveis.', '2026-06-19'::date, 'BMP', 'BMP\Oficio n 41AP110125 de 19 jun. 2026 doa DIRAD.PDF'),
    ('Ofício 44/AP1/10236', 'Projeto REUTILIZAR — envio de BMP ao GAP-SP', 'Ofício', 'DIRAD', 'vigente', 'Fluxo de movimentação e alienação de BMP no Projeto REUTILIZAR.', '2026-06-22'::date, 'BMP', 'BMP\Oficio n 44AP110236 de 22 jun. 2026 doa DIRAD.PDF'),
    ('RADA-e Manual D', 'Manual Eletrônico de Administração de Bens Patrimoniais (Manual D do RADA-e)', 'Manual', 'SEFA / DIREF', 'vigente', 'Bens patrimoniais móveis, imóveis e intangíveis.', '2026-04-23'::date, 'BMP', 'BMP\Manual_D.pdf'),
    ('RADA-e Manual F', 'Manual Eletrônico de Cargos e Funções da Aeronáutica (Manual F do RADA-e)', 'Manual', 'SEFA', 'vigente', 'Agentes da administração, competências, atribuições dos cargos e delegação de competência.', '2024-07-22'::date, 'Cargos e Funções', 'Cargos e Funções\f - Manual_Eletrônico_de_Cargos_e_Funções22jul2024.pdf'),
    ('Convenção de Chicago', 'Convenção de Aviação Civil Internacional (Convenção de Chicago)', 'Outro', 'OACI', 'vigente', 'Texto da Convenção de Aviação Civil Internacional.', null::date, 'Cessão de Uso', 'Cessão de Uso\Convenção de Chicago Acordo de Cooperação Internacional.pdf'),
    ('Decreto-Lei 1.252/1972', 'Arrecadação de receitas (Decreto-Lei 1.252/1972)', 'Decreto', 'Presidência da República', 'vigente', 'Decreto-Lei sobre arrecadação de receitas.', '1972-12-22'::date, 'Cessão de Uso', 'Cessão de Uso\Decreto-Lei Nº 1.252 de 22 de Dezembro 1972 - Arrecadação de Receitas.pdf'),
    ('IAC 160-1003', 'Reciprocidade de tratamento na isenção de tarifas aeroportuárias', 'Outro', 'DAC / ANAC', 'vigente', 'Instrução de Aviação Civil sobre reciprocidade na isenção de tarifas (compilada até RA2017-0432).', '2005-01-01'::date, 'Cessão de Uso', 'Cessão de Uso\Acordo Internacional Reciprocidade IAC 160-1003 - Compilado até RA2017-0432.pdf'),
    ('LC 101/2000', 'Lei de Responsabilidade Fiscal', 'Lei', 'Presidência da República', 'vigente', 'Normas de finanças públicas voltadas para a responsabilidade na gestão fiscal.', '2000-05-04'::date, 'Cessão de Uso', 'Cessão de Uso\Lei Complementar 101 de 04 de maio de 2000.pdf'),
    ('Minuta NPA IPEV - Uso do Pátio', 'Minuta de NPA do IPEV — uso do pátio', 'Modelo', 'IPEV', 'vigente', 'Minuta (DOC) de NPA do IPEV.', null::date, 'Cessão de Uso', 'Cessão de Uso\NPA_IPEV 0XX USO DO PÁTIO.doc'),
    ('Modelo Cessão e Permissão de Uso (art. 81)', 'Cessão e permissão de uso — artigo 81', 'Modelo', 'IPEV', 'vigente', 'Material de trabalho (DOC).', null::date, 'Cessão de Uso', 'Cessão de Uso\Cessão e Permissão de Uso Artigo 81.doc'),
    ('Modelo Permissão de Uso de Bem Público', 'Permissão de uso de bem público', 'Modelo', 'IPEV', 'vigente', 'Material de trabalho (DOC).', null::date, 'Cessão de Uso', 'Cessão de Uso\Permissão de Uso de Bem Público.doc'),
    ('Modelo Permissão de Uso do Pátio', 'Permissão de uso do pátio', 'Modelo', 'IPEV', 'vigente', 'Material de trabalho (DOC).', null::date, 'Cessão de Uso', 'Cessão de Uso\Permissão de Uso Pátio.doc'),
    ('Módulo 3 - Contabilização de Receitas', 'Manual de Execução Orçamentária, Financeira e Patrimonial — Módulo 3 (GRU)', 'Manual', 'SEFA / DIREF', 'vigente', 'Recolhimento de valores por GRU e contabilização de receitas.', '2018-02-20'::date, 'Cessão de Uso', 'Cessão de Uso\ICA 172-3 Módulo 3 - GRU.pdf'),
    ('NPA 096-A', 'Estacionamento de aeronaves civis no pátio de manobra do DCTA', 'Outro', 'DCTA', 'vigente', 'Norma padrão de ação sobre uso do pátio do DCTA por aeronaves civis.', null::date, 'Cessão de Uso', 'Cessão de Uso\NPA 096-A Estacionamento de Aeronaves Civis no Pátio de Manobra do DCTA.pdf'),
    ('Portaria ANAC 1357/SRE/2014', 'Estados com reciprocidade na isenção de tarifas de pouso e permanência', 'Portaria', 'ANAC', 'vigente', 'Relação de Estados com isenção de tarifas para aeronaves militares e civis públicas.', '2014-06-11'::date, 'Cessão de Uso', 'Cessão de Uso\Reciprocidade Uso Pátio Resolução ANAC 1357 de 11 de junho de 2014.pdf'),
    ('Portaria ANAC 2007/SRE/SIA/2014', 'Classificação de aeroportos para cobrança de tarifas', 'Portaria', 'ANAC', 'vigente', 'Classifica os aeroportos para fins de cobrança de tarifas aeroportuárias (compilada).', '2014-08-26'::date, 'Cessão de Uso', 'Cessão de Uso\PA2014-2007 (Compilada até PA2016-2136) - Classificação Aeroportos.pdf'),
    ('Resolução ANAC 216/2012', 'Reajuste dos tetos das tarifas aeroportuárias', 'Resolução', 'ANAC', 'vigente', 'Reajusta tetos de tarifas de embarque, pouso e permanência.', '2012-01-30'::date, 'Cessão de Uso', 'Cessão de Uso\Resolução ANAC 2012-0216 Tarifas Aeroportuárias.pdf'),
    ('Workshop 2013 - Cessão de Uso', 'Apresentação Workshop 2013 — cessão de uso', 'Outro', 'IPEV', 'vigente', 'Material de apoio (ODP).', '2013-01-01'::date, 'Cessão de Uso', 'Cessão de Uso\Workshop 2013.odp'),
    ('Ofício 27/SOT/2341', 'Classificação arquivística de itens de boletins internos', 'Ofício', 'CENDOC', 'vigente', 'Orientação sobre classificação, temporalidade e destinação de itens de boletins internos.', '2026-09-22'::date, 'Classificação Arquivística', 'Classificação Arquivística para Itens de Boletim\Orientacao para classificacao arquivistica de itens de boletins internos.pdf'),
    ('Estudo Preliminar 036/AJUR-DIRAD/2025', 'Análise jurídica do pagamento do Adicional de Compensação Orgânica', 'Parecer', 'DIRAD', 'vigente', 'Estudo preliminar da AJUR-DIRAD (interessado GAP-SJ).', '2025-01-01'::date, 'Compensação Orgânica', 'Compensação Orgânica\EP N 036 - 2025 AJUR DIRAD - Analise Juridica.PDF.pdf'),
    ('ICA 160-14', 'Atividades do Médico-de-Esquadrão', 'ICA', 'DIRSA', 'vigente', 'Instrução sobre atividades do médico-de-esquadrão.', '2007-01-01'::date, 'Compensação Orgânica', 'Compensação Orgânica\Médico de esquadrão ICA160-14.PDF'),
    ('ICA 19-35', 'Registro de Atividades Aéreas', 'ICA', 'GABAER', 'vigente', 'Normas de registro das atividades aéreas (edição 2024).', '2024-01-01'::date, 'Compensação Orgânica', 'Compensação Orgânica\012-BCA-ANEXO 1-ICA 19-35 (GABAER)(1).pdf'),
    ('MP 2.215-10/2001', 'Reestruturação da remuneração dos militares das Forças Armadas', 'Medida Provisória', 'Presidência da República', 'vigente', 'Dispõe sobre a remuneração dos militares; altera as Leis 3.765/1960 e 6.880/1980.', '2001-08-31'::date, 'Compensação Orgânica', 'Compensação Orgânica\Medida provisória 2215-10 31 AGO 2001.pdf'),
    ('Ofício 1373/AJUR-3/18828', 'Adicional de Compensação Orgânica — encaminha estudo preliminar', 'Ofício', 'DIRAD', 'vigente', 'Ofício da AJUR-DIRAD à AJUR-SEFA sobre o ACO.', '2025-11-28'::date, 'Compensação Orgânica', 'Compensação Orgânica\of 1373-AJUR-3-18828.pdf'),
    ('Ofício 494/AJUR/5405', 'Adicional de Compensação Orgânica — resposta da SEFA', 'Ofício', 'SEFA', 'vigente', 'Resposta da AJUR-SEFA à consulta do GAP-SJ e pedido de análise à COJAER.', '2025-12-01'::date, 'Compensação Orgânica', 'Compensação Orgânica\Ofício Resposta SEFA (Adicional de Compensação Orgânica) sobre consulta do GAP_SJ à SDPP.pdf'),
    ('Ofício 555/SSAFP/21903', 'Adicional de Compensação Orgânica — complemento e cotas', 'Ofício', 'GAP-SJ', 'vigente', 'Consulta do GAP-SJ sobre complemento e evolução de cotas do ACO.', '2025-10-30'::date, 'Compensação Orgânica', 'Compensação Orgânica\OF 555-SSAFP-21903.PDF.pdf'),
    ('Parecer AJUR ACO (dez/2025)', 'Parecer sobre o Adicional de Compensação Orgânica', 'Parecer', 'AJUR', 'vigente', 'Parecer jurídico sobre o ACO (dez. 2025).', '2025-12-01'::date, 'Compensação Orgânica', 'Compensação Orgânica\PARECER AJUR ACO DEZ 2025.pdf'),
    ('Portaria EMAER 61/3SC1', 'Requisitos mínimos do Plano de Provas Aéreas e de Salto', 'Portaria', 'EMAER', 'vigente', 'Requisitos mínimos para cumprimento do Plano de Provas Aéreas e de Salto em Paraquedas.', '2020-08-25'::date, 'Compensação Orgânica', 'Compensação Orgânica\PORTARIA EMAER Nº 61_3SC1, DE 25 DE AGOSTO DE 2020 (IMPORTANTE).pdf'),
    ('Portaria GABAER 616/GC3', 'Plano de Provas Aéreas e Plano de Provas de Salto em Paraquedas', 'Portaria', 'GABAER', 'vigente', 'Dispõe sobre o Plano de Provas Aéreas e de Salto em Paraquedas.', '2020-05-27'::date, 'Compensação Orgânica', 'Compensação Orgânica\PORTARIA GABAER Nº 616-GC3.pdf'),
    ('Nota 00080/2026/COJAER/CGU/AGU', 'Compensação pecuniária por término de prorrogação de tempo de serviço (QOCON, QSCON, QCBCON)', 'Nota', 'AGU / COJAER', 'vigente', 'Nota da COJAER (interessada SEFA).', '2026-01-01'::date, 'Compensação Pecuniária (QOCON/QSCON/QCBCON)', 'Pagamento de compensação pecuniária por término de prorrogação de tempo deserviço (QOCON, QSCON, QCBCON)\Nota n 000802026COJAERCGUAGU.PDF'),
    ('Contratação Direta - Desafios Práticos', 'Contratação direta: desafios práticos (art. 72 da Lei 14.133/2021)', 'Outro', 'Rachel Nogueira de Souza', 'vigente', 'Material doutrinário sobre contratação direta.', null::date, 'Compras', 'Compras\Contratacao-direta_Rrachel-Nogueira.pdf'),
    ('Decreto 12.807/2025', 'Atualiza os valores da Lei 14.133/2021', 'Decreto', 'Presidência da República', 'vigente', 'Atualização anual dos valores da Lei de Licitações.', '2025-12-29'::date, 'Compras', 'Compras\D12807 - Alteração de valores da 14.133.pdf'),
    ('Despacho 00793/2025/COJAER/CGU/AGU', 'Modelo de termo aditivo', 'Despacho', 'AGU / COJAER', 'vigente', 'Despacho da COJAER sobre modelo de termo aditivo.', '2025-01-01'::date, 'Compras', 'Compras\Minuta TA.PDF'),
    ('MSG SIAFI 062 - Contrata+Brasil', 'Mensagem SIAFI nº 062 — implementação da plataforma Contrata+Brasil', 'Outro', 'SEFA', 'vigente', 'Mensagem às UG sobre a plataforma Contrata+Brasil.', '2025-07-01'::date, 'Compras', 'Compras\MSG SIAFI n 062 - Implementacao da Plataforma Contrata Brasil.PDF'),
    ('Nota 00043/2025/COJAER/CGU/AGU', 'Habilitação econômico-financeira das licitantes', 'Nota', 'AGU / COJAER', 'vigente', 'Restrição à exigência de balanço patrimonial e demonstrações contábeis.', '2025-02-06'::date, 'Compras', 'Compras\Nota n° 00043_2025_COJAER_CGU_AGU, de 06 de fevereiro de 2025.pdf'),
    ('Nota 00103/2025/COJAER/CGU/AGU', 'Renovação dos quantitativos em ata de registro de preços', 'Nota', 'AGU / COJAER', 'vigente', 'Encaminha o Parecer 00075/2024/DECOR sobre prorrogação de ARP.', '2025-01-01'::date, 'Compras', 'Compras\Nota n° 00103_2025_COJAER_CGU_AGU - Renovação dos quantitativos em ATA.pdf'),
    ('Ofício 14/OASA/1131', 'Achado de auditoria — memória de cálculo nos processos licitatórios', 'Ofício', 'CAE', 'vigente', 'Orientações do CAE sobre memória de cálculo nas licitações.', '2025-05-06'::date, 'Compras', 'Compras\Achado de Auditoria - Orientações sobre a Memória de Cálculo nos processos licitatórios.pdf'),
    ('Ofício 2765/COJAER/4356', 'Guia Nacional de Contratações Sustentáveis', 'Ofício', 'COJAER', 'vigente', 'Divulga o Guia Nacional de Contratações Sustentáveis.', '2025-11-28'::date, 'Compras', 'Compras\Guia Nacional de Contratacoes Sustentaveis.pdf'),
    ('Ofício 278/SPAQ/17442', 'Memória de cálculo — compras centralizadas', 'Ofício', 'GAP-SJ', 'vigente', 'Orientações sobre memória de cálculo nas compras centralizadas.', '2025-01-01'::date, 'Compras', 'Compras\Ofício nº 278_SPAQ_17442 - Orientações sobre Memória de Cálculo - Compras Centralizadas.pdf'),
    ('Ofício 289/GSGO/12808', 'Compatibilidade da ON AGU 65/2020 com o art. 107 da Lei 14.133/2021', 'Ofício', 'DCTA', 'vigente', 'Encaminha análise da CNLCA e despacho da COJAER.', '2025-09-03'::date, 'Compras', 'Compras\Analise da compatibilidade da Orientacao Normativa AGU n 65 de 2020 como art. 107 da Lei n 14.pdf'),
    ('Ofício 290/GSGO/12809', 'Alcance do §1º do art. 106 da Lei 14.133/2021 e ON AGU 98/2025', 'Ofício', 'DCTA', 'vigente', 'Encaminha análise e despacho da COJAER.', '2025-09-03'::date, 'Compras', 'Compras\Interpretacao alcance e aplicacao do 1 do artigo 106 da Lei n 141332021 eedicao da Orientacao Normativa n 98 de 8 de agos.pdf'),
    ('Ofício 292/GSGO/12813', 'Reajuste automático de valores em atas de registro de preços', 'Ofício', 'DCTA', 'vigente', 'Encaminha divergência jurídica e despacho da COJAER sobre reajuste em ARP.', '2025-09-03'::date, 'Compras', 'Compras\Divergencia juridica quanto a possibilidade de reajuste automatico de valores em atas de registro de precos a luz da Lei n 141.pdf'),
    ('Orientação 01/SUCONV-1/2025', 'Utilização da plataforma Contrata+Brasil', 'Orientação', 'DIREF', 'vigente', 'Análise da DIREF sobre uso da plataforma Contrata+Brasil.', '2025-07-24'::date, 'Compras', 'Compras\Orientacao n 01SUCONV-1 de 24 de julho de 2025 - Contrata Brasil.PDF'),
    ('Parecer - Contratações diretas no exterior', 'Contratações diretas de pequeno valor e baixa complexidade no exterior', 'Parecer', 'AGU', 'vigente', 'Parecer sobre contratações diretas por repartições sediadas no exterior.', null::date, 'Compras', 'Compras\Parecer sobre contratações diretas de pequenovalor e de baixa complexidade realizadas por repartições públicas sediadas no exterior.pdf'),
    ('Parecer 00004/2024/CNCIC/CGU/AGU', 'Vigência de convênios e instrumentos congêneres (revisão da ON 3/2009)', 'Parecer', 'AGU / CNCIC', 'vigente', 'Manutenção, atualização e modificação de orientação sobre vigência.', '2024-01-01'::date, 'Compras', 'Compras\Parecer n 000042024CNCICCGUAGU_ Vigência dos contratos,convênios e instrumentos congêneres.PDF'),
    ('Parecer 00008/2025/GAB/CONUNI/CGU/AGU', 'SRP e dispensa de licitação em razão do valor', 'Parecer', 'AGU / CONUNI', 'vigente', 'Uso do sistema de registro de preços em dispensa por valor.', '2025-01-01'::date, 'Compras', 'Compras\PARECER N 00008 2025 GAB CONUNI CGU AGU - Sistema de registro de preços. Dispensa de licitação em razão do valor.pdf'),
    ('Parecer 00009/2026/CONUNI/CGU/AGU', 'Prorrogação antecipada da ARP com renovação dos quantitativos', 'Parecer', 'AGU / CONUNI', 'vigente', 'Renovação antecipada da vigência da ata de registro de preços.', '2026-01-01'::date, 'Compras', 'Compras\Possibilidade de prorrogacao antecipada da vigencia da Ata de Registro de Precos ARP com renovacao dos quantitativos.pdf'),
    ('Parecer 00012/2025/CNLCA/CGU/AGU', 'Fracionamento de despesas', 'Parecer', 'AGU / CNLCA', 'vigente', 'Análise do Enunciado 6 do II Simpósio de Licitações e proposta de nova orientação.', '2025-01-01'::date, 'Compras', 'Compras\PARECER n 000122025CNLCACGUAGU - FRACIONAMENTO DE DESPESAS.PDF'),
    ('Parecer 00017/2024/CNLCA/CGU/AGU', 'Habilitação econômico-financeira nas licitações', 'Parecer', 'AGU / CNLCA', 'vigente', 'Exigências de habilitação econômico-financeira.', '2024-01-01'::date, 'Compras', 'Compras\Parecer n° 00017_2024_CNLCA_CGU_AGU.pdf'),
    ('Parecer 00075/2024/DECOR/CGU/AGU', 'Renovação do quantitativo na prorrogação de ata de registro de preços', 'Parecer', 'AGU / DECOR', 'vigente', 'Possibilidade de renovar quantitativos ao prorrogar a vigência da ARP.', '2024-01-01'::date, 'Compras', 'Compras\Parecer n° 00075_2024_DECOR_CGU_AGU.pdf'),
    ('Modelo Justificativa art. 18 (DOCX)', 'Justificativa de análise do art. 18 — modelo editável', 'Modelo', 'CELOG', 'vigente', 'Modelo editável (DOCX).', null::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Orientacao - JUST ANALISE ART. 18 editavel.docx'),
    ('Modelo Tabela art. 18 (XLSX)', 'Tabela de análise do art. 18 — modelo editável', 'Modelo', 'CELOG', 'vigente', 'Planilha editável (XLSX).', null::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Orientacao - JUST ANALISE ART. 18 tabela editavel1.xlsx'),
    ('Ofício 134/SDTC/2186', 'Aquisição no exterior por vantajosidade — art. 18 da Portaria GM-MD 5.175/2021', 'Ofício', 'CELOG', 'vigente', 'Orientação do CELOG sobre a hipótese do art. 18.', '2025-09-15'::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Oficio n 134SDTC2186 de 15 set. 2025 doa CELOG.PDF'),
    ('Ofício 203/ADCO/8747', 'Aquisição no exterior por vantajosidade — art. 18 da Portaria GM-MD 5.175/2021', 'Ofício', 'COMGAP', 'vigente', 'Orientação do COMGAP sobre a hipótese do art. 18.', '2025-09-18'::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Hipotese do Art.18 da Portaria GM-MD n 5.1752021.PDF'),
    ('Ofício 34/SMAT/2068', 'Processos de reclamação e garantia gerenciados pela CABW', 'Ofício', 'CABW', 'vigente', 'Proposta de padronização dos processos de reclamação e garantia.', '2026-10-19'::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Processos de reclamação e garantia gerenciados pela CABW.PDF'),
    ('Ofício 68/SDTC/1867', 'Contratações para missões de ensino no exterior', 'Ofício', 'CELOG', 'vigente', 'Procedimentos para contratações de cursos, estágios e congressos no exterior.', '2026-08-25'::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Contratações  missões de ensino Exterior.PDF'),
    ('Orientação CELOG art. 18 - Anexo A (NCM)', 'Anexo A — NCM', 'Orientação', 'CELOG', 'vigente', 'Anexo da orientação do CELOG sobre o art. 18.', null::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Orientacao - Anexo A NCM.pdf'),
    ('Orientação CELOG art. 18 - Anexo B', 'Anexo B — justificativa de análise do art. 18', 'Orientação', 'CELOG', 'vigente', 'Anexo da orientação do CELOG sobre o art. 18.', null::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Orientacao - Anexo B JUST ANALISE ART. 18.pdf'),
    ('Orientação CELOG art. 18 - Anexo C (RFB)', 'Anexo C — tela RFB', 'Orientação', 'CELOG', 'vigente', 'Anexo da orientação do CELOG sobre o art. 18.', null::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Orientacao - Anexo C TELA RFB.pdf'),
    ('Orientação CELOG art. 18 Portaria GM-MD 5.175/2021', 'Orientação do CELOG para enquadramento no art. 18 da Portaria GM-MD 5.175/2021', 'Orientação', 'CELOG', 'vigente', 'Fundamentação e roteiro de análise de enquadramento no art. 18.', null::date, 'Compras / Aquisição Exterior', 'Compras\Aquisição Exterior\Orientacao art. 18 Anexo III Port. 5175 21.pdf'),
    ('Contrata+Brasil - Contratação de Serviços', 'Implementação da plataforma Contrata+Brasil para contratação de serviços', 'Ofício', 'SEFA', 'vigente', 'Orientação sobre uso da plataforma Contrata+Brasil para serviços.', '2026-01-01'::date, 'Compras / Contrata+ Brasil', 'Compras\Contrata+ Brasil\Implementacao da Plataforma ContrataBrasil para Contratacao de Servicos.pdf'),
    ('Ofício 325/ASORG/4276', 'Contrata+Brasil — orientação da SEFA', 'Ofício', 'SEFA', 'vigente', 'Ofício da SEFA sobre a plataforma Contrata+Brasil.', '2026-10-22'::date, 'Compras / Contrata+ Brasil', 'Compras\Contrata+ Brasil\Oficio n 325ASORG4276 de 22 out. 2026 da SEFA.PDF'),
    ('Ofício MDA 169/2026/SEAB-MDA', 'Contrata+Brasil — ofício do MDA ao Ministério da Defesa', 'Ofício', 'MDA', 'vigente', 'Ofício do MDA sobre a plataforma Contrata+Brasil.', '2026-10-06'::date, 'Compras / Contrata+ Brasil', 'Compras\Contrata+ Brasil\Oficio MDA n 169 2026 SEAB-MDA MDA de 6 out. 2026.pdf'),
    ('Ofício 32/SDT/12157', 'ICA 12-26/2016 — contratação de treinamento em simulador de voo', 'Ofício', 'DCTA', 'vigente', 'Ofício do DCTA ao IPEV sobre contratação de treinamento em simulador no Brasil e no exterior.', '2025-08-20'::date, 'Contratação de Simulador de Voo', 'Contratação de Simulador de Voo\ICA 12-262016 - Contratacao de Treinamento em Simulador de Voo e de Missao no Brasil e no Exterior.pdf'),
    ('NSCA 175-1', 'Sistema de Contratos e Convênios da Aeronáutica (SISCONVAER)', 'NSCA', 'DIREF', 'vigente', 'Portaria DIREF/SUCONV-1 nº 72/2026 aprova a norma do SISCONVAER.', '2026-10-08'::date, 'Contratos e Convênios', 'Contratos e Convênios\174-BCA-ANEXO 2-NSCA 175-1 (DECEA).pdf'),
    ('Lista de Verificação - Convênios', 'Lista de verificação — convênios', 'Modelo', 'AGU / CNCIC', 'vigente', 'Lista de verificação da Nota 00007/2025/CNCIC.', null::date, 'Convênios', 'Convênios\Lista de Verificacao.PDF'),
    ('Lista de Verificação A - Convênios', 'Lista de verificação A — convênios', 'Modelo', 'AGU / CNCIC', 'vigente', 'Lista de verificação da Nota 00007/2025/CNCIC.', null::date, 'Convênios', 'Convênios\Lista de verificacao A.PDF'),
    ('Nota 00007/2025/CNCIC/CGU/AGU', 'Listas de verificação — convênios regime simplificado', 'Nota', 'AGU / CNCIC', 'vigente', 'Listas de verificação para convênios (com ou sem obras).', '2025-01-01'::date, 'Convênios', 'Convênios\Nota n 000072025CNCIC.PDF'),
    ('Ofício 460/GSGO/18274', 'Transferência de recursos para execução em convênios', 'Ofício', 'DCTA', 'vigente', 'Orientações da DIREF repassadas pelo DCTA.', '2025-12-10'::date, 'Convênios', 'Convênios\Orientacoes sobre transferencia de recursos para execucao em Convenios.pdf'),
    ('Parecer 00167/2025/COJAER/CGU/AGU', 'Convênios e ajustes com desembolso de recursos e aditamentos', 'Parecer', 'AGU / COJAER', 'vigente', 'Parecer da COJAER (interessada DIREF).', '2025-01-01'::date, 'Convênios', 'Convênios\Parecer n° 00167_2025_COJAER_CGU_AGU.pdf'),
    ('Parecer Referencial 00001/2026/NPD&I/SCGP/CGU/AGU', 'Adequação de termos aditivos com fundações de apoio', 'Parecer', 'AGU / SCGP', 'vigente', 'Parecer referencial (interessado DCTA).', '2026-01-01'::date, 'Convênios', 'Convênios\Parecer Referencial - Adequação de termos aditivos com fundações de apoio (DOA).pdf'),
    ('Parecer SEI 508/2025/MF', 'Parecer SEI nº 508/2025/MF — COFINS', 'Parecer', 'PGFN', 'vigente', 'Parecer da PGFN sobre incidência de COFINS.', '2025-01-01'::date, 'Convênios', 'Convênios\Parecer SEI N 508-2025-MF-COFINS.pdf'),
    ('RADA-e Manual de Instrumentos de Parceria', 'Manual Eletrônico de Celebração de Instrumentos de Parceria', 'Manual', 'DIREF', 'vigente', 'TED, convênio, termo de parceria e alterações.', '2024-05-29'::date, 'Convênios', 'Convênios\Manual de Celebracao de Instrumentos de Parceria.pdf'),
    ('Decreto 9.283/2018', 'Regulamenta o Marco Legal de CT&I', 'Decreto', 'Presidência da República', 'vigente', 'Regulamenta a Lei 10.973/2004 e a Lei 13.243/2016 (inovação).', '2018-02-07'::date, 'Convênios / Projetos 2027', 'Convênios\Projetos 2027\DECRETO Ndeg 9.283- DE 7 DE FEVEREIRO DE 2018.pdf'),
    ('ICA 80-16', 'ICA 80-16', 'ICA', 'DCTA', 'vigente', 'Instrução do sistema de inovação (SINAER).', null::date, 'Convênios / Projetos 2027', 'Convênios\Projetos 2027\ICA 80-16.pdf'),
    ('NSCA 80-1', 'Norma do Sistema de Inovação da Aeronáutica (SINAER)', 'NSCA', 'DCTA', 'vigente', 'Norma do SINAER (2024).', '2024-01-01'::date, 'Convênios / Projetos 2027', 'Convênios\Projetos 2027\NSCA 80-1 (DCTA).pdf'),
    ('NSCA 80-16', 'Instrumentos de estímulo à inovação no SINAER', 'NSCA', 'DCTA', 'vigente', 'Portaria DCTA nº 559/CGI/2026.', '2026-04-23'::date, 'Convênios / Projetos 2027', 'Convênios\Projetos 2027\NSCA 80-16 (DCTA).pdf'),
    ('NSCA 80-5', 'Gestão de portfólios de CT&I do SINAER', 'NSCA', 'DCTA', 'vigente', 'Portaria DCTA nº 402/CGI/2025.', '2025-12-16'::date, 'Convênios / Projetos 2027', 'Convênios\Projetos 2027\NSCA 80-5 (DCTA).pdf'),
    ('Portaria GABAER 479/GC4', 'Comissão do Programa “Pai da Aviação — 150 anos”', 'Portaria', 'GABAER', 'vigente', 'Competências da comissão do programa comemorativo (BCA 063/2023).', '2023-04-05'::date, 'Convênios / Projetos 2027', 'Convênios\Projetos 2027\Port_479-GC4_.pdf'),
    ('Projetos IPEV 2027 - Estrutura de Acompanhamento', 'Estrutura de acompanhamento e fiscalização — Projetos IPEV 2027', 'Outro', 'IPEV', 'vigente', 'Apresentação (PPTX).', '2026-11-01'::date, 'Convênios / Projetos 2027', 'Convênios\Projetos 2027\Estrutura de Acompanhamento e Fiscalização — Projetos IPEV 2027.pptx'),
    ('Ofício 252/SDPM/12710', 'Direitos aplicáveis a militares com dependente com TEA', 'Ofício', 'DCTA', 'vigente', 'Consulta acerca de possíveis direitos de militares com dependente com TEA.', '2025-09-02'::date, 'Direitos de militares com dependente com TEA', 'Direitos aplicáveis a militares com dependente com Transtorno do Espectro Autista (TEA)\Consulta acerca de possiveis direitos aplicaveis a militares com dependente c.pdf'),
    ('IN SEGES/ME 67/2021', 'Dispensa de licitação na forma eletrônica', 'Instrução Normativa', 'SEGES/ME', 'vigente', 'Dispensa eletrônica e Sistema de Dispensa Eletrônica (atualizada).', '2021-07-08'::date, 'Dispensa Eletrônica', 'Dispensa Eletrônica\INSTRUÇÃO NORMATIVA SEGES_ME Nº 67, DE 8 DE JULHO DE 2021 (Atualizada).pdf'),
    ('ICA 170-2', 'Proposta Orçamentária do COMAER para o exercício de 2026', 'ICA', 'EMAER', 'vigente', 'Portaria EMAER nº 123/5SC1/2025.', '2025-03-11'::date, 'Execução Orçamentária', 'Execução Orçamentária\ICA 170-2.pdf'),
    ('Módulo 13 - Demonstração da Execução Contábil', 'Manual Eletrônico de Execução Orçamentária, Financeira e Patrimonial — Módulo 13', 'Manual', 'SEFA / DIREF', 'vigente', 'Demonstração da execução contábil no SIAFI.', null::date, 'Execução Orçamentária', 'Execução Orçamentária\modulo_13 - DEMONSTRAÇÃO DA EXECUÇÃO CONTÁBIL NO SIAFI.pdf'),
    ('Módulo 7 - Execução Patrimonial', 'Manual Eletrônico de Execução Orçamentária, Financeira e Patrimonial — Módulo 7', 'Manual', 'SEFA / DIREF', 'vigente', 'Bens de consumo, BMP, doação, desfazimento e bens imóveis.', '2025-02-05'::date, 'Execução Orçamentária', 'Execução Orçamentária\modulo_7  (MANUAL ELETRÔNICO DE EXECUÇÃO ORÇAMENTÁRIA, FINANCEIRA E PATRIMONIAL).pdf'),
    ('DCA 16-2', 'Gestão de Riscos no Comando da Aeronáutica', 'DCA', 'EMAER', 'vigente', 'Diretriz de governança e gestão de riscos do COMAER.', '2026-01-01'::date, 'Gestão de Riscos', 'Gestão de Ricos\202-BCA-ANEXO 1 - DCA-16-2 (EMAER).pdf'),
    ('TCU - 10 Passos para a Boa Governança', '10 passos para a boa governança (2ª ed.)', 'Manual', 'TCU', 'vigente', 'Publicação do TCU.', null::date, 'Governança', 'Governança\10_passos_para_boa_governanca_v4.pdf'),
    ('TCU - Referencial Básico de Governança', 'Referencial básico de governança organizacional (3ª ed.)', 'Manual', 'TCU', 'vigente', 'Publicação do TCU.', null::date, 'Governança', 'Governança\Referencial_basico_governanca_organizacional_3_edicao.pdf'),
    ('Ofício 194/GSGO/9041', 'Publicação da Portaria 1636/GC4 e novo Sistema Gestão de Viagens', 'Ofício', 'DCTA', 'vigente', 'Divulga a Portaria 1636/GC4 e o novo sistema.', '2026-06-03'::date, 'Gratificação de Representação', 'Grat_Rep\Publicacao da Portaria GABAERGC4 n 1636 e implantacao do Novo Sistema Gestao de Viagens.pdf'),
    ('Ofício 223/GSGO/10798', 'GRAT REP — cursos com duração inferior a 90 dias', 'Ofício', 'DCTA', 'vigente', 'Encaminha o Ofício 125/2SC2/7898 do COMGEP.', '2026-07-06'::date, 'Gratificação de Representação', 'Grat_Rep\Cursos com duracao inferior a 90 dias.pdf'),
    ('Ofício 308/GC4/5484', 'Gratificação de Representação — orientação do GABAER', 'Ofício', 'GABAER', 'vigente', 'Ofício do GABAER sobre GRAT REP.', '2026-01-01'::date, 'Gratificação de Representação', 'Grat_Rep\Oficio n 308 GC4 5484.pdf'),
    ('Portaria GABAER 1636/GC4', 'Gratificação de Representação (GRAT REP)', 'Portaria', 'GABAER', 'vigente', 'Condições para pagamento da Gratificação de Representação (atualizada em 20 maio 2026; BCA 092/2026).', '2026-05-20'::date, 'Gratificação de Representação', 'Grat_Rep\1. Portaria GABAER N 1636 - ATUALIZADA 20.05.26.pdf'),
    ('Portaria GABAER 1636/GC4 - Anexos', 'Anexos da Portaria 1636/GC4 — modelos de ordem de serviço', 'Modelo', 'GABAER', 'vigente', 'Modelos de ordem de serviço de designação específica para GRAT REP.', '2026-05-20'::date, 'Gratificação de Representação', 'Grat_Rep\1.2 ANEXOS - GRAT REP PORT 1636 20.05.2026.pdf'),
    ('Ofício 284/GC4/5029', 'Gratificação de Representação (orientação anterior)', 'Ofício', 'GABAER', 'revogada', 'Ofício do GABAER sobre GRAT REP (2025).', '2025-05-22'::date, 'Gratificação de Representação / Anterior', 'Grat_Rep\ANTERIOR\Ofício nº 284_GC4_5029, de 22 mai.pdf'),
    ('Parecer 00428/2023/COJAER/CGU/AGU', 'Pessoal militar — saída da sede e GRAT REP', 'Parecer', 'AGU / COJAER', 'vigente', 'Parecer da COJAER (interessada SEFA).', '2023-01-01'::date, 'Gratificação de Representação / Anterior', 'Grat_Rep\ANTERIOR\PARECER - 428-2023.pdf'),
    ('Portaria GABAER 688/GC4', 'Gratificação de Representação (norma anterior)', 'Portaria', 'GABAER', 'revogada', 'Condições anteriores para pagamento da GRAT REP, atualizada pela Portaria 965. Substituída pela Portaria 1636/GC4.', '2024-02-06'::date, 'Gratificação de Representação / Anterior', 'Grat_Rep\ANTERIOR\068-BCA-ANEXO 4-Portaria 688 GC4 atualizada pela Portaria 965 (GABAER).pdf'),
    ('IC 4/GUARNAE-SJ/2024', 'Acompanhamento de militares incluídos/reincluídos por decisão judicial', 'Outro', 'GUARNAE-SJ', 'vigente', 'Diretrizes para acompanhamento e controle da situação administrativa.', '2024-04-25'::date, 'Inclusão e Reinclusão por Força Judicial', 'Inclusão e Reinclusão por Força Judicial\IC 04GUARNAE-SJ2024.PDF'),
    ('NSCA 35-5', 'Inclusão e reinclusão por decisão judicial e encostamento', 'NSCA', 'COMGEP', 'vigente', 'Portaria COMGEP/SLE nº 512/2025.', '2025-07-30'::date, 'Inclusão e Reinclusão por Força Judicial', 'Inclusão e Reinclusão por Força Judicial\NSCA 35-5 (COMGEP).pdf'),
    ('Portaria DCTA 211/GUARNAE-SJ', 'Portaria DCTA nº 211/GUARNAE-SJ', 'Portaria', 'GUARNAE-SJ', 'vigente', 'Ato do Comandante da GUARNAE-SJ sobre militares por força judicial.', '2024-04-24'::date, 'Inclusão e Reinclusão por Força Judicial', 'Inclusão e Reinclusão por Força Judicial\Portaria DCTA n 211GUARNAE-SJ de 24 abr. 2025.PDF'),
    ('ICA 12-28', 'Indenização em ressarcimento de cursos e estágios realizados por militares', 'ICA', 'SEFA', 'vigente', 'Edição 2021.', '2021-01-01'::date, 'Indenização Realização de Cursos', 'Indenização Realização de Cursos\ICA 12-28, 2021.pdf'),
    ('Modelo Termo de Ciência CAC', 'Termo de ciência — CAC', 'Modelo', 'IPEV', 'vigente', 'Modelo editável (DOCX).', null::date, 'Indenização Realização de Cursos', 'Indenização Realização de Cursos\Termo de Ciencia CAC.docx'),
    ('Ofício 111/AJUR/13959', 'Inscrição em Dívida Ativa da União — ampliação de casos', 'Ofício', 'DCTA', 'vigente', 'Consulta sobre inscrição em DAU por analogia de prescrição.', '2025-09-19'::date, 'Indenização Realização de Cursos', 'Indenização Realização de Cursos\Possibilidade de ampliacao dos casos passiveis de inscricao em Divida Ativada Uniao DAU aplicando-se por analogia a prescrica.pdf'),
    ('Ofício 66/SUCONT-1/1309', 'Amortização da indenização de cursos e estágios', 'Ofício', 'DIREF', 'vigente', 'Orientação da DIREF sobre amortização da indenização.', '2026-07-31'::date, 'Indenização Realização de Cursos', 'Indenização Realização de Cursos\Amortizacao da indenizacao em ressarcimento de cursos ou estagios realizados por militares.pdf'),
    ('Planilha Custo Aluno-Curso', 'Planilha padronizada de custo aluno-curso', 'Modelo', 'DIREF', 'vigente', 'Planilha (XLSX).', null::date, 'Indenização Realização de Cursos', 'Indenização Realização de Cursos\CUSTO_ALUNO_CURSO_PREENCHIMENTO_PLANILHA_PADRONIZADA.xlsx'),
    ('Portaria GM-MD 4.044/2021', 'Indenização por despesas com cursos e estágios', 'Portaria', 'Ministério da Defesa', 'vigente', 'Indenização aos cofres públicos em ressarcimento de despesas com cursos.', '2021-10-04'::date, 'Indenização Realização de Cursos', 'Indenização Realização de Cursos\Portaria GM-MD 4.044 de 4 de outubro de 2021.pdf'),
    ('Msg COMGEP 44/1SC2/020626', 'Requerimentos de LTIP e LACC', 'Outro', 'COMGEP', 'vigente', 'Instrução dos requerimentos de licença para tratar de interesse particular e para acompanhar cônjuge (NSCA 5-3/2026).', '2026-06-02'::date, 'LTIP / LACC', 'LTIP_LACC\REQUERIMENTOS DE LICENCA PARA TRATAR DE INTERESSE PARTICULAR.pdf'),
    ('Módulo 15 - Adicionais e Gratificações', 'Manual de Pagamento de Pessoal — Módulo 15 (Adicionais e Gratificações)', 'Manual', 'SEFA / DIREF', 'vigente', 'Soldo, adicionais militar, de habilitação, de tempo de serviço, compensação orgânica e outros.', '2023-12-01'::date, 'Legislação Atividade Aérea', 'LEGISLAÇÃO_ATV_AEREA\Módulo 15 - Adicionais e Gratificações - DEZ 2023.pdf'),
    ('Ofício 3/SPT/18484', 'Instrução e tramitação de processos de PD&I', 'Ofício', 'DCTA', 'vigente', 'Atualização dos procedimentos de processos de pesquisa, desenvolvimento e inovação.', '2026-11-25'::date, 'Licenciamento e Transferência de Tecnologia', 'Processo  de  Licenciamento  e  Transferência  deTecnologia no COMAER\Atualizacao dos procedimentos para instrucao e tramitacao de processos de Pesquisa Desenvolvimento e Inovacao PDI.pdf'),
    ('Portaria Normativa AGU 168', 'Portaria Normativa AGU nº 168', 'Portaria', 'AGU', 'vigente', 'Publicação no DOU sobre licenciamento e transferência de tecnologia.', null::date, 'Licenciamento e Transferência de Tecnologia', 'Processo  de  Licenciamento  e  Transferência  deTecnologia no COMAER\PORTARIA NORMATIVA-AGU-168.pdf'),
    ('Decreto 11.246/2022', 'Agente de contratação, equipe de apoio, comissão e fiscal', 'Decreto', 'Presidência da República', 'vigente', 'Regulamenta o §3º do art. 8º da Lei 14.133/2021.', '2022-10-27'::date, 'Licitações e Contratos', 'Licitações e Contratos\D11246.pdf'),
    ('ICA 110-3', 'Processo Administrativo de Responsabilização de Pessoa Jurídica (PAR)', 'ICA', 'GABAER', 'vigente', 'Portaria GABAER/GC4 nº 1610/2026.', '2026-03-30'::date, 'PAR - Responsabilização de PJ', 'Processo Administrativo de Responsabilização de Pessoa Jurídica\ICA 110-3 - Processo Administrativo de Responsabilizacao de Pessoa Juridica-1.PDF'),
    ('Modelo Formulário Cadastramento SIASG', 'Formulário para cadastramento no SIASG (modelo em branco)', 'Modelo', 'SEFA', 'vigente', 'Modelo (DOC).', null::date, 'PGC', 'PGC\Formulario para Cadastramento - SIASG.DOC'),
    ('Ofício 109/SPAQ/1796', 'PCA 2027 — formalização de demandas', 'Ofício', 'GAP-SJ', 'vigente', 'Orientação do GAP-SJ para formalização das demandas do PCA 2027.', '2026-03-02'::date, 'PGC', 'PGC\Plano de Contratacoes Anual PCA 2027 - Formalizacao de Demandas.pdf'),
    ('Passo a Passo DFD no PGC', 'Passo a passo — criação de DFD no PGC', 'Manual', 'GAP-SJ', 'vigente', 'Como criar o Documento de Formalização de Demanda no PGC/Comprasnet.', null::date, 'PGC', 'PGC\Passo a Passo - Criacao de DFD no PGC.PDF'),
    ('MCA 36-9', 'Perfil Profissional dos Oficiais da Aeronáutica — PPOA', 'MCA', 'COMGEP', 'vigente', 'Edição 2023.', '2023-01-01'::date, 'PPOA', 'PPOA\MCA 36-9.pdf'),
    ('Despacho 00240/2025/SUB-POP/CGU/AGU', 'PTTC — despacho SUB-POP', 'Despacho', 'AGU', 'vigente', 'Despacho no NUP 23000.023818/2024-81.', '2025-01-01'::date, 'PTTC', 'PTTC\Despacho n 002402025SUB-POPCGUAGU.PDF'),
    ('Despacho 00496/2025/GAB/CONUNI/CGU/AGU', 'PTTC — despacho CONUNI', 'Despacho', 'AGU / CONUNI', 'vigente', 'Despacho no NUP 23000.023818/2024-81.', '2025-01-01'::date, 'PTTC', 'PTTC\Despacho n 004962025GABCONUNICGUAGU.PDF'),
    ('Despacho 00503/2025/GAB/CONUNI/CGU/AGU', 'PTTC — despacho CONUNI', 'Despacho', 'AGU / CONUNI', 'vigente', 'Despacho no NUP 23000.023818/2024-81.', '2025-01-01'::date, 'PTTC', 'PTTC\Despacho n 005032025GABCONUNICGUAGU.PDF'),
    ('Parecer 00047/2025/CONUNI/CGU/AGU', 'PTTC — parecer CONUNI', 'Parecer', 'AGU / CONUNI', 'vigente', 'Parecer no NUP 23000.023818/2024-81.', '2025-01-01'::date, 'PTTC', 'PTTC\Parecer n 000472025CONUNICGUAGU.PDF'),
    ('Parecer Referencial 00005/2025/DISEMEX/SCGP/CGU/AGU', 'Parecer referencial — licitações e contratos de serviços de TIC', 'Parecer', 'AGU / SCGP', 'vigente', 'Parecer referencial sobre contratação de serviços de TIC.', '2025-01-01'::date, 'Parecer Referencial', 'Parecer Referencial\Parecer Referencial  sobre licitações e contratos de serviços de tecnologia da informação e comunicação..pdf'),
    ('Manual de Pesquisa de Preços (4ª ed.)', 'Manual de orientação — pesquisa de preços (Lei 14.133/2021)', 'Manual', 'STJ', 'vigente', 'Manual de pesquisa de preços, 4ª edição.', null::date, 'Pesquisa de Preço', 'Pesquisa de Preço\11587-35816-2-PB.pdf'),
    ('Planilha Pesquisa de Preço', 'Tabela de pesquisa de preço', 'Modelo', 'IPEV', 'vigente', 'Planilha (XLSX).', null::date, 'Pesquisa de Preço', 'Pesquisa de Preço\TABELA PESQUISA DE PREÇO.xlsx'),
    ('Ofício-Circular SEI 12880328', 'Ofício-circular sobre prestação de contas (DOA)', 'Ofício', 'MCTI', 'vigente', 'Ofício-circular em HTML.', '2025-06-01'::date, 'Prestação de Contas DOA', 'Prestação de Contas DOA\Oficio_Circular_12880328.html'),
    ('Parecer 045/2025/NPD&I/SCGP/CGU/AGU', 'Prestação de contas em PD&I (interessado INPE)', 'Parecer', 'AGU / SCGP', 'vigente', 'Parecer do núcleo de PD&I.', '2025-01-01'::date, 'Prestação de Contas DOA', 'Prestação de Contas DOA\Parecer_12879399_Parecer_045_2025_NPD_amp_I_SCGP_CGU_AGU.pdf'),
    ('Portaria INPE 1600/2025', 'Portaria INPE nº 1600/2025 — prestação de contas', 'Portaria', 'MCTI / INPE', 'vigente', 'Portaria do INPE sobre prestação de contas.', '2025-01-01'::date, 'Prestação de Contas DOA', 'Prestação de Contas DOA\Portaria_12879394_SEI_MCTI___12856910___Portaria_INPE_1600_2025.pdf'),
    ('Parecer Referencial 00007/2025/DIAQ/SCGP/CGU/AGU', 'Prorrogação de contratos de aquisição de bens', 'Parecer', 'AGU / SCGP', 'vigente', 'Controle prévio de legalidade na prorrogação de contratos (encaminhado pelo Ofício 212/GSGO/8639 do DCTA).', '2025-01-01'::date, 'Prorrogação de Contratos', 'Prorrogação de Contratos\Parecer Referencial n° 00007_2025_DIAQ_SCGP_CGU_AGU, sobre controle prévio de legalidade dos procedimentos administrativos no tocante à prorrogação dos contratos firmados para aquisição de bens ou produtos.pdf'),
    ('Decreto 4.307/2002', 'Regulamenta a MP 2.215-10/2001 (remuneração dos militares)', 'Decreto', 'Presidência da República', 'vigente', 'Regulamenta a reestruturação da remuneração dos militares das Forças Armadas.', '2002-07-18'::date, 'Remuneração dos Militares', 'Reestruturação da remuneração dos militares das Forças Armadas\D4307.pdf'),
    ('Ofício 00837/2025/CJU-SJC/CGU/AGU', 'Ressarcimento ICT — ofício da CJU-SJC', 'Ofício', 'AGU / CJU-SJC', 'vigente', 'Ofício da CJU-SJC sobre ressarcimento à ICT.', '2025-10-09'::date, 'Ressarcimento ICT', 'Ressarcimento ICT\Oficio n 008372025 CJU-SJC CGUAGU de 09 out. 2025 da CJU SJC.PDF'),
    ('Ofício 2/CGI/14583', 'Ressarcimento ICT — consulta do DCTA', 'Ofício', 'DCTA', 'vigente', 'Ofício do DCTA sobre ressarcimento pelo uso de capital intelectual e infraestrutura.', '2025-09-30'::date, 'Ressarcimento ICT', 'Ressarcimento ICT\Oficio n 2CGI14583 de 30 set. 2025 do DCTA.PDF'),
    ('Ofício 44/CGI/17630', 'Ressarcimento pelo uso de capital intelectual e infraestrutura de pesquisa da ICT', 'Ofício', 'DCTA', 'vigente', 'Ofício do DCTA sobre a possibilidade de ressarcimento pelo uso de capital intelectual e infraestrutura de pesquisa da ICT.', '2025-11-26'::date, 'Ressarcimento ICT', 'Ressarcimemto ICT.pdf'),
    ('Parecer 00197/2025/NPD&I/SCGP/CGU/AGU', 'Ressarcimento ICT — parecer do núcleo de PD&I', 'Parecer', 'AGU / SCGP', 'vigente', 'Parecer sobre ressarcimento pelo uso de capital intelectual e infraestrutura da ICT.', '2025-01-01'::date, 'Ressarcimento ICT', 'Ressarcimento ICT\Parecer n 001972025NPDISCGPCGUAGU.PDF'),
    ('RICA 21-99', 'Regimento Interno do IPEV (RICA 21-99)', 'Portaria', 'DCTA', 'vigente', 'Portaria DCTA/DDO nº 365/2025 aprova o Regimento Interno do Instituto de Pesquisas e Ensaios em Voo.', '2025-04-22'::date, 'Ressarcimento ICT', '077-BCA-ANEXO 1 -RICA 21-99 (DCTA).pdf'),
    ('Nota 00511/2025/COJAER/CGU/AGU', 'Indenização ao erário — pessoal militar', 'Nota', 'AGU / COJAER', 'vigente', 'Nota da COJAER (interessada SEFA).', '2025-01-01'::date, 'Ressarcimento ao Erário', 'Ressarcimemto ao Erário\Nota n 005112025COJAERCGUAGU.PDF'),
    ('Portaria Normativa AGU 090/2023', 'Portaria Normativa AGU nº 090/2023', 'Portaria', 'AGU', 'vigente', 'Cobrança e ressarcimento de créditos ao erário.', '2023-05-08'::date, 'Ressarcimento ao Erário', 'Ressarcimemto ao Erário\Portaria Normativa AGU n 090 de 08 de maio de 2023.PDF'),
    ('Despacho 00591/2025/COJAER/CGU/AGU', 'Tabela atualizada de teses uniformizadas pela CONJUR-MD', 'Despacho', 'AGU / COJAER', 'vigente', 'Despacho da COJAER.', '2025-01-01'::date, 'Teses CONJUR', 'Teses CONJUR\Despacho nº 00591 2025 COJAER CGU AGU.pdf'),
    ('Ofício 1439/COJAER/2231', 'Tabela atualizada de teses uniformizadas — COJAER à SEFA', 'Ofício', 'COJAER', 'vigente', 'Encaminha a tabela de teses da CONJUR-MD.', '2025-06-23'::date, 'Teses CONJUR', 'Teses CONJUR\Ofício nº 1439 COJAER 2231, da COJAER à SEFA.pdf'),
    ('Ofício 235/AJUR/2815', 'Tabela atualizada de teses uniformizadas — SEFA', 'Ofício', 'SEFA', 'vigente', 'Difunde a tabela de teses da CONJUR-MD.', '2025-06-25'::date, 'Teses CONJUR', 'Teses CONJUR\Ofício nº 235_AJUR_2815, de 25 jun.pdf'),
    ('Ofício 68/AJUR/9423', 'Tabela atualizada de teses uniformizadas — DCTA', 'Ofício', 'DCTA', 'vigente', 'Encaminha às OM do DCTA a tabela de teses.', '2025-06-26'::date, 'Teses CONJUR', 'Teses CONJUR\Tabela atualizada de Teses Uniformizadas pela CONJUR-MD.pdf'),
    ('Quadro de Teses Uniformizadas CONJUR-MD', 'Quadro de teses uniformizadas e análises relevantes', 'Outro', 'CONJUR-MD', 'vigente', 'Anexo do Ofício 68/AJUR/9423.', '2025-06-01'::date, 'Teses CONJUR', 'Teses CONJUR\Anexo.pdf'),
    ('Parecer 00334/2025/COJAER/CGU/AGU', 'União estável — parecer da COJAER', 'Parecer', 'AGU / COJAER', 'vigente', 'Parecer da COJAER (interessado COMGEP).', '2025-01-01'::date, 'União Estável', 'União Estável\Parecer n 003342025COJAERCGUAGU.pdf'),
    ('Roteiro Operacional - Bens Imóveis por Terceiros', 'Roteiro operacional — utilização de bens imóveis de uso especial da União por terceiros', 'Manual', 'SEFA', 'vigente', 'Roteiro da SEFA (2026).', '2026-01-01'::date, 'Utilização de Bens Imóveis', 'Utilização de Bens Imóveis\Roteiro Operacional - Utilizacao de Bens Imoveis de Uso Especial da Uniao por Terceiros.pdf')
  ) as v(code, title, norm_type, issuing_body, status, summary, published_at, category, file_path)
  on conflict (organization_id, code) do update
    set category = coalesce(public.legislations.category, excluded.category),
        file_path = coalesce(public.legislations.file_path, excluded.file_path);
end $$;
