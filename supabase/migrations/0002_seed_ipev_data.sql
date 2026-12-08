-- ============================================================================
-- SACI — Seed Completo do IPEV (Extraído dos anexos reais da ACI/IPEV)
-- Idempotente para execucao segura no projeto tgastymzihsiujmykmkc
-- ============================================================================

do $$
declare
  v_org_id bigint;
  v_leg_id bigint;
  v_sub_id bigint;
  v_doc_id bigint;
  v_risk_id bigint;
  v_plan_id bigint;
begin

  insert into public.organizations (sigla, nome, ods, cidade, uf, invite_code)
  values ('IPEV', 'Instituto de Pesquisas e Ensaios em Voo', 'DCTA', 'São José dos Campos', 'SP', 'IPEV-ACI-2026')
  on conflict (sigla) do update set nome = excluded.nome
  returning id into v_org_id;


  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'ACI', 'Assessoria de Controle Interno', 'aci.ipev@fab.mil.br', '6221')
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'CFO-R', 'Seção de Registro e Patrimônio (BMP)', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'CFO-X', 'Seção de Almoxarifado e Material de Consumo', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'CFO-C', 'Seção de Orçamento, Licitações e Contratos', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'CFO-F', 'Seção de Finanças', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'EAD-RH', 'Seção de Recursos Humanos (Pessoal Militar e Civil)', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'EAD-I', 'Seção de Infraestrutura, Obras e Telecomunicações', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'CTI', 'Seção de Tecnologia da Informação', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'EPD', 'Divisão de Pesquisa e Desenvolvimento', 'preisighemvpv@fab.mil.br', '3477')
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'ESM-S', 'Material Aeronáutico em Estoque', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'ESM-MAA', 'Material Bélico / Armamento Aéreo (ESM-SSA)', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'CGPLS', 'Coordenação de Gestão de Logística / Energia Elétrica', NULL, NULL)
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'EEV', 'Divisão de Ensaios em Voo', 'zanettejvz@fab.mil.br', '7958')
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'EFEV', 'Escola de Formação em Ensaios em Voo', 'netoazn@fab.mil.br', '4066')
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.sectors (organization_id, sigla, nome, email, ramal)
  values (v_org_id, 'SMA', 'Seção de Medicina Aeroespacial / Saúde', 'fonsecaafm@fab.mil.br', '7800')
  on conflict (organization_id, sigla) do update set nome = excluded.nome;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-01-01'::date, 'Confraternização Universal', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-02-16'::date, 'Carnaval (Segunda-feira)', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-02-17'::date, 'Carnaval (Terça-feira)', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-03-19'::date, 'Dia de São José (Padroeiro de SJC)', 'municipal')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-04-03'::date, 'Paixão de Cristo (Sexta-feira Santa)', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-04-21'::date, 'Tiradentes', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-05-01'::date, 'Dia do Trabalhador', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-06-04'::date, 'Corpus Christi', 'municipal')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-07-09'::date, 'Revolução Constitucionalista de 1932', 'estadual')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-07-27'::date, 'Aniversário de São José dos Campos', 'municipal')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-09-07'::date, 'Independência do Brasil', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-10-12'::date, 'Nossa Senhora Aparecida', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-11-02'::date, 'Finados', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-11-15'::date, 'Proclamação da República', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-11-20'::date, 'Dia Nacional de Zumbi e da Consciência Negra', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2026-12-25'::date, 'Natal', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-01-01'::date, 'Confraternização Universal', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-02-08'::date, 'Carnaval (Segunda-feira)', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-02-09'::date, 'Carnaval (Terça-feira)', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-03-19'::date, 'Dia de São José (Padroeiro de SJC)', 'municipal')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-03-26'::date, 'Paixão de Cristo (Sexta-feira Santa)', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-04-21'::date, 'Tiradentes', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-05-01'::date, 'Dia do Trabalhador', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-05-27'::date, 'Corpus Christi', 'municipal')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-07-09'::date, 'Revolução Constitucionalista de 1932', 'estadual')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-07-27'::date, 'Aniversário de São José dos Campos', 'municipal')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-09-07'::date, 'Independência do Brasil', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-10-12'::date, 'Nossa Senhora Aparecida', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-11-02'::date, 'Finados', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-11-15'::date, 'Proclamação da República', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-11-20'::date, 'Dia Nacional de Zumbi e da Consciência Negra', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.holidays (organization_id, holiday_date, name, scope)
  values (v_org_id, '2027-12-25'::date, 'Natal', 'nacional')
  on conflict (organization_id, holiday_date) do nothing;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'ICA 179-1', 'Atividades de Controle Interno no Comando da Aeronáutica', 'ICA', 'CENCIAR / SEFA', 'vigente', 'Norma matriz das atribuições da ACI: EAFP, itens financeiros, calendário administrativo, comissões de inventário, alterações patrimoniais (BMP) e anexos mensais de prestação de contas (Anexos A a AA).')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'MCA 172-3', 'Manual de Administração Financeira, Contabilidade e Auditoria (Módulo 13)', 'MCA', 'SEFA / DIREF', 'vigente', 'Disciplina demonstrativos de conciliação patrimonial e financeira (Anexos 13A, 13C, 13D, 13E, 13F, 13K, 13L, 13N, 13O, 7C), DGC e atualização do rol de agentes no SIAFI.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'MCA 172-4', 'Manual Eletrônico de Administração da Aeronáutica — RADA-e (Módulo 15)', 'MCA', 'SEFA', 'vigente', 'Manual de execução do RADA-e, substituindo modelos anteriores como o Anexo N (consumo por conta corrente, item 15.1.3.1 b) e Anexos H e I do Módulo 9.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'RADA-e (Portaria 25/GC3/2021)', 'Regulamento de Administração da Aeronáutica na Forma Eletrônica', 'RADA', 'COMAER / GC3', 'vigente', 'Aprovado pela Portaria nº 25/GC3, de 21 de janeiro de 2021. Fundamenta convocações de Prestação de Contas Mensal (item 4) e atribuições dos Agentes da Administração.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'ICA 79-1', 'Visita de Inspeção Interna no Comando da Aeronáutica', 'ICA', 'CENCIAR', 'vigente', 'Regula o planejamento, nomeação de comissão, auditoria interna, relatório, publicação da solução do Dirigente Máximo e remessa ao ODS.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'ICA 174-3', 'Controle de Procedimentos de Ressarcimento ao Erário (Anexo G)', 'ICA', 'SEFA / CENCIAR', 'vigente', 'Estabelece o controle e remessa mensal até o 10º dia útil ao CENCIAR quando houver processo de ressarcimento ao erário em andamento.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'MCA 174-3', 'Manual de Acompanhamento de Processos Administrativos de Gestão (PAG)', 'MCA', 'SEFA', 'vigente', 'Define o Mapa de Acompanhamento dos PAG (Anexo G) sob gestão administrativa e controle pela ACI.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'MCA 177-2', 'Manual de Pessoal — Módulo 12 (Reinclusão por Decisão Judicial)', 'MCA', 'DIRAP / SDPP', 'vigente', 'Item 12.2.2 regula o Relatório de Reinclusão de Militares e Servidores Civis por Decisão Judicial (meses pares até dia 5).')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'Lei 12.813/2013', 'Lei de Conflito de Interesses no Poder Executivo Federal', 'Lei', 'Presidência da República', 'vigente', 'Regula situações que configuram conflito de interesses entre atividade privada e cargo público e veda fiscalização contratual com vínculo societário até 3º grau.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'Decreto 10.889/2021', 'Regulamentação sobre Recebimento de Presentes e Hospitalidades', 'Decreto', 'Presidência da República', 'vigente', 'Dispõe sobre a vedação e tratamento de presentes e vantagens recebidos por agentes públicos de quem possua interesse em decisões da administração.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'DCA 160-1', 'Diretriz para Prevenção ao Uso Indevido de Substâncias Psicoativas (PVV-ATS)', 'Outro', 'COMAER / DIRSA', 'vigente', 'Prevê indicadores e ações preventivas e de acolhimento vinculadas ao programa PVV-ATS no âmbito da Gestão de Riscos de Integridade.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'Ofício 364/SSAU/6084', 'Envio de Demonstrativos da Prestação de Contas Mensal ao GAP-SJ', 'Ofício', 'GAP-SJ / SSAU', 'vigente', 'De 27/06/2024. Determina envio até o 3º dia útil via subprocesso no SILOMS dos Anexos 7C, Q, R, 13O, 13K, N, 13L e B.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'MD 558/GAP-SJ/19904', 'Remessa de Contratos e Encargos Individuais à SDCON/GAP-SJ', 'MD', 'GAP-SJ / SDCON', 'vigente', 'De 22/09/2017. Determina envio mensal por e-mail do Anexo J (Contratos) e Anexo E (Encargos Individuais) até o 2º dia útil.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'MD 42/SCPA_SSAU/856', 'Controle de Capacitações ao ACI do GAP-SJ', 'MD', 'GAP-SJ / SSAU', 'vigente', 'Complementada pela MD 782/SSAU/11339 (10/07/2018). Determina envio do Controle de Capacitações pela EAD-RHT com cópia à ACI até o 2º dia útil.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'Ofício 203/SCCO/13185', 'Acompanhamento Trimestral de Execução dos Convênios Vigentes', 'Ofício', 'DCTA / SCCO', 'vigente', 'SIGAD 93662. Determina acompanhamento trimestral dos convênios vigentes junto ao Gestor de Convênios (EPD) além do Anexo L mensal.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.legislations (organization_id, code, title, norm_type, issuing_body, status, summary)
  values (v_org_id, 'FAX 3/SCCO/292', 'Envio de Controle de Ressarcimento ao Erário ao CENCIAR', 'FAX', 'DCTA / SCCO', 'vigente', 'De 09/01/2019. Orienta confirmação mensal até o 10º dia útil pela EAD-RH com cópia ao ACI quando houver processo ativo.')
  on conflict (organization_id, code) do update set title = excluded.title, summary = excluded.summary;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Extrato de Alterações Financeiras de Pessoal (EAFP)', 'Pessoal e Financeiro', 'Verificação periódica das alterações financeiras do efetivo no Portal da OM e NGI.', array['EAFP','financeiro','pessoal','boletim']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Itens de Boletim de Natureza Financeira', 'Pessoal e Financeiro', 'Análise semanal e aprovação de itens financeiros no SIGPES (Portal da OM) após conferência da equipe ACI.', array['boletim','SIGPES','itens financeiros']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Calendário Administrativo e GPAER', 'Governança', 'Elaboração do Calendário Administrativo da OM, acompanhamento do cumprimento pelos setores e lançamento mensal no GPAER.', array['GPAER','calendário','gestão']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Comissões de Inventário Analítico', 'Inventários e Patrimônio', 'Coordenação anual com EAD-RH, CFO-R, CFO-X, ESM-S e ESM-MAA para nomeação de comissões, portaria em BI, relatório e arquivamento no SILOMS.', array['inventário','comissão','BMP','almoxarifado']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Alterações Patrimoniais de Bens Móveis Permanentes (BMP)', 'Inventários e Patrimônio', 'Acompanhamento das variações patrimoniais, conferência anual, desfazimento e Projeto Reutilizar junto à CFO-R.', array['BMP','patrimônio','desfazimento','reutilizar']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Prestação de Contas Mensal (PCM) e Anexos', 'Contas e Finanças', 'Abertura de subprocessos no SILOMS, recebimento dos 34 anexos dos setores, convocação e realização da reunião mensal, ata e autuação.', array['PCM','prestação de contas','SILOMS','anexos']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Demonstrativo Geral de Custos (DGC)', 'Contas e Finanças', 'Extração do DGC no Tesouro Gerencial, assinatura no SILOMS, envio ao DCTA e submissão no AEC-SEFA (SUCONT/DIREF) entre os dias 8 e 15.', array['DGC','Tesouro Gerencial','AEC-SEFA','DIREF']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Rol de Agentes da Administração e Substitutos', 'Governança', 'Atualização do rol no SIAFI HOD sempre que houver dispensa/substituição e revisões programadas em janeiro, maio e novembro.', array['SIAFI','agentes','Anexo B','substitutos']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Contratos Administrativos e Conflito de Interesses', 'Contratos e Integridade', 'Assessoramento na celebração de contratos, exigência da Declaração de Isenção de Conflito de Interesses, vigência e envio do Anexo J até 2º dia útil.', array['contratos','conflito de interesses','Anexo J','fiscal']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Comissionamento e Gratificação de Representação (GRAT REP)', 'Pessoal e Financeiro', 'Conferência de portarias de abertura/encerramento (motivos 4286, 2168, 2169), prazo <= 90 dias e fluxo IPEV-DCTA de GRAT REP.', array['comissionamento','GRAT REP','PCDP','OS']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Visita de Inspeção Interna', 'Auditoria e Inspeção', 'Criação da comissão antes da Visita Técnica, auditoria interna, solução do Dirigente Máximo e remessa ao DCTA.', array['inspeção','auditoria','ICA 79-1']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Integridade, Recebimento de Presentes e Assédio', 'Integridade', 'Prevenção de conflitos de interesses, proibição de presentes de terceiros, canal de denúncias e prevenção ao uso de substâncias psicoativas (PVV-ATS).', array['integridade','presentes','ética','PVV-ATS']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  insert into public.subjects (organization_id, name, category, summary, tags)
  values (v_org_id, 'Ressarcimento ao Erário, Convênios e Reinclusão Judicial', 'Prazos Especiais', 'Controles específicos enviados mensalmente ou bimestralmente a CENCIAR, DCTA e GAP-SJ com cópia à ACI.', array['ressarcimento','convênios','reinclusão','Anexo L']::text[])
  on conflict (organization_id, name) do update set summary = excluded.summary, tags = excluded.tags;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Extrato de Alterações Financeiras de Pessoal (EAFP)';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Item 3.4, Letra h', 'Mensal / Contínuo', 'Conferir alterações financeiras do efetivo no Portal da OM.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Itens de Boletim de Natureza Financeira';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Item 3.4, Letra g', 'Semanal / Diário no Portal OM', 'Aprovar itens financeiros no SIGPES somente após conferência da equipe ACI.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Calendário Administrativo e GPAER';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Item 3.4, Letra n', 'Mensal (prazo CPS)', 'Cobrar setores no GPAER e lançar percentuais da ACI e Gestão de Riscos.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Comissões de Inventário Analítico';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Item 5.3, Letra b', 'Anual', 'Coordenar portarias em BI, acompanhamento de impropriedades e arquivamento no SILOMS (P-ACI-14).')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Alterações Patrimoniais de Bens Móveis Permanentes (BMP)';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Item 5.7.2.4', '2 dias úteis', 'Registrar e acompanhar alterações patrimoniais de BMP junto à CFO-R.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Alterações Patrimoniais de Bens Móveis Permanentes (BMP)';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'RADA-e (Portaria 25/GC3/2021)';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Manual de Patrimônio', 'Anual / Contínuo', 'Regula conferência, desfazimento (Termo de Exame) e Projeto Reutilizar (P-ACI-11 a 13).')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Prestação de Contas Mensal (PCM) e Anexos';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'RADA-e (Portaria 25/GC3/2021)';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Item 4 do Manual Eletrônico', 'Mensal (D-7 du a D+7 du)', 'Base legal citada na convocação da Reunião de Prestação de Contas (motivo 7496).')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Prestação de Contas Mensal (PCM) e Anexos';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Módulo 13 (Anexos 13A a 13O e 7C)', 'Até 2º / 3º dia útil', 'Abertura de subprocesso no antepenúltimo dia útil; envio ao OD até 2º dia útil.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Prestação de Contas Mensal (PCM) e Anexos';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-4';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Módulo 15 (item 15.1.3.1 b)', 'Até 3º dia útil', 'Anexo N substitui o Anexo EE para demonstrativo de material de consumo por conta corrente.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Prestação de Contas Mensal (PCM) e Anexos';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'Ofício 364/SSAU/6084';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Subprocesso único para SSAU/GAP-SJ', 'Até 3º dia útil', 'Enviar via SILOMS os Anexos 7C, Q, R, 13O, 13K, N, 13L e B.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Prestação de Contas Mensal (PCM) e Anexos';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 174-3';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Anexo G — Mapa dos PAG', 'Mensal', 'Acompanhamento dos Processos Administrativos de Gestão pela EAD-RH/ACI.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Demonstrativo Geral de Custos (DGC)';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Módulo 13 — PCASP 26', 'Entre os dias 8 e 15 (e envio ao DCTA)', 'Extrair PDF no TG sem Expandir página, assinar no SILOMS e enviar via AEC-SEFA.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Rol de Agentes da Administração e Substitutos';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Manual G — Módulo 13', 'Mensal e Jan / Mai / Nov', 'Atualizar no SIAFI HOD sempre que houver substituição/dispensa (P-ACI-05).')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Rol de Agentes da Administração e Substitutos';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Anexos A, B, C, D e E', 'Até 2º / 3º dia útil', 'Anexo B vai ao GAP-SJ até 3º du; Anexo E (Encargos Individuais) até 2º du.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Contratos Administrativos e Conflito de Interesses';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MD 558/GAP-SJ/19904';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Envio à SDCON/GAP-SJ', 'Até 2º dia útil', 'Enviar Anexo J (CFO-F) e Anexo E (EAD-RH) para contratos.gapsj@fab.mil.br.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Contratos Administrativos e Conflito de Interesses';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'Lei 12.813/2013';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Arts. 5º e 6º (Conflito de Interesses)', 'Prévia à designação do Fiscal', 'Proíbe fiscalização de contrato com parente até 3º grau no quadro societário; exige Declaração de Isenção.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Comissionamento e Gratificação de Representação (GRAT REP)';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Fluxo P-ACI-08 e P-ACI-09', 'Sob demanda', 'Conferir cômputo de dias (<=90d), motivos BI 4286/2168/2169 e tramitação IPEV-DCTA.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Visita de Inspeção Interna';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 79-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Rito de Inspeção Interna', 'Anual (antes da Visita Técnica)', 'Abrir e-PAG, cadastrar comissão no SILOMS, publicar solução do Dirigente e enviar ao DCTA.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Integridade, Recebimento de Presentes e Assédio';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'Decreto 10.889/2021';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Recebimento de Presentes e Vantagens', 'Contínuo / Campanha 2027', 'Divulgar orientações ao efetivo e coibir recebimento de presentes de terceiros interessados.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Integridade, Recebimento de Presentes e Assédio';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'DCA 160-1';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Programa PVV-ATS', 'Anual / Contínuo', 'Ações preventivas e acolhimento referentes a substâncias psicoativas.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Ressarcimento ao Erário, Convênios e Reinclusão Judicial';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 174-3';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Anexo G + FAX 3/SCCO/292', 'Até 10º dia útil (se houver processo)', 'Confirmar envio ao CENCIAR pela EAD-RH com cópia ao ACI.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Ressarcimento ao Erário, Convênios e Reinclusão Judicial';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'Ofício 203/SCCO/13185';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Anexo L e Execução de Convênios', 'Mensal (10º du) / Trimestral (Nov)', 'Anexo L ao SCPL-DCTA mensalmente; acompanhamento trimestral com EPD.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Ressarcimento ao Erário, Convênios e Reinclusão Judicial';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 177-2';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Item 12.2.2 do Módulo 12', 'Até dia 5 de cada mês par', 'Confirmar envio do Relatório de Reinclusão Judicial ao GAP-SJ pela EAD-RH.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  select id into v_sub_id from public.subjects where organization_id = v_org_id and name = 'Calendário Administrativo e GPAER';
  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MD 42/SCPA_SSAU/856';
  if v_sub_id is not null and v_leg_id is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_sub_id, v_leg_id, 'Controle de Capacitações (+ MD 782/SSAU)', 'Até 2º dia útil', 'Confirmar envio pela EAD-RHT ao ACI do GAP-SJ com cópia ao ACI do IPEV.')
    on conflict (subject_id, legislation_id, article_reference) do update
      set deadline_rule = excluded.deadline_rule, practical_notes = excluded.practical_notes;
  end if;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 1, 'IPEV', NULL, NULL, 'ANEXO 13A - Demonstrativo de Conciliação de Bens Móveis Permanentes (BMP), de Uso Duradouro e de Depreciação Acumulada', 'MCA 172-3', 'CFO-R', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 1 and title = 'ANEXO 13A - Demonstrativo de Conciliação de Bens Móveis Permanentes (BMP), de Uso Duradouro e de Depreciação Acumulada'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 1 and title = 'ANEXO 13A - Demonstrativo de Conciliação de Bens Móveis Permanentes (BMP), de Uso Duradouro e de Depreciação Acumulada' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 2, 'IPEV', NULL, NULL, 'ANEXO 13C - Demonstrativo de Conciliação de Bens de Estoque (Consumo)', 'MCA 172-3', 'ESM-MAA', 'Mapa de Movimentação'
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 2 and title = 'ANEXO 13C - Demonstrativo de Conciliação de Bens de Estoque (Consumo)'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 2 and title = 'ANEXO 13C - Demonstrativo de Conciliação de Bens de Estoque (Consumo)' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 3, 'IPEV', NULL, NULL, 'ANEXO 13C - Demonstrativo de Conciliação de Bens de Estoque (Consumo)', 'MCA 172-3', 'ESM-S', 'Mapa de Movimentação'
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 3 and title = 'ANEXO 13C - Demonstrativo de Conciliação de Bens de Estoque (Consumo)'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 3 and title = 'ANEXO 13C - Demonstrativo de Conciliação de Bens de Estoque (Consumo)' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 4, 'IPEV', NULL, NULL, 'ANEXO 13D - Demonstrativo Sintético da Execução de Restos a Pagar não Processados', 'MCA 172-3', 'CFO-X', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 4 and title = 'ANEXO 13D - Demonstrativo Sintético da Execução de Restos a Pagar não Processados'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 4 and title = 'ANEXO 13D - Demonstrativo Sintético da Execução de Restos a Pagar não Processados' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 5, 'IPEV', NULL, NULL, 'ANEXO 13E - Demonstrativo Sintético da Execução de Restos a Pagar Processados', 'MCA 172-3', 'CFO-X', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 5 and title = 'ANEXO 13E - Demonstrativo Sintético da Execução de Restos a Pagar Processados'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 5 and title = 'ANEXO 13E - Demonstrativo Sintético da Execução de Restos a Pagar Processados' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 6, 'IPEV', NULL, NULL, 'ANEXO 13F - Demonstrativo Sintético da Execução Orçamentária', 'MCA 172-3', 'CFO-C', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 6 and title = 'ANEXO 13F - Demonstrativo Sintético da Execução Orçamentária'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 6 and title = 'ANEXO 13F - Demonstrativo Sintético da Execução Orçamentária' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 7, 'GAP', '3º dia útil', 3, 'ANEXO 13K / Anexo O - Demonstrativo Consolidado de Material de Consumo por Setor de Almoxarifado', 'MCA 172-3', 'CFO-X', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 7 and title = 'ANEXO 13K / Anexo O - Demonstrativo Consolidado de Material de Consumo por Setor de Almoxarifado'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 7 and title = 'ANEXO 13K / Anexo O - Demonstrativo Consolidado de Material de Consumo por Setor de Almoxarifado' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 8, 'IPEV', NULL, NULL, 'ANEXO 13N - Demonstrativo Sintético da Movimentação dos Bens Móveis Permanentes', 'MCA 172-3', 'CFO-R', 'Mapa de Movimentação'
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 8 and title = 'ANEXO 13N - Demonstrativo Sintético da Movimentação dos Bens Móveis Permanentes'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 8 and title = 'ANEXO 13N - Demonstrativo Sintético da Movimentação dos Bens Móveis Permanentes' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 9, 'GAP', '3º dia útil', 3, 'Anexo 13O - Controle de Processos de Suprimento de Fundos', 'MCA 172-3', 'CFO-F', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 9 and title = 'Anexo 13O - Controle de Processos de Suprimento de Fundos'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 9 and title = 'Anexo 13O - Controle de Processos de Suprimento de Fundos' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 10, 'GAP', '3º dia útil', 3, 'Anexo 7C - Obras em Andamento', 'MCA 172-3', 'EAD-I', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 10 and title = 'Anexo 7C - Obras em Andamento'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 10 and title = 'Anexo 7C - Obras em Andamento' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 11, 'IPEV', NULL, NULL, 'Anexo A – Cargos Regimentais', 'ICA 179-1', 'CFO-R', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 11 and title = 'Anexo A – Cargos Regimentais'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 11 and title = 'Anexo A – Cargos Regimentais' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 12, 'GAP', '3º dia útil', 3, 'Anexo B – Agentes da Administração', 'ICA 179-1', 'CFO-R', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 12 and title = 'Anexo B – Agentes da Administração'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 12 and title = 'Anexo B – Agentes da Administração' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 13, 'IPEV', NULL, NULL, 'Anexo C – Delegações de Competência', 'ICA 179-1', 'EAD-RH', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 13 and title = 'Anexo C – Delegações de Competência'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 13 and title = 'Anexo C – Delegações de Competência' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 14, 'IPEV', NULL, NULL, 'Anexo D – Comissões em Atividade', 'ICA 179-1', 'EAD-RH', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 14 and title = 'Anexo D – Comissões em Atividade'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 14 and title = 'Anexo D – Comissões em Atividade' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 15, 'GAP', '2º dia útil', 2, 'Anexo E – Encargos Individuais', 'ICA 179-1', 'EAD-RH', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 15 and title = 'Anexo E – Encargos Individuais'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 15 and title = 'Anexo E – Encargos Individuais' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 16, 'IPEV', NULL, NULL, 'Anexo G - Controle sobre os Processos Administrativos de Gestão', 'ICA 179-1', 'CFO-C', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 16 and title = 'Anexo G - Controle sobre os Processos Administrativos de Gestão'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 16 and title = 'Anexo G - Controle sobre os Processos Administrativos de Gestão' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 17, 'IPEV', NULL, NULL, 'Anexo G - Mapa de Acompanhamento dos PAG (MCA 174-3)', 'ICA 179-1', 'EAD-RH', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 17 and title = 'Anexo G - Mapa de Acompanhamento dos PAG (MCA 174-3)'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 17 and title = 'Anexo G - Mapa de Acompanhamento dos PAG (MCA 174-3)' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 18, 'IPEV', NULL, NULL, 'Anexo H – Créditos Disponíveis', 'ICA 179-1', 'CFO-C', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 18 and title = 'Anexo H – Créditos Disponíveis'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 18 and title = 'Anexo H – Créditos Disponíveis' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 19, 'IPEV', NULL, NULL, 'Anexo HH - Controle sobre Licenças', 'ICA 179-1', 'CTI', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 19 and title = 'Anexo HH - Controle sobre Licenças'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 19 and title = 'Anexo HH - Controle sobre Licenças' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 20, 'IPEV', NULL, NULL, 'Anexo I – Aquisições e Contratações', 'ICA 179-1', 'CFO-C', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 20 and title = 'Anexo I – Aquisições e Contratações'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 20 and title = 'Anexo I – Aquisições e Contratações' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 21, 'GAP', '2º dia útil', 2, 'Anexo J – Contratos Administrativos', 'ICA 179-1', 'CFO-F', 'Risco Contratual'
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 21 and title = 'Anexo J – Contratos Administrativos'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 21 and title = 'Anexo J – Contratos Administrativos' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 22, 'IPEV', NULL, NULL, 'Anexo K - Contratos Administrativos de Receitas', 'ICA 179-1', 'CFO-F', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 22 and title = 'Anexo K - Contratos Administrativos de Receitas'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 22 and title = 'Anexo K - Contratos Administrativos de Receitas' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 23, 'IPEV', NULL, NULL, 'Anexo L - Instrumentos de Parceria', 'ICA 179-1', 'EPD', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 23 and title = 'Anexo L - Instrumentos de Parceria'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 23 and title = 'Anexo L - Instrumentos de Parceria' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 24, 'GAP', '3º dia útil', 3, 'Anexo P- Receitas', 'ICA 179-1', 'CFO-F', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 24 and title = 'Anexo P- Receitas'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 24 and title = 'Anexo P- Receitas' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 25, 'GAP', '3º dia útil', 3, 'Anexo Q - Receitas Oriundas de Cessão de Uso a Título Oneroso', 'ICA 179-1', 'CFO-F', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 25 and title = 'Anexo Q - Receitas Oriundas de Cessão de Uso a Título Oneroso'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 25 and title = 'Anexo Q - Receitas Oriundas de Cessão de Uso a Título Oneroso' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 26, 'GAP', '3º dia útil', 3, 'Anexo R - Demonstrativo de Receitas Arrecadadas', 'ICA 179-1', 'CFO-F', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 26 and title = 'Anexo R - Demonstrativo de Receitas Arrecadadas'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 26 and title = 'Anexo R - Demonstrativo de Receitas Arrecadadas' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 27, 'IPEV', NULL, NULL, 'Anexo S - Demonstrativo Consolidado de Receitas Arrecadadas', 'ICA 179-1', 'CFO-F', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 27 and title = 'Anexo S - Demonstrativo Consolidado de Receitas Arrecadadas'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 27 and title = 'Anexo S - Demonstrativo Consolidado de Receitas Arrecadadas' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 28, 'IPEV', NULL, NULL, 'Anexo T – Controle sobre variações patrimoniais da conta-corrente', 'ICA 179-1', 'CFO-R', 'Mapa de Movimentação'
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 28 and title = 'Anexo T – Controle sobre variações patrimoniais da conta-corrente'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 28 and title = 'Anexo T – Controle sobre variações patrimoniais da conta-corrente' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 29, 'IPEV', NULL, NULL, 'Anexo U- Controle Sobre as Disponibilidades das Fontes de Recursos Próprios/Fontes 500 e 600', 'ICA 179-1', 'CFO-F', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 29 and title = 'Anexo U- Controle Sobre as Disponibilidades das Fontes de Recursos Próprios/Fontes 500 e 600'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 29 and title = 'Anexo U- Controle Sobre as Disponibilidades das Fontes de Recursos Próprios/Fontes 500 e 600' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 30, 'IPEV', NULL, NULL, 'Anexo V – Dispêndios com Energia Elétrica', 'ICA 179-1', 'CGPLS', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 30 and title = 'Anexo V – Dispêndios com Energia Elétrica'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 30 and title = 'Anexo V – Dispêndios com Energia Elétrica' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 31, 'IPEV', NULL, NULL, 'Anexo W - Representação gráfica dos consumos e dos dispêndios com energia elétrica', 'ICA 179-1', 'CGPLS', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 31 and title = 'Anexo W - Representação gráfica dos consumos e dos dispêndios com energia elétrica'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 31 and title = 'Anexo W - Representação gráfica dos consumos e dos dispêndios com energia elétrica' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 32, 'IPEV', NULL, NULL, 'Anexo Z- Dispêndios com Telecomunicações', 'ICA 179-1', 'EAD-I', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 32 and title = 'Anexo Z- Dispêndios com Telecomunicações'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 32 and title = 'Anexo Z- Dispêndios com Telecomunicações' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 33, 'IPEV', NULL, NULL, 'Anexo AA - Representação Gráfica dos Consumos e dos Dispêndios por Linha Telefônica', 'ICA 179-1', 'EAD-I', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 33 and title = 'Anexo AA - Representação Gráfica dos Consumos e dos Dispêndios por Linha Telefônica'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 33 and title = 'Anexo AA - Representação Gráfica dos Consumos e dos Dispêndios por Linha Telefônica' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_documents (organization_id, sort_order, destination, deadline_label, deadline_business_day, title, legislation_code, sector_sigla, notes)
  select v_org_id, 34, 'DIREF', '10º dia', 10, 'DGC', 'MCA 172-3', 'ACI', NULL
  where not exists (
    select 1 from public.pcm_documents where organization_id = v_org_id and sort_order = 34 and title = 'DGC'
  );
  select id into v_doc_id from public.pcm_documents where organization_id = v_org_id and sort_order = 34 and title = 'DGC' limit 1;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 1, 'ok', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 2, 'recebido', 'Em processamento / assinalado com * na planilha')
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 3, 'recebido', 'Em processamento / assinalado com * na planilha')
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 4, 'recebido', 'Em processamento / assinalado com * na planilha')
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 5, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 6, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 7, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 8, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 9, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 10, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 11, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.pcm_monthly_status (organization_id, document_id, year, month, status, notes)
  values (v_org_id, v_doc_id, 2026, 12, 'pendente', NULL)
  on conflict (document_id, year, month) do nothing;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-01', 'ACESSO AOS SISTEMAS', 'Sistemas e Rotinas', 'Diário / Semanal / Mensal', '1 – Acessar os sistemas computacionais, diariamente, para providenciar as soluções conforme abaixo:', '[{"order": 1, "text": "1 – Acessar os sistemas computacionais, diariamente, para providenciar as soluções conforme abaixo:"}, {"order": 2, "text": "GPAER:"}, {"order": 3, "text": "a) lançar, mensalmente, os percentuais referentes a Assessoria de Controle Interno, incluindo Gestão de Riscos e atividades administrativas do calendário (seguir prazo dado pela CPS)."}, {"order": 4, "text": "b) Calendário Administrativo: Fiscalizar, por meio do GPAER, se todos os setores do IPEV estão cumprindo o Calendário Administrativo e alertá-los (via email) para o cumprimento, caso necessário."}, {"order": 5, "text": "SIGADAER:"}, {"order": 6, "text": "a) tomar ciência dos documentos da caixa de entrada e dos rascunhos recebidos; realizar a conferência das Portarias, checando se os enquadramentos nas respectivas legislações estão corretos; nas portarias de Comissionamento, verificar se os dias estão corretamente computados e se as referências documentais estão corretas; gerar respostas aos despachos, orientando os diversos setores; prestar assessoria ao Ordenador de Despesas nos assuntos pertinentes ao Controle Interno."}, {"order": 7, "text": "SILOMS (módulo Aquisição e Contratos):"}, {"order": 8, "text": "a) receber e conferir documentos, conforme legislações em vigor;"}, {"order": 9, "text": "b) gerar documentos e subprocessos pertinentes às atividades da ACI; e"}, {"order": 10, "text": "c) assinar os “Documentos para Assinatura” e “Documentos na Unidade”, inserindo-os na folha de Despachos ao Diretor."}, {"order": 11, "text": "c1) Documentos para assinatura (Faturas; DNR; Solicitações/Anulações de Empenho; TOD; etc...)"}, {"order": 12, "text": "c1.1- Acessar essa opção no SILOMS, Menu “Documentos/Documentos para Assinatura”, ajustando o perfil para “Controle Interno ou Auxiliar”, mantendo marcada a Check box “Exibir apenas documentos pendentes de assinatura do perfil” antes de clicar na lupa para efetuar as buscas."}, {"order": 13, "text": "OBS.: nessa opção do menu, os documentos já possuem um fluxo definido pelo sistema, sendo direcionados automaticamente para o próximo agente da administração, logo após a assinatura;"}, {"order": 14, "text": "c1.2- Após a busca, caso exista algum documento para assinatura, efetuar a conferência das peças, marcar e assinar. Automaticamente, os documentos seguirão o fluxo, não havendo necessidade de encaminhamento."}, {"order": 15, "text": "c2) Documentos na Unidade (Memória de Cálculo; GMM; RME; TTAC/TEC/TAC; DNR; PAM/S; Importações; Prestações de Contas; Movimentações Mensais; Aditamentos; etc…)."}, {"order": 16, "text": "c2.1- Acessar essa opção no Menu “Documentos/Documentos na Unidade”, mantendo marcada a opção “Exibir apenas documentos pendentes de assinatura do perfil” antes de clicar na lupa para efetuar as buscas."}, {"order": 17, "text": "OBS.: nessa opção do menu os documentos já possuem fluxo definido pelo Gestor, sendo direcionados para o próximo agente da administração, logo após as seguintes ações: marcar/assinar e Avançar Subprocesso no fluxo."}, {"order": 18, "text": "C2.2- Selecionar na opção “Usar perfil”: Controle Interno ou Auxiliar."}, {"order": 19, "text": "C2.3- Após a busca, caso exista algum documento na unidade, efetuar a conferência das peças, marcar, assinar e avançar subprocesso no fluxo. Os subprocessos de Prestação de Contas (PC) do IPEV possuem apenas 01 elemento no fluxo, não podendo, portanto, serem avançados, enquanto que as PC da CFO-X, CFO-R, ESM-S e ESM-MAA dever ter os subprocessos avançados."}, {"order": 20, "text": "C2.4- Autuar/arquivar os subprocessos de PC (IPEV, CFO-R, CFO-X, ESM-S e ESM-MAA)."}, {"order": 21, "text": "ZIMBRA: receber e enviar as mensagens para atender necessidades da ACI. O e-mail do ACI é acessado pelos membros da Assessoria e possui o seguinte usuário institucional (credenciais sob guarda restrita da ACI)"}, {"order": 22, "text": "SIAFI: receber, analisar e providenciar as ações de acordo com o teor das mensagens. Tarefa exclusiva do ACI."}, {"order": 23, "text": "SIGPES (Portal OM): quando demandado, o ACI deverá acessar ao “Boletim”; logar novamente (CPF+senha); clicar em Gerenciar item/Analisar/Filtrar; selecionar somente os “Itens Financeiros”; e Aprovar (somente após a conferência da Equipe de Controle Interno)."}, {"order": 24, "text": "SCDP: receber, conferir as PCDP provenientes da CFO-F e inserir no Despacho para assinatura do Diretor."}, {"order": 25, "text": "NUVEM DO IPEV: Realizar a tarefas e eventos conforme calendário."}, {"order": 26, "text": "2 – Acessar o Portal da OM, semanalmente, para conferir os itens financeiros, referentes ao efetivo do IPEV."}, {"order": 27, "text": "3 – Acessar o SILOMS (Documentos na Unidade), semanalmente, para o gerenciamento dos Processos Administrativos de Gestão (e-PAG) e subprocessos abertos no IPEV."}, {"order": 28, "text": "Observação: desmarcar o “check box” Exibir somente documento em meu perfil."}, {"order": 29, "text": "4 – Acessar o SIAFI HOD para atualizar o rol dos Agentes da Administração quando houver substituição de gestores."}]'::jsonb, '[]'::jsonb, array['ICA 179-1','MCA 172-3']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-02', 'ENVIO DE DOCUMENTOS', 'Envio de Documentos', '2º, 3º e 10º dia útil / Mensal', '1– Enviar para à SDCON (Subdivisão de Contratos) do GAP-SJ pelo e-mail “contratos.gapsj@fab.mil.br”, o Anexo J (Contratos Administrativos gerado pela CFO-F) e o Anexo E (Encargos Individuais gerado pela EAD-RH), ambos previstos na ICA 179-1/20, até o 2º dia útil de cada mês, conforme MD 558/GAP-SJ/19904, de 22/09/17. 3576 Iris', '[{"order": 1, "text": "1– Enviar para à SDCON (Subdivisão de Contratos) do GAP-SJ pelo e-mail “contratos.gapsj@fab.mil.br”, o Anexo J (Contratos Administrativos gerado pela CFO-F) e o Anexo E (Encargos Individuais gerado pela EAD-RH), ambos previstos na ICA 179-1/20, até o 2º dia útil de cada mês, conforme MD 558/GAP-SJ/19904, de 22/09/17. 3576 Iris"}, {"order": 2, "text": "2– Confirmar se o “Controle de Capacitações” foi enviado ao ACI do GAP-SJ, pelo e-mail (tarcisiotnf@fab.mil.br), com cópia para o ACI do IPEV, até o 2º dia útil do mês, conforme previsto na MD 42/SCPA_SSAU/856, de 23/01/18 e MD 782/SSAU/11339, de 10/07/18. Esta tarefa é coordenada pela ACI e delegada à EAD-RHT."}, {"order": 3, "text": "3– Confirmar se, até o 2º dia útil de cada mês, as Prestações de Contas do Registro e do Almoxarifado foram enviadas ao GAP-SJ, por meio do SILOMS “Módulo Aquisição e Contratos”."}, {"order": 4, "text": "4– Enviar para a SSAU/SCPA/ACI, até o 3º dia útil de cada mês e por subprocesso no SILOMS, os anexos relacionados a seguir, conforme determinação contida no Ofício nº 364/SSAU/6084, de 27/06/2024."}, {"order": 5, "text": "Modelo de nome para o Subprocesso: “DEMONSTRATIVOS DA PRESTAÇÃO DE CONTAS DO IPEV REFERENTE AO MÊS DE XXXXX, PARA A SSAU/GAP-SJ “"}, {"order": 6, "text": "- Anexo 7C - “Demonstrativo Sintético das Obras em Andamento” (Mod 7, do MCA 172-3), gerado pela EAD-I;"}, {"order": 7, "text": "- Anexo Q - “Controle das Receitas Oriundas de Cessão de Uso a Título Oneroso de Bens Móveis da União” (ICA 179-1/2020 – mesmas informações do Anexo H do Módulo 9 do MCA 172-4 - Manual H RADA-e), gerado pela CFO-F;"}, {"order": 8, "text": "- Anexo R - “Controle das Receitas no Mês” (ICA 179-1/20 - mesmas informações do Anexo 13H do MCA 172-3 e do Anexo I do Módulo 9 do MCA 172-4 - Manual H RADA-e), gerado pela CFO-F;"}, {"order": 9, "text": "- Anexo 13O - “Controle sobre Suprimento de Fundos na UG” (Mod 13, do MCA 172-3), gerado pela CFO-F;"}, {"order": 10, "text": "- Anexo 13K - “Controle de Processos de Suprimento de Fundos” (Mod. 13, do MCA 172-3 - Demonstrativo Consolidado de Material de Consumo por Setor de Almoxarifado), gerado pela CFO-X;"}, {"order": 11, "text": "- Anexo N - “Demonstrativo Consolidado de Material de Consumo por Conta Corrente” (item 15.1.3.1 \"b\" do MCA 172-4 – substitui o Anexo EE da ICA 174-1), gerado pela CFO-X;"}, {"order": 12, "text": "- Anexo 13L - “Demonstrativo Sintético da Movimentação de Bens Imóveis” (Mod. 13, do MCA 172-3), gerado pela CFO-R; e"}, {"order": 13, "text": "- Anexo B - “Controle sobre os Agentes da Administração e Gestores da UG” (ICA 179-1/20), gerado pela CFO-R."}, {"order": 14, "text": "5 – Enviar, até o 10º dia útil de cada mês, os seguintes controles:"}, {"order": 15, "text": "a) Relatório Mensal de Acompanhamento Contratual, via SILOMS, para o GAP-SJ;"}, {"order": 16, "text": "b) Anexo L - “Controle de Convênios gerado pela EPD” - e-mail <scco@cta.br e scpl1@cta.br> para SCPL-DCTA."}, {"order": 17, "text": "OBS.: Confirmar se o acompanhamento da Execução dos Convênios Vigentes foi enviado conforme Ofício nº 203/SCCO/13185 (SIGAD 93662), trimestralmente (novembro) - Esta tarefa é coordenada pela ACI e delegada ao Gestor de Convênios (MJ CÂNDIDO)."}, {"order": 18, "text": "6 – Confirmar se, até o 10º dia útil de cada mês, o Anexo G da ICA 174-3/2018 - “Controle de Procedimentos de Ressarcimento ao Erário” - foi enviado ao CENCIAR, por e-mail <aace.cenciar@fab.mil.br>, com cópia para o ACI do IPEV, conforme FAX 3/SCCO/292, de 09/01/19. Esta tarefa foi delegada à EAD-RH e somente se faz necessária quando houver algum Processo de Ressarcimento ao Erário em andamento, coordenado pelas Assessorias Jurídica e de Controle Interno."}, {"order": 19, "text": "7– Confirmar se, até o dia 5 de cada mês par, o Relatório de Reinclusão de Militares e Servidores Civis por Decisão Judicial foi enviado ao GAP-SJ, através do e-mail <anapaulaapfsv@fab.mil.br> com cópia para o ACI do IPEV."}, {"order": 20, "text": "OBS.: Ver item 12.2.2, do Módulo 12 do MCA 177-2, da SDPP; MD nº 114/SSAFP/2368, de 25 Fev 2019 e e-mail “Efetivo Reincluído por Decisão Judicial”, de 25/07/19). Esta tarefa é coordenada pela ACI e delegada a EAD-RH."}]'::jsonb, '[{"label": "Nome padrão do Subprocesso SILOMS para SSAU/GAP-SJ (3º dia útil)", "text": "DEMONSTRATIVOS DA PRESTAÇÃO DE CONTAS DO IPEV REFERENTE AO MÊS DE [MÊS/ANO], PARA A SSAU/GAP-SJ"}]'::jsonb, array['ICA 179-1','MCA 172-3','MCA 172-4','ICA 174-3','MCA 177-2']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-03', 'RELATÓRIOS DO DEMONSTRATIVO GERAL DE CUSTOS (DGC)', 'Contas e Custos', 'Mensal (dias 8 a 15)', '1- Obtenção dos relatórios do DGC', '[{"order": 1, "text": "1- Obtenção dos relatórios do DGC"}, {"order": 2, "text": "a) Acessar a página do Tesouro Gerencial, via Gov.br ou Passkey:"}, {"order": 3, "text": "https://www.tesourogerencial.tesouro.gov.br/"}, {"order": 4, "text": "b) Na tela inicial clicar nas seguintes links, em ordem sequencial:"}, {"order": 5, "text": "- Relatórios Compartilhados;"}, {"order": 6, "text": "- Consultas Gerenciais;"}, {"order": 7, "text": "- Relatório de bancada dos órgãos superiores;"}, {"order": 8, "text": "- 52000 – Ministério de Defesa;"}, {"order": 9, "text": "- 52100 – COMAER;"}, {"order": 10, "text": "- UG COMAER;"}, {"order": 11, "text": "- Aplicativo eletrônico de contas;"}, {"order": 12, "text": "- Demonstrativo Gerencial de Custos – Atualizado (PCASP 26);"}, {"order": 13, "text": "- Selecionar OM e mês; e"}, {"order": 14, "text": "c) Clicar em exportar PDF, desabilitando a função “Expandir página”."}, {"order": 15, "text": "2- Inserção do Relatório DGC no SILOMS"}, {"order": 16, "text": "a) Após baixar o relatório do DGC na página do tesouro Gerencial, inseri-lo no subprocesso de prestação de contas mensal do SILOMS para assinatura do ACI e Ordenador de Despesas."}, {"order": 17, "text": "OBS.: após assinatura deverá ser enviado, via e-mail <scco4@cta.br> e <custos.dcta@cta.br>, para a Seção de Contabilidade de Custos do DCTA."}, {"order": 18, "text": "3- Envio do Relatório à SUCONT (Subdiretoria de Contabilidade da DIREF), via AEC/SEFA"}, {"order": 19, "text": "a) Enviar, entre os dias 8 e 15 de cada mês, o DGC, via sistema AEC-SEFA, no site da DIREF. O período de envio é variável e pode ser verificado no próprio AEC-SEFA."}, {"order": 20, "text": "b) Acessar ao link “ AEC-SEFA” da página da SEFA e acessar ao “Sistema Eletrônico de Contas” usuário: nome de guerra + iniciais; senha institucional pessoal"}, {"order": 21, "text": "c) No menu, localizado do lado esquerdo da tela, clicar em “enviar formulários” - “ Enviar DGC”."}, {"order": 22, "text": "d) Preencher o questionário, anexar o arquivo do relatório do DGC assinado e clicar em “enviar DGC”."}, {"order": 23, "text": "e) Solicitar ao Diretor, via Despacho, que o relatório seja encaminhado, via AEC-SEFA, à SUCONT."}]'::jsonb, '[]'::jsonb, array['MCA 172-3']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-04', 'PRESTAÇÃO DE CONTAS', 'Prestação de Contas', 'Mensal (D-7 a D+7)', '1 – Redigir “Ofício de Convocação” no SIGADAER', '[{"order": 1, "text": "1 – Redigir “Ofício de Convocação” no SIGADAER"}, {"order": 2, "text": "a) No SIGADAER, clique em “Redigir Documento”, depois escolha “Ofício (âmbito interno à OM)”"}, {"order": 3, "text": "b) Clique em “Ofício (âmbito interno à OM)”"}, {"order": 4, "text": "c) Campos a serem preenchidos no Ofício SIGADAER (não precisa preencher os outros):"}, {"order": 5, "text": "Do: Agente de Controle Interno"}, {"order": 6, "text": "Ao: Chefe da Divisão Administrativa"}, {"order": 7, "text": "Assunto: Convocação para Reunião dos Agentes da Administração de MM/202X"}, {"order": 8, "text": "d) Texto do Ofício: “Solicito publicar em Boletim Interno Ostensivo um item motivo “7496”, para Convocação de Reunião dos Agentes da Administração, para fins de prestação de contas mensal do IPEV, referente ao mês de MM de 202X, a ser realizada às XX:00 H do dia XX de MM de 202X.”"}, {"order": 9, "text": "OBS.: - O ofício deve ser assinado pelo ACI."}, {"order": 10, "text": "- O PAG a ser utilizado na Prestação de Contas é o próprio NUP do Ofício."}, {"order": 11, "text": "- Os Ofícios com a convocação para todas as reuniões do ano poderão ser confeccionados antecipadamente."}, {"order": 12, "text": "2 – Abrir os subprocessos no SILOMS para a Prestação de Contas até o antepenúltimo dia útil de cada mês de referência."}, {"order": 13, "text": "3 – Divulgar número do subprocesso aos Gestores."}, {"order": 14, "text": "4- Confeccionar item no SIGPES – Portal da OM"}, {"order": 15, "text": "a) Clicar na aba “Boletim”"}, {"order": 16, "text": "b) Clicar em “confecção de itens”"}, {"order": 17, "text": "c) Para item de convocação para prestação de contas, preencher os campos conforme abaixo (copie exatamente como está, inclusive a pontuação):"}, {"order": 18, "text": "- Número de Ordem: não preencher (deixe em branco)"}, {"order": 19, "text": "- Código do Motivo: 7496 (após inserir, clique em “enviar”)"}, {"order": 20, "text": "- Sigla da Organização: IPEV"}, {"order": 21, "text": "- Motivo da convocação: Prestação de Contas relativa ao mês de"}, {"order": 22, "text": "- Mês/ano: MM de 202X (mês e ano por extenso)"}, {"order": 23, "text": "- Texto livre: que será realizada no dia 7 de agosto de 2025 (quinta-feira), às 11 h, no Auditório do IPEV"}, {"order": 24, "text": "- Legislação em vigor: item 4 do Manual Eletrônico de Administração da Aeronáutica, do Regulamento de Administração da Aeronáutica, na forma eletrônica (RADA-e), aprovado pela Portaria nº 25/GC3, de 21 de janeiro de 2021"}, {"order": 25, "text": "- Texto livre: A Reunião será realizada, conforme Ofício nº 2/ACI, protocolo COMAER nº 67790.000341/2026-44, com a presença dos seguintes Agentes da Administração: Dirigente Máximo, Agente de Controle Interno, Gestor de Recursos Humanos, Gestor Patrimonial de Bens Móveis de Consumo, Gestor Patrimonial de Bens Móveis de Permanentes, Intangíveis e de Uso Duradouro, Gestor de Finanças e Fiscais de Contrato. O ACI receberá, até às 11h do dia 10 de março de 2026 (terça-feira), os arquivos eletrônicos referentes aos relatórios a serem apresentados."}, {"order": 26, "text": "d) Para item de Ata, preencher os campos com:"}, {"order": 27, "text": "- Código do Motivo: 8050 (após inserir, clique em “enviar”)"}, {"order": 28, "text": "- Texto da Ata de Prestação de Contas: copie o texto da Ata já aprovada no SIGADAER e cole no Bloco de Notas."}, {"order": 29, "text": "- Tire toda a formatação de mudança de linha existente, ou seja, coloque o texto todo na mesma linha (coloque o cursor no início do texto e use a sequência de teclas “end”, “del” e “espaço” até terminar o texto)."}, {"order": 30, "text": "- Copie o texto resultante para o campo “texto da ata de prestação de contas”, no SIGPES."}, {"order": 31, "text": "- Antes do início de cada item (I, II, III, IV etc), dê um enter, para mudar de linha, tomando o cuidado de SEMPRE DEIXAR UM ESPAÇO APÓS O FINAL DO TEXTO QUE NÃO MUDARÁ DE LINHA."}, {"order": 32, "text": "- Faça a mesma coisa em relação aos nomes, no final do texto."}, {"order": 33, "text": "5 – Receber, conferir, assinar e enviar a Prestação de Contas ao Ordenador de Despesas, até o 2º dia útil de cada mês. Os arquivos referentes à telefonia e ao consumo de energia serão inseridos quando recebidos do GAP-SJ;"}, {"order": 34, "text": "6 – Enviar a ATA da Reunião de Prestação de Contas para publicação em Boletim Interno, até o 2º dia útil, após a sua realização."}, {"order": 35, "text": "7 – Consolidar o processo da Prestação de Contas Mensal, parcialmente, até o 7º dia útil após a Reunião, quando será anexada a publicação referente à ATA."}, {"order": 36, "text": "8 – Planejar a Reunião de Prestação de Contas do IPEV, considerando o dia (D) como o definido para a sua realização, da seguinte forma:"}, {"order": 37, "text": "a) Enviar item de publicação da convocação para Reunião da Prestação de Contas (D-7 dias úteis);"}, {"order": 38, "text": "b) Divulgar convocação aos Gestores/Chefes/Presidentes (D-7 dias úteis);"}, {"order": 39, "text": "c) Reservar auditório (D-7 dias úteis);"}, {"order": 40, "text": "d) Compor a apresentação em slides (D-3 dias úteis); e"}, {"order": 41, "text": "e) Gerar minuta da Ata da reunião (D-2 dias úteis)."}, {"order": 42, "text": "9 – Inserir a ATA no SILOMS (módulo Aquisição e Contratos), até o 7º dia útil, após a Reunião."}, {"order": 43, "text": "10 – Manter o controle dos subprocessos, referentes às Prestações de Contas abertas, por meio do SILOMS na opção “Documentos na unidade”."}, {"order": 44, "text": "11 – Autuar a Prestação de Contas, somente após os arquivos referentes à telefonia e ao consumo de energia serem inseridos no subprocesso do IPEV; recebidos, conferidos; e assinados pelos respectivos Agentes da Administração, no seu mês de referência."}, {"order": 45, "text": "OBS.: Na autuação deverão se incluídos os subprocessos na seguinte ordem: IPEV, CFO-R, CFO-X, ESM-S e ESM-MAA."}]'::jsonb, '[{"label": "Ofício de Convocação SIGADAER (Âmbito Interno)", "text": "Do: Agente de Controle Interno\nAo: Chefe da Divisão Administrativa\nAssunto: Convocação para Reunião dos Agentes da Administração de [MM/202X]\n\nSolicito publicar em Boletim Interno Ostensivo um item motivo \"7496\", para Convocação de Reunião dos Agentes da Administração, para fins de prestação de contas mensal do IPEV, referente ao mês de [MM] de [202X], a ser realizada às [XX]:00 H do dia [XX] de [MM] de [202X]."}, {"label": "Item SIGPES Motivo 7496 — Convocação de Prestação de Contas", "text": "Código do Motivo: 7496\nSigla da Organização: IPEV\nMotivo da convocação: Prestação de Contas relativa ao mês de [MM de 202X]\nTexto livre 1: que será realizada no dia [DD de mês de 202X] ([dia da semana]), às 11 h, no Auditório do IPEV\nLegislação em vigor: item 4 do Manual Eletrônico de Administração da Aeronáutica, do Regulamento de Administração da Aeronáutica, na forma eletrônica (RADA-e), aprovado pela Portaria nº 25/GC3, de 21 de janeiro de 2021\nTexto livre 2: A Reunião será realizada, conforme Ofício nº [X]/ACI, protocolo COMAER nº [NUP], com a presença dos seguintes Agentes da Administração: Dirigente Máximo, Agente de Controle Interno, Gestor de Recursos Humanos, Gestor Patrimonial de Bens Móveis de Consumo, Gestor Patrimonial de Bens Móveis Permanentes, Intangíveis e de Uso Duradouro, Gestor de Finanças e Fiscais de Contrato. O ACI receberá, até às 11h do dia [DD de mês de 202X], os arquivos eletrônicos referentes aos relatórios a serem apresentados."}, {"label": "Instruções para Ata em Boletim Interno (Motivo 8050)", "text": "Código do Motivo: 8050\n1. Copiar o texto da Ata aprovada no SIGADAER para o Bloco de Notas.\n2. Remover quebras de linha mantendo o texto contínuo e deixar um espaço após o final do texto que não mudará de linha.\n3. Inserir quebra (Enter) antes de cada item romano (I, II, III, IV...) e nos nomes ao final.\n4. Ordem obrigatória de autuação dos subprocessos: IPEV → CFO-R → CFO-X → ESM-S → ESM-MAA."}]'::jsonb, array['RADA-e / Portaria 25/GC3/2021','ICA 179-1','MCA 172-3']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-05', 'AGENTES DA ADMINISTRAÇÃO E SUBSTITUTOS', 'Governança e Agentes', 'Jan / Mai / Nov e Alterações', '1 – Confirmar (com EAD-RHM e CFO-R) se a planilha dos Agentes da Administração e substitutos eventuais foi atualizada, sempre que houver dispensa de qualquer Agente e nos meses: janeiro; maio; novembro', '[{"order": 1, "text": "1 – Confirmar (com EAD-RHM e CFO-R) se a planilha dos Agentes da Administração e substitutos eventuais foi atualizada, sempre que houver dispensa de qualquer Agente e nos meses: janeiro; maio; novembro"}]'::jsonb, '[]'::jsonb, array['ICA 179-1']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-06', 'VISITA DE INSPEÇÃO INTERNA', 'Inspeção Interna', 'Anual (antes da Visita Técnica)', '1 – Enviar minuta da Portaria à EAD para criar Comissão para a Visita de Inspeção Interna com atribuições, cronograma e membros, de forma que a Publicação da Solução do Dirigente Máximo e envio do Relatório ao DCTA ocorra em data anterior a Visita Técnica .', '[{"order": 1, "text": "1 – Enviar minuta da Portaria à EAD para criar Comissão para a Visita de Inspeção Interna com atribuições, cronograma e membros, de forma que a Publicação da Solução do Dirigente Máximo e envio do Relatório ao DCTA ocorra em data anterior a Visita Técnica ."}, {"order": 2, "text": "2 – Coordenar ações para Visita de Inspeção Interna, conforme a ICA 79-1."}, {"order": 3, "text": "a) Nomeação dos integrantes"}, {"order": 4, "text": "b) Publicação da Portaria para Comissão"}, {"order": 5, "text": "c) Reunião com os integrantes"}, {"order": 6, "text": "d) Realização da auditoria"}, {"order": 7, "text": "e) Consolidação do relatório"}, {"order": 8, "text": "f) Publicação da solução do Dirigente Máximo"}, {"order": 9, "text": "3 – Abrir e-PAG e cadastrar Comissão do SILOMS;"}, {"order": 10, "text": "4 – Criar Rotina para acompanhamento das impropriedades;"}, {"order": 11, "text": "5 – Arquivar o processo no SILOMS;"}, {"order": 12, "text": "6 – Enviar Relatório ao DCTA"}]'::jsonb, '[]'::jsonb, array['ICA 79-1']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-07', 'CELEBRAÇÃO DE CONTRATOS', 'Contratos', 'Sob demanda / Vigência', '1 – Assessorar o setor solicitante do serviço a ser contratado, na elaboração da minuta do contrato, em coordenação com a Gestora de Riscos Contratuais e a Subdivisão de Contratos do GAP-SJ;', '[{"order": 1, "text": "1 – Assessorar o setor solicitante do serviço a ser contratado, na elaboração da minuta do contrato, em coordenação com a Gestora de Riscos Contratuais e a Subdivisão de Contratos do GAP-SJ;"}, {"order": 2, "text": "2 – Apreciar a designação prévia do Fiscal ou Comissão Fiscalizadora, quanto ao possível vínculo com a contratada;"}, {"order": 3, "text": "3 – Assessorar o Fiscal ou Comissão Fiscalizadora na abertura do subprocesso no e-PAG;"}, {"order": 4, "text": "4 – Verificar e conferir a composição mínima do subprocesso com as seguintes peças:"}, {"order": 5, "text": "a) Publicação das designações do Agente de Controle Interno e Ordenador de Despesas"}, {"order": 6, "text": "b) Publicação da designação do Fiscal ou Comissão Fiscalizadora;"}, {"order": 7, "text": "c) Declaração de Isenção de Conflito de Interesses assinada pelo Fiscal do Contrato ou pelos membros da Comissão Fiscalizadora;"}, {"order": 8, "text": "d) Contrato em questão."}, {"order": 9, "text": "5 – Assessorar o Ordenador de Despesa quando da assinatura do contrato."}, {"order": 10, "text": "6 – Acompanhar, junto ao Fiscal e em Coordenação com a Gestora de Risco Contratual, o prazo de vigência do Contrato e as providências relativas ao Termo Aditivo ou Renovação."}]'::jsonb, '[]'::jsonb, array['ICA 179-1','Lei 12.813/2013']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-08', 'PROCESSO DE COMISSIONAMENTO', 'Pessoal e Financeiro', 'Sob demanda (Abertura/Encerramento)', '1- ABERTURA', '[{"order": 1, "text": "1- ABERTURA"}, {"order": 2, "text": "a) Ofício de Abertura (enviado pelo chefe do militar e autorizado pelo VDIR do IPEV);"}, {"order": 3, "text": "b) Planilha Comparativa de Abertura (caso <= 90 dias) - Ficha de Solicitação de Abertura;"}, {"order": 4, "text": "c) Ofício ao DCTA (planilha + ficha anexas);"}, {"order": 5, "text": "d) Despacho do DCTA (autorização);"}, {"order": 6, "text": "e) Confecção da Portaria de Abertura (Biblioteca e ACI confere);"}, {"order": 7, "text": "f) Publicação da Portaria de Abertura (motivo 4286); e"}, {"order": 8, "text": "g) Ofício ao GAP-SJ (comprovantes do Item Financeiro) - Publicação do Item Financeiro contendo NUP do Ofício ao GAP (motivo 2168)."}, {"order": 9, "text": "2- ENCERRAMENTO"}, {"order": 10, "text": "a) Ofício de Encerramento (enviado pelo chefe do militar e autorizado pelo VDIR do IPEV);"}, {"order": 11, "text": "b) Planilha Comparativa de Encerramento (caso <= 90 dias);"}, {"order": 12, "text": "c) Confecção da Portaria de Encerramento (Biblioteca e ACI conferem);"}, {"order": 13, "text": "d) Publicação da Portaria de Encerramento (motivo 4286);"}, {"order": 14, "text": "e) Ofício ao GAP (comprovantes do Item Financeiro) -Publicação do Item Financeiro contendo NUP do Ofício ao GAP (motivo 2169)."}]'::jsonb, '[{"label": "Motivos de Publicação em Boletim — Comissionamento", "text": "Abertura:\n- Portaria de Abertura: motivo 4286\n- Item Financeiro (com NUP do Ofício ao GAP-SJ): motivo 2168\n- Se período <= 90 dias: anexar Planilha Comparativa de Abertura\n\nEncerramento:\n- Portaria de Encerramento: motivo 4286\n- Item Financeiro (com NUP do Ofício ao GAP-SJ): motivo 2169\n- Se período <= 90 dias: anexar Planilha Comparativa de Encerramento"}]'::jsonb, array['ICA 179-1']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-09', 'GRATIFICAÇÃO DE REPRESENTAÇÃO (GRAT REP)', 'Pessoal e Financeiro', 'Sob demanda (PCDP / OS)', '1- GENERALIDADES:', '[{"order": 1, "text": "1- GENERALIDADES:"}, {"order": 2, "text": "a) Basicamente elas se dividem em dois grupos de ações: aquelas a serem adotadas pela OM interessada no pagamento da GRAT REP e aquelas a serem adotadas pelo DCTA, na qualidade de ODS, com a competência para autorizar o pagamento da GRAT REP."}, {"order": 3, "text": "b) Na OM interessada, aqui tratada como OM DE ORIGEM, serão envolvidos o militar a quem a missão for atribuída, o Elo do processo de diárias e passagens, o ACI e o setor de pessoal militar (RH). Já no DCTA serão envolvidos a Coordenadoria de Governança (CGOV), por meio da sua Subcoordenadoria de Controle Orçamentário (SCCO) e o Subdepartamento de Administração (SDA), por meio da Divisão de Documentação Organizacional (DDO), a quem competirá editar e levar para aprovação do Diretor-Geral a Portaria de autorização do pagamento da GRAT REP."}, {"order": 4, "text": "c) A Seção de Finanças (CFO-F) é o setor responsável pela condução e acompanhamento de todo o processo, prestando a devida assessoria aos envolvidos e esclarecendo qualquer dúvida, enquanto que a Assessoria de Controle Interno deverá conferir as documentações e acompanhar os trâmites. Os anexos citados se encontram na rede de dados."}, {"order": 5, "text": "2- SEQUÊNCIA DE AÇÕES PARA O PROCESSO DE PAGAMENTO DE GRAT REP"}, {"order": 6, "text": "a) militar gera sua Ordem de Serviço (OS), com “tipo de missão” – PCDP CUSTEADA COM PAGAMENTO DE GRATIFICAÇÃO DE REPRESENTAÇÃO e a encaminha para o trâmite normal de OS;"}, {"order": 7, "text": "b) elo gera Proposta de Concessão de Diárias e Passagens (PCDP) com os dados da OS, explicitando que o afastamento será com custo zero porque haverá o pagamento da GRAT REP;"}, {"order": 8, "text": "c) depois de cumprida a missão, o militar presta contas da OS enquanto que o ELO, da PCDP, com os dados da OS completamente finalizada;"}, {"order": 9, "text": "d) elo encaminha minuta editável (.doc) de Portaria, conforme modelo do anexo B, autorizando o pagamento da GRAT REP, anexa a OS fechada (depois da apresentação do militar), preenche o check list, conforme modelo do anexo A e encaminha para o Agente de Controle Interno (ACI) da OM;"}, {"order": 10, "text": "e) ACI da OM confere os dados recebidos e gera ofício para o Vice-Diretor do DCTA (VDCTA), solicitando autorização para pagamento da GRAT REP, com os documentos anexados, tudo no módulo processo do SIGADAER, tendo como origem o ofício gerado pelo ACI;"}, {"order": 11, "text": "f) VDCTA recebe processo e o encaminha para a Coordenadoria de Governança do DCTA (CGOV/SCCO);"}, {"order": 12, "text": "g) CGOV/SCCO recebe do VCDTA o processo, confere a documentação recebida, verifica adequação da legislação e os valores envolvidos e encaminha o processo para a Divisão de Gestão Documental e Estrutura Organizacional (DDO) emitir a portaria de autorização de pagamento da GRAT REP;"}, {"order": 13, "text": "h) DDO recebe o processo e prepara a versão final da portaria e encaminha para o ACI do DCTA fazer a análise de conformidade;"}, {"order": 14, "text": "i) ACI recebe o processo e faz análise de conformidade e encaminha de volta para a DDO;"}, {"order": 15, "text": "j) DDO recebe o processo e encaminha ao VDCTA para assinatura da Portaria;"}, {"order": 16, "text": "k) VDCTA assina a portaria e restitui o processo para a DDO;"}, {"order": 17, "text": "l) DDO providencia a publicação da portaria no BCA, junta a publicação no processo e o encaminha à CGOV/SCCO;"}, {"order": 18, "text": "m) SCCO recebe o processo, faz as anotações e encaminha para o ACI da OM solicitante;"}, {"order": 19, "text": "n) ACI da OM solicitante recebe o processo de volta do DCTA, com a Portaria de autorização de pagamento da GR e encaminha ao setor de Recursos Humanos (RH) para transcrição da Portaria no boletim interno da OM; e"}, {"order": 20, "text": "o) RH recebe o processo, faz a transcrição da Portaria no boletim interno, junto a publicação no processo e o encaminha para o Elo da OM solicitante, para arquivo final do processo no PAG próprio."}, {"order": 21, "text": "OBS.: a) todo o fluxo documental e de ações aqui descritas está representado no anexo C, sendo que as OMS podem fazer os ajustes internos que entenderem adequados ao seu funcionamento, devendo observar, no entanto, que nenhuma ação deverá ser suprimida."}, {"order": 22, "text": "b) A CGOV/SCCO, encarregada de coordenar o processo para o pagamento de GRAT REP estará à disposição para quaisquer interações que possam ser necessárias ao melhor entendimento e processamento dos eventos descritos."}]'::jsonb, '[]'::jsonb, array['ICA 179-1']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-10', 'DESPACHO DE DOCUMENTOS COM O DIRETOR', 'Despachos Direção', 'Diário / Sob demanda', '1- CONFECÇÃO', '[{"order": 1, "text": "1- CONFECÇÃO"}, {"order": 2, "text": "a) Verificar na aba (DOCUMENTOS/DOCUMENTOS PARA ASSINATURA), junto ao Sistema Integrado de Logística de Material e Serviços – SILOMS), as assinaturas necessárias, passando pela conferência do Agente de Controle Interno, até o encaminhamento para aprovação do Ordenador de Despesas, conforme tipo, número do documento, descrição de Valor e Fornecedor de Material /Serviços."}, {"order": 3, "text": "b) Verificar na aba (DOCUMENTOS/DOCUMENTOS NA UNIDADE, junto ao Sistema Integrado de Logística de Material e Serviços - SILOMS) as assinaturas necessárias, passando pela conferência do Agente de Controle Interno, até encaminhamento para aprovação do Ordenador de Despesas, conforme tipo, número do documento, descrição de Valor e Fornecedor de Material /Serviços."}, {"order": 4, "text": "c) Preencher o formulário de despacho com os documentos a serem assinados pelo Ordenador de despesas, obtendo as informações no SILOMS com a utilização da base de dados de despachos passados, a fim de facilitar a confecção dos novos."}, {"order": 5, "text": "d) O formulário deverá ser obtido na rede de dados, na pasta do ACI, no seguinte endereço: Rede>Theta>DIR>ACI>ARQUIVOS ORGANIZADOS>DESPACHOS COM O DIRETOR"}, {"order": 6, "text": "2- ENTREGA PARA ASSINATURA DO DIRETOR"}, {"order": 7, "text": "a) O arquivo eletrônico (pdf), com a lista com os despachos a serem realizados, será colocada na Nuvem do IPEV e informado ao Ordenador de Despesas, por meio do Grupo específico para despachos do whatsApp."}, {"order": 8, "text": "Caso a nuvem ou o whatsapp estejam off line , o despacho deverá ser impresso, assinado pelo ACI e entregue, em mãos, na Secretaria da Direção."}, {"order": 9, "text": "b) Os Auxiliares do Controle Interno deverão acompanhar no grupo whatsApp ou junto a Secretaria se o despacho foi visualizado e executado pelo Ordenador de despesas ou seu substituto por Delegação (atualmente o Vice-Diretor)."}, {"order": 10, "text": "c) Verificar no SILOMS se os Documentos foram assinados e os subprocessos foram avançados no fluxo, realizando as interferências necessárias caso haja alguma discrepância ou incorreção."}]'::jsonb, '[]'::jsonb, array['ICA 179-1']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-11', 'CONFERÊNCIA DE BENS MÓVEIS PERMANENTES (BMP)', 'Patrimônio (BMP)', 'Anual', '1 – Acompanhar/fiscalizar as seguintes obrigações da CFO-R, relativas à conferência de BMP:', '[{"order": 1, "text": "1 – Acompanhar/fiscalizar as seguintes obrigações da CFO-R, relativas à conferência de BMP:"}, {"order": 2, "text": "a) Definição do Cronograma dos trabalhos;"}, {"order": 3, "text": "b) Reunião da CFO-R com os Auxiliares dos Detentores de BMP;"}, {"order": 4, "text": "c) Realização dos trabalhos de conferência;"}, {"order": 5, "text": "d) Análise de dados e inconsistências da conferência por parte da CFO-R; e"}, {"order": 6, "text": "e) Publicação do resultado final em Boletim Interno."}, {"order": 7, "text": "2 – Verificar se a CFO-R realiza o acompanhamento das ações dos setores, visando a correção das impropriedades;"}, {"order": 8, "text": "3 – Conferir se a CFO-R arquivou as documentações em forma de processo no SILOMS."}]'::jsonb, '[]'::jsonb, array['ICA 179-1','RADA-e / Portaria 25/GC3/2021']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-12', 'DESFAZIMENTO DE BENS MÓVEIS PERMANENTES (BMP)', 'Patrimônio (BMP)', 'Anual / Sob demanda', '1 – Acompanhar/fiscalizar as seguintes obrigações da CFO-R, relativas ao desfazimento de BMP:', '[{"order": 1, "text": "1 – Acompanhar/fiscalizar as seguintes obrigações da CFO-R, relativas ao desfazimento de BMP:"}, {"order": 2, "text": "a) Solicitação à EAD-RH, via Ofício, para escalar os integrantes da Comissão de desfazimento;"}, {"order": 3, "text": "b) Publicação em Boletim da Portaria para Comissão de desfazimento;"}, {"order": 4, "text": "c) Reunião com os integrantes da Comissão para orientações;"}, {"order": 5, "text": "d) Geração e conferência da documentação relativa ao desfazimento de BMP; e"}, {"order": 6, "text": "e) Publicação do resultado em Boletim Internodo Termo de Exame."}, {"order": 7, "text": "2 – Conferir se a CFO-R arquivou as documentações em forma de processo no SILOMS."}]'::jsonb, '[]'::jsonb, array['ICA 179-1','RADA-e / Portaria 25/GC3/2021']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-13', 'NOMEAÇÃO DE COMISSÕES DO PROJETO REUTILIZAR', 'Patrimônio (BMP)', 'Anual', '1 – Acompanhar/fiscalizar as seguintes obrigações da CFO-R, relativas ao Projeto Reutilizar:', '[{"order": 1, "text": "1 – Acompanhar/fiscalizar as seguintes obrigações da CFO-R, relativas ao Projeto Reutilizar:"}, {"order": 2, "text": "a) Solicitação à EAD-RH, via Ofício, para escalar os integrantes da Comissão do Projeto Reutilizar;"}, {"order": 3, "text": "b) Publicação em Boletim da Portaria para a Comissão do Projeto Reutilizar;"}, {"order": 4, "text": "c) Reunião com os integrantes da Comissão para orientações;"}, {"order": 5, "text": "d) Geração e conferência da documentação relativa ao Projeto Reutilizar; e"}, {"order": 6, "text": "e) Transferência do itens utilizáveis ao depósito em SP."}, {"order": 7, "text": "2 – Conferir se a CFO-R arquivou as documentações em forma de processo no SILOMS."}]'::jsonb, '[]'::jsonb, array['ICA 179-1']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-14', 'NOMEAÇÃO DE COMISSÕES PARA INVENTÁRIOS ANALÍTICOS', 'Inventários', 'Anual', '1 – Coordenar, anualmente, com os respectivos setores, a Nomeação de Comissões para inventários analíticos para BMP, Almoxarifado, Material Aeronáutico e Material Bélico, acompanhando e fiscalizando as seguintes atividades:', '[{"order": 1, "text": "1 – Coordenar, anualmente, com os respectivos setores, a Nomeação de Comissões para inventários analíticos para BMP, Almoxarifado, Material Aeronáutico e Material Bélico, acompanhando e fiscalizando as seguintes atividades:"}, {"order": 2, "text": "a) Definição do Cronograma dos trabalhos;"}, {"order": 3, "text": "b) Solicitação à EAD-RH, via Ofício, para escalar os integrantes das Comissões;"}, {"order": 4, "text": "c) Publicação em Boletim das Portarias das Comissões;"}, {"order": 5, "text": "d) Reunião com os integrantes da Comissão para orientações;"}, {"order": 6, "text": "e) Realização dos trabalhos de inventário;"}, {"order": 7, "text": "f) Análise de dados e inconsistências da conferência pelos membros das comissões; e"}, {"order": 8, "text": "g) Publicação do resultado final em Boletim Interno."}, {"order": 9, "text": "2 – Verificar se os setores realizam as ações, visando a correção das impropriedades."}, {"order": 10, "text": "3 – Conferir se os setores arquivaram as documentações, em forma de processo, no SILOMS."}]'::jsonb, '[]'::jsonb, array['ICA 179-1','RADA-e / Portaria 25/GC3/2021']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  insert into public.procedures (organization_id, code, title, category, frequency, summary, steps_json, templates_json, legislation_refs)
  values (v_org_id, 'P-ACI-15', 'ACOMPANHAMENTO DOS SALDOS DE RESTOS A PAGAR PROCESSADOS E NÃO PROCESSADOS', 'Execução Orçamentária', 'Semanal', '1 – Acompanhar, semanalmente, os saldos de Restos a Pagar Processados e Não Processados, com o apoio da CFO-X, a qual realiza os seguintes procedimentos:', '[{"order": 1, "text": "1 – Acompanhar, semanalmente, os saldos de Restos a Pagar Processados e Não Processados, com o apoio da CFO-X, a qual realiza os seguintes procedimentos:"}, {"order": 2, "text": "a) Acessar ao Tesouro Gerencial, Portal da Transparência e SILOMS para busca dos restos a pagar; e"}, {"order": 3, "text": "b) Efetuar contatos frequentes com os fornecedores, visando agilizar as entregas."}]'::jsonb, '[]'::jsonb, array['MCA 172-3']::text[])
  on conflict (organization_id, code) do update
    set title = excluded.title, category = excluded.category, frequency = excluded.frequency,
        steps_json = excluded.steps_json, templates_json = excluded.templates_json, legislation_refs = excluded.legislation_refs;

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'MAC — Documentos na unidade', 'Rotina de verificação no sistema MAC. Referência: Diário.', 'rotina_checklist', 'MAC', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'MAC — Documentos na unidade'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'MAC — Documentos para assinatura', 'Rotina de verificação no sistema MAC. Referência: Diário.', 'rotina_checklist', 'MAC', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'MAC — Documentos para assinatura'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'SIGADAER — Verificar caixa/pendências diárias', 'Rotina de verificação no sistema SIGADAER. Referência: Diário.', 'rotina_checklist', 'SIGADAER', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'SIGADAER — Verificar caixa/pendências diárias'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'ZIMBRA — Verificar caixa/pendências diárias', 'Rotina de verificação no sistema ZIMBRA. Referência: Diário.', 'rotina_checklist', 'ZIMBRA', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'ZIMBRA — Verificar caixa/pendências diárias'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'TG — Execução Orçamentária', 'Rotina de verificação no sistema TG. Referência: Diário.', 'rotina_checklist', 'TG', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'TG — Execução Orçamentária'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'TG — DGC', 'Rotina de verificação no sistema TG. Referência: Mensal.', 'rotina_checklist', 'TG', 'monthly_business_day',
    10, NULL, NULL,
    'ACI', 'IPEV', 'media',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'TG — DGC'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'SIAFI WEB — Mensagens', 'Rotina de verificação no sistema SIAFI WEB. Referência: Semanal.', 'rotina_checklist', 'SIAFI WEB', 'weekly',
    1, NULL, NULL,
    'ACI', 'IPEV', 'media',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'SIAFI WEB — Mensagens'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'SIAFI HOD — Atualizar o rol dos Agentes da Administração', 'Rotina de verificação no sistema SIAFI HOD. Referência: MANUAL G - MÓDULO 13.', 'rotina_checklist', 'SIAFI HOD', 'monthly_business_day',
    10, NULL, NULL,
    'ACI', 'IPEV', 'media',
    v_leg_id, 'MANUAL G - MÓDULO 13', 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'SIAFI HOD — Atualizar o rol dos Agentes da Administração'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'GPAER — Tarefas', 'Rotina de verificação no sistema GPAER. Referência: Mensal.', 'rotina_checklist', 'GPAER', 'monthly_business_day',
    10, NULL, NULL,
    'ACI', 'IPEV', 'media',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'GPAER — Tarefas'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'GPAER — Calendário Adm', 'Rotina de verificação no sistema GPAER. Referência: Mensal.', 'rotina_checklist', 'GPAER', 'monthly_business_day',
    10, NULL, NULL,
    'ACI', 'IPEV', 'media',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'GPAER — Calendário Adm'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'SCDP — Conferir SCDP', 'Rotina de verificação no sistema SCDP. Referência: Diário.', 'rotina_checklist', 'SCDP', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'SCDP — Conferir SCDP'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'PORTAL DA OM — Itens Financeiros', 'Rotina de verificação no sistema PORTAL DA OM. Referência: Diário.', 'rotina_checklist', 'PORTAL DA OM', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'PORTAL DA OM — Itens Financeiros'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'NGI (Página do GAP-SJ) — Itens Financeiros', 'Rotina de verificação no sistema NGI (Página do GAP-SJ). Referência: Diário.', 'rotina_checklist', 'NGI (Página do GAP-SJ)', 'daily',
    NULL, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, NULL, 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'NGI (Página do GAP-SJ) — Itens Financeiros'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Boletim — Verificar Publicação da autorização para acesso à Declaração de Bens e Rendas', 'Rotina de verificação no sistema Boletim. Referência: JUL.', 'rotina_checklist', 'Boletim', 'annual',
    15, array[7]::smallint[], NULL,
    'ACI', 'IPEV', 'media',
    v_leg_id, 'JUL', 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Boletim — Verificar Publicação da autorização para acesso à Declaração de Bens e Rendas'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'SIAFI — Conformidade (REGCONFOP)', 'Rotina de verificação no sistema SIAFI. Referência: Dia 5.', 'rotina_checklist', 'SIAFI', 'monthly_fixed_day',
    5, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, 'Dia 5', 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'SIAFI — Conformidade (REGCONFOP)'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MD 558/GAP-SJ/19904';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Enviar Anexo J (Contratos) e Anexo E (Encargos) à SDCON/GAP-SJ', 'Enviar via e-mail contratos.gapsj@fab.mil.br conforme MD 558/GAP-SJ/19904.', 'obrigacao_recorrente', 'ZIMBRA', 'monthly_business_day',
    2, NULL, NULL,
    'CFO-F / EAD-RH', 'GAP-SJ', 'critica',
    v_leg_id, 'Até 2º dia útil', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Enviar Anexo J (Contratos) e Anexo E (Encargos) à SDCON/GAP-SJ'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MD 42/SCPA_SSAU/856';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Confirmar envio do Controle de Capacitações ao ACI/GAP-SJ', 'Cobrar EAD-RHT e confirmar cópia para a ACI do IPEV (MD 42/SCPA_SSAU/856).', 'obrigacao_recorrente', 'ZIMBRA', 'monthly_business_day',
    2, NULL, NULL,
    'EAD-RH', 'GAP-SJ', 'alta',
    v_leg_id, 'Até 2º dia útil', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Confirmar envio do Controle de Capacitações ao ACI/GAP-SJ'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Confirmar envio das PC de Registro e Almoxarifado ao GAP-SJ', 'Verificar envio no SILOMS Módulo Aquisição e Contratos pela CFO-R e CFO-X.', 'obrigacao_recorrente', 'SILOMS', 'monthly_business_day',
    2, NULL, NULL,
    'CFO-R / CFO-X', 'GAP-SJ', 'critica',
    v_leg_id, 'Até 2º dia útil', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Confirmar envio das PC de Registro e Almoxarifado ao GAP-SJ'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Receber, conferir, assinar e enviar PCM do IPEV ao Ordenador de Despesas', 'Conferir anexos no SILOMS e despachar para o Diretor até o 2º dia útil.', 'obrigacao_recorrente', 'SILOMS', 'monthly_business_day',
    2, NULL, NULL,
    'ACI', 'IPEV', 'critica',
    v_leg_id, 'Até 2º dia útil', 'P-ACI-04'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Receber, conferir, assinar e enviar PCM do IPEV ao Ordenador de Despesas'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'Ofício 364/SSAU/6084';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Enviar Demonstrativos da PCM (Anexos 7C, Q, R, 13O, 13K, N, 13L, B) à SSAU/GAP-SJ', 'Subprocesso único no SILOMS conforme Ofício nº 364/SSAU/6084.', 'obrigacao_recorrente', 'SILOMS', 'monthly_business_day',
    3, NULL, NULL,
    'ACI', 'GAP-SJ', 'critica',
    v_leg_id, 'Até 3º dia útil', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Enviar Demonstrativos da PCM (Anexos 7C, Q, R, 13O, 13K, N, 13L, B) à SSAU/GAP-SJ'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Registrar Conformidade dos Operadores no SIAFI (REGCONFOP)', 'Conformidade mensal obrigatória no SIAFI até o dia 5.', 'obrigacao_recorrente', 'SIAFI', 'monthly_fixed_day',
    5, NULL, NULL,
    'ACI', 'SIAFI', 'critica',
    v_leg_id, 'Dia 5', 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Registrar Conformidade dos Operadores no SIAFI (REGCONFOP)'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Extrair, assinar no SILOMS e enviar DGC (DCTA + AEC-SEFA / SUCONT)', 'Extrair no Tesouro Gerencial (PCASP 26), assinar no SILOMS e enviar no AEC-SEFA entre os dias 8 e 15.', 'obrigacao_recorrente', 'AEC-SEFA / TG', 'monthly_fixed_day',
    8, NULL, 15,
    'ACI', 'DIREF / DCTA', 'critica',
    v_leg_id, 'Dias 8 a 15', 'P-ACI-03'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Extrair, assinar no SILOMS e enviar DGC (DCTA + AEC-SEFA / SUCONT)'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Enviar Relatório Mensal de Acompanhamento Contratual via SILOMS ao GAP-SJ', 'Conferir com fiscais/gestora e remeter via SILOMS até o 10º dia útil.', 'obrigacao_recorrente', 'SILOMS', 'monthly_business_day',
    10, NULL, NULL,
    'CFO-F', 'GAP-SJ', 'alta',
    v_leg_id, 'Até 10º dia útil', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Enviar Relatório Mensal de Acompanhamento Contratual via SILOMS ao GAP-SJ'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Enviar Anexo L (Controle de Convênios - EPD) ao SCPL-DCTA', 'Remeter por e-mail para scco@cta.br e scpl1@cta.br até o 10º dia útil.', 'obrigacao_recorrente', 'ZIMBRA', 'monthly_business_day',
    10, NULL, NULL,
    'EPD', 'DCTA', 'alta',
    v_leg_id, 'Até 10º dia útil', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Enviar Anexo L (Controle de Convênios - EPD) ao SCPL-DCTA'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 174-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Confirmar envio do Anexo G (Ressarcimento ao Erário) ao CENCIAR', 'Obrigatório quando houver processo de ressarcimento ao erário em andamento.', 'obrigacao_recorrente', 'ZIMBRA', 'monthly_business_day',
    10, NULL, NULL,
    'EAD-RH', 'CENCIAR', 'media',
    v_leg_id, 'Até 10º dia útil', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Confirmar envio do Anexo G (Ressarcimento ao Erário) ao CENCIAR'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Lançar percentuais da ACI, Riscos e Calendário no GPAER', 'Acompanhar cumprimento de todos os setores do IPEV e lançar percentuais no prazo da CPS.', 'obrigacao_recorrente', 'GPAER', 'monthly_fixed_day',
    20, NULL, NULL,
    'ACI', 'IPEV', 'alta',
    v_leg_id, 'Item 3.4, Letra n', 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Lançar percentuais da ACI, Riscos e Calendário no GPAER'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Abrir subprocessos de Prestação de Contas no SILOMS e divulgar aos Gestores', 'Abrir no SILOMS até o antepenúltimo dia útil do mês de referência.', 'obrigacao_recorrente', 'SILOMS', 'monthly_last_business_day',
    3, NULL, NULL,
    'ACI', 'IPEV', 'critica',
    v_leg_id, 'Antepenúltimo dia útil', 'P-ACI-04'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Abrir subprocessos de Prestação de Contas no SILOMS e divulgar aos Gestores'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 177-2';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Confirmar Relatório de Reinclusão por Decisão Judicial (Meses Pares)', 'Confirmar envio pela EAD-RH ao GAP-SJ com cópia à ACI até o dia 5 dos meses pares.', 'obrigacao_recorrente', 'ZIMBRA', 'bimonthly_even',
    5, array[2,4,6,8,10,12]::smallint[], NULL,
    'EAD-RH', 'GAP-SJ', 'alta',
    v_leg_id, 'Item 12.2.2 (Dia 5 mês par)', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Confirmar Relatório de Reinclusão por Decisão Judicial (Meses Pares)'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Revisar Planilha de Agentes da Administração e Substitutos Eventuais', 'Confirmar atualização com EAD-RHM e CFO-R nos meses de janeiro, maio e novembro.', 'obrigacao_recorrente', 'SIAFI HOD', 'specific_months',
    10, array[1,5,11]::smallint[], NULL,
    'EAD-RH / CFO-R', 'IPEV', 'alta',
    v_leg_id, 'Jan / Mai / Nov', 'P-ACI-05'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Revisar Planilha de Agentes da Administração e Substitutos Eventuais'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'Ofício 203/SCCO/13185';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Confirmar Acompanhamento Trimestral de Execução dos Convênios Vigentes', 'Cobrar Gestor de Convênios (EPD) conforme Ofício nº 203/SCCO/13185.', 'obrigacao_recorrente', 'SIGADAER', 'quarterly',
    10, array[2,5,8,11]::smallint[], NULL,
    'EPD', 'DCTA', 'media',
    v_leg_id, 'Trimestral', 'P-ACI-02'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Confirmar Acompanhamento Trimestral de Execução dos Convênios Vigentes'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'MCA 172-3';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Acompanhar Saldos de Restos a Pagar Processados e Não Processados', 'Acompanhar semanalmente com apoio da CFO-X via TG, Portal da Transparência e SILOMS.', 'obrigacao_recorrente', 'TG / SILOMS', 'weekly',
    3, NULL, NULL,
    'CFO-X', 'IPEV', 'alta',
    v_leg_id, 'Semanal', 'P-ACI-15'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Acompanhar Saldos de Restos a Pagar Processados e Não Processados'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Verificar Extrato de Alterações Financeiras de Pessoal (EAFP) e Itens Financeiros', 'Conferência periódica conforme ICA 179-1 Item 3.4 Letras g e h.', 'obrigacao_recorrente', 'PORTAL DA OM', 'weekly',
    4, NULL, NULL,
    'ACI', 'IPEV', 'media',
    v_leg_id, 'Item 3.4, Letras g e h', 'P-ACI-01'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Verificar Extrato de Alterações Financeiras de Pessoal (EAFP) e Itens Financeiros'
  );

  select id into v_leg_id from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  insert into public.task_templates (
    organization_id, title, description, kind, system_name, recurrence_type,
    day_value, months_filter, window_end_day, sector_sigla, destination, priority,
    legislation_id, article_reference, procedure_code
  )
  select
    v_org_id, 'Coordenar Nomeação das Comissões de Inventário Analítico', 'Coordenar anualmente com ESM-S, ESM-MAA, CFO-R e CFO-X (P-ACI-14).', 'obrigacao_recorrente', 'SILOMS / SIGADAER', 'annual',
    15, array[8]::smallint[], NULL,
    'ACI / EAD-RH', 'IPEV', 'alta',
    v_leg_id, 'Item 5.3, Letra b', 'P-ACI-14'
  where not exists (
    select 1 from public.task_templates where organization_id = v_org_id and title = 'Coordenar Nomeação das Comissões de Inventário Analítico'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, portaria_bi,
    subprocess_number, report_status, result_bi, steps_json, archived
  )
  select v_org_id, 2026, 'Comissão  de  Inventário  Analítico dos  Bens  Patrimoniais  de  Consumo  de  Material  Aeronáutico  em  Estoque (ESM-S)', 'ESM-S', '55/ESM-S', 'BI Nº 76, DE 30 ABR 26 (PG 71)',
    '3435', 'OK', 'BI 193 / 18 nov 2026', '{"cronograma": true, "oficio_ead": true, "portaria_bi": true, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": true, "arquivado_siloms": true}'::jsonb, true
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2026 and commission_name = 'Comissão  de  Inventário  Analítico dos  Bens  Patrimoniais  de  Consumo  de  Material  Aeronáutico  em  Estoque (ESM-S)'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, portaria_bi,
    subprocess_number, report_status, result_bi, steps_json, archived
  )
  select v_org_id, 2026, 'Comissão de Inventário Analítico de Material Bélico (ESM-SSA)', 'ESM-S', '115/EAD-RHM', NULL,
    '3466', 'OK', NULL, '{"cronograma": true, "oficio_ead": true, "portaria_bi": false, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": false, "arquivado_siloms": false}'::jsonb, false
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2026 and commission_name = 'Comissão de Inventário Analítico de Material Bélico (ESM-SSA)'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, portaria_bi,
    subprocess_number, report_status, result_bi, steps_json, archived
  )
  select v_org_id, 2026, 'Comissão de Inventário Analítico de Material Permanente e de Consumo de Uso Duradouro', 'CFO-R', '87/EAD-RHM', 'Nº 147, de 01 de set de 2026',
    '3416', 'OK', NULL, '{"cronograma": true, "oficio_ead": true, "portaria_bi": true, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": false, "arquivado_siloms": false}'::jsonb, false
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2026 and commission_name = 'Comissão de Inventário Analítico de Material Permanente e de Consumo de Uso Duradouro'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, portaria_bi,
    subprocess_number, report_status, result_bi, steps_json, archived
  )
  select v_org_id, 2026, 'Comissão de Inventário Analítico de Material de Consumo (CFO-X)', 'CFO-X', '103/CFO-X', 'nº 171 de 14 OUT 2026',
    '3402', 'OK', 'BI 193 / 18 nov 2026', '{"cronograma": true, "oficio_ead": true, "portaria_bi": true, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": true, "arquivado_siloms": true}'::jsonb, true
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2026 and commission_name = 'Comissão de Inventário Analítico de Material de Consumo (CFO-X)'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, subprocess_number,
    report_status, report_date, result_bi, steps_json, archived
  )
  select v_org_id, 2025, 'Comissão  de  Inventário  Analítico dos  Bens  Patrimoniais  de  Consumo  de  Material  Aeronáutico  em  Estoque (ESM-S)', 'ESM-S', '82/ESM-S', '2848',
    'OK', '2025-12-09'::date, 'BIO 27 DE 10 FEV 2026', '{"cronograma": true, "oficio_ead": true, "portaria_bi": true, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": true, "arquivado_siloms": true}'::jsonb, true
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2025 and commission_name = 'Comissão  de  Inventário  Analítico dos  Bens  Patrimoniais  de  Consumo  de  Material  Aeronáutico  em  Estoque (ESM-S)'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, subprocess_number,
    report_status, report_date, result_bi, steps_json, archived
  )
  select v_org_id, 2025, 'Comissão de Inventário Analítico de Material Bélico (ESM-MAA)', 'ESM-MAA', '159/EAD-RHM', '2872',
    'OK', '2026-01-14'::date, 'BIO 22 DE 3 FEV 2026', '{"cronograma": true, "oficio_ead": true, "portaria_bi": true, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": true, "arquivado_siloms": true}'::jsonb, true
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2025 and commission_name = 'Comissão de Inventário Analítico de Material Bélico (ESM-MAA)'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, subprocess_number,
    report_status, report_date, result_bi, steps_json, archived
  )
  select v_org_id, 2025, 'Comissão de Inventário Analítico de Material Permanente e de Consumo de Uso Duradouro', 'CFO-R', '130/EAD-RHM', '2774',
    'OK', '2025-11-25'::date, 'BIO 217 DE 25 NOV 2025', '{"cronograma": true, "oficio_ead": true, "portaria_bi": true, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": true, "arquivado_siloms": true}'::jsonb, true
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2025 and commission_name = 'Comissão de Inventário Analítico de Material Permanente e de Consumo de Uso Duradouro'
  );

  insert into public.inventories (
    organization_id, year, commission_name, sector_sigla, portaria, subprocess_number,
    report_status, report_date, result_bi, steps_json, archived
  )
  select v_org_id, 2025, 'Comissão de Inventário Analítico de Material de Consumo (CFO-X)', 'CFO-X', '33/CFO-X', '2837',
    'OK', NULL, 'BIO 16 DE 26 JAN 2026', '{"cronograma": true, "oficio_ead": true, "portaria_bi": true, "reuniao_orientacao": true, "realizacao_inventario": true, "analise_inconsistencias": true, "resultado_bi": true, "arquivado_siloms": true}'::jsonb, true
  where not exists (
    select 1 from public.inventories where organization_id = v_org_id and year = 2025 and commission_name = 'Comissão de Inventário Analítico de Material de Consumo (CFO-X)'
  );

  insert into public.special_processes (
    organization_id, process_type, title, reference_code, sector_sigla, responsible_name,
    status, start_date, due_date, duration_days, steps_json
  )
  select v_org_id, 'agentes_adm', 'Revisão de Agentes da Administração e Substitutos (Novembro)', 'P-ACI-05', 'EAD-RH / CFO-R', 'Cap Max',
    'em_andamento', '2026-11-01'::date, '2026-12-10'::date, NULL, '[{"title": "Confirmar atualização da planilha com EAD-RHM e CFO-R", "done": true}, {"title": "Conferir alterações no Anexo B e rol SIAFI HOD", "done": false}]'::jsonb
  where not exists (
    select 1 from public.special_processes where organization_id = v_org_id and title = 'Revisão de Agentes da Administração e Substitutos (Novembro)'
  );

  insert into public.special_processes (
    organization_id, process_type, title, reference_code, sector_sigla, responsible_name,
    status, start_date, due_date, duration_days, steps_json
  )
  select v_org_id, 'contrato', 'Acompanhamento de Contratos Vigentes e Isenção de Conflito', 'P-ACI-07', 'CFO-F', 'Cap Max',
    'em_andamento', '2026-12-01'::date, '2026-12-30'::date, NULL, '[{"title": "Publicação das designações de ACI e Ordenador de Despesas", "done": true}, {"title": "Publicação da designação do Fiscal / Comissão Fiscalizadora", "done": true}, {"title": "Declaração de Isenção de Conflito de Interesses assinada", "done": false}, {"title": "Contrato anexado ao subprocesso no e-PAG", "done": true}]'::jsonb
  where not exists (
    select 1 from public.special_processes where organization_id = v_org_id and title = 'Acompanhamento de Contratos Vigentes e Isenção de Conflito'
  );

  insert into public.special_processes (
    organization_id, process_type, title, reference_code, sector_sigla, responsible_name,
    status, start_date, due_date, duration_days, steps_json
  )
  select v_org_id, 'inspecao_interna', 'Preparação Visita de Inspeção Interna 2027 (ICA 79-1)', 'P-ACI-06', 'ACI', 'Cap Max',
    'aberto', '2026-12-08'::date, '2027-03-31'::date, NULL, '[{"title": "Enviar minuta de Portaria à EAD (atribuições, cronograma e membros)", "done": false}, {"title": "Publicação da Portaria da Comissão em BI", "done": false}, {"title": "Abrir e-PAG e cadastrar Comissão no SILOMS", "done": false}, {"title": "Reunião com os integrantes da comissão", "done": false}, {"title": "Realização da auditoria interna", "done": false}, {"title": "Consolidação do relatório e publicação da solução do Dirigente Máximo", "done": false}, {"title": "Arquivar processo no SILOMS e enviar relatório ao DCTA", "done": false}]'::jsonb
  where not exists (
    select 1 from public.special_processes where organization_id = v_org_id and title = 'Preparação Visita de Inspeção Interna 2027 (ICA 79-1)'
  );

  if not exists (
    select 1 from public.risks where organization_id = v_org_id and year = 2027 and subprocess_name = 'Realizar Atividades de Ensaios em Voo'
  ) then
    insert into public.risks (
      organization_id, year, subprocess_name, risk_event, causes, consequences, category, is_budgetary,
      responsible_name, responsible_email, responsible_ramal, sector_sigla, designados,
      current_controls, control_design_eval, control_op_eval,
      inherent_impacts, inherent_probability, residual_impacts, residual_probability,
      response_type, urgency, trend, contingency_trigger, contingency_summary,
      start_date, end_date, status
    ) values (
      v_org_id, 2027, 'Realizar Atividades de Ensaios em Voo', 'Diminuição da capacidade de realização da atividade de Ensaios em Voo', '1. Quantidade de pessoal disponível inferior à demanda de campanhas de ensaios

2. Insuficiência de horas de voo para manter a operacionalidade das equipagens de ensaio', '1. Diminuição de pessoal especializado para realizar atividade de Ensaios em Voo

2. Aumento da carga de trabalho do pessoal qualificado em Ensaios em Voo

3. Não atendimento às demandas de serviços de Ensaio em Voo

4. Diminuição da capacidade de análise e da assessoria em Ensaios em Voo

5. Perda da adaptação das equipagens de ensaio nas aeronaves',
      'Estratégico', false,
      'Maj Zanette', 'zanettejvz@fab.mil.br', '7958', 'EEV', 'Maj Vitorassi',
      '1. Adequar o atendimento dos serviços de Ensaios em Voo de acordo com a quantidade de pessoal especializado

2. Propor a reposição de pessoal especializado, por meio de ativação do Curso de Ensaios em Voo (CEV)

3. Realizar gestões para o regresso de pessoal especializado em Ensaios em Voo, após concluir o CCEM ou missão no exterior

4. Priorizar o planejamento das aeronaves para a formação dos alunos do CEV e a manutenção operacional das equipagens de ensaios', 'O sistema de controle é eficaz na gestão de riscos', 'Controle implantado e executado de maneira uniforme pela equipe e na frequência desejada.

Periodicamente os controles são testados e aperfeiçoados',
      '{"gestao": 4, "regulacao": 4, "reputacao": 4, "servicos": 4, "hierarquica": 4, "orcamentario": 4}'::jsonb, 2, '{"gestao": 3, "regulacao": 3, "reputacao": 3, "servicos": 3, "hierarquica": 3, "orcamentario": 3}'::jsonb, 2,
      'Transferir', 3, 3, '1. Quantidade mínima de Piloto de Prova - Asa Fixa: 08

2. Quantidade mínima de Piloto de Prova - Asas Rotativas: 03

3. Quantidade mínima de Engenheiro de Prova - Asa Fixa: 09

4. Quantidade mínima de Engenheiro de Prova - Asas Rotativas: 04', '',
      '2027-01-01'::date, '2027-12-31'::date, 'Não Iniciado'
    )
    returning id into v_risk_id;

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 1, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Realizar o planejamento das solicitações das atividades de Ensaios em Voo para 2027. / Realizar a coordenação dos serviços de Ensaios em Voo previsto para 2027.', 'Adequar o atendimento dos serviços de Ensaios em Voo de acordo com a quantidade de pessoal especializado.', 'Maj Zanette', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Realizar o levantamento das demandas de serviço em Ensaios em Voo para 2027. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Montar a planilha "Tetris" alocando as equipagens (EP e PP) para o cumprimentos das assessorias técnicas e campanhas de Ensaios em Voo, dentro das disponibilidade de pessoal especializado do IPEV. (60%)', 60.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '1 - Ajustar a planilha "Tetris", conforme as evoluções das Campanhas de Ensaios em Voo, buscando mitigar o aumento da carga de trabalho dos EP e PP. (60%)', 60.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '2 - Revisar os Assessoramentos Técnicos e os Relatórios de Ensaios em Voo, após a execução dos serviços de Ensaios em Voo. (40%)', 40.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 2, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Realizar o levantamento de pessoal especializado em Ensaios em Voo que poderiam retornar ao IPEV. / Realizar a análise da viabilidade de formalizar o retorno de militar especializado em Ensaios em Voo ao IPEV. / Realizar gestões para o regresso de pessoal especializado em Ensaios em Voo, após concluir o CCEM ou missão no exterior.', 'Realizar gestões para o regresso de pessoal especializado em Ensaios em Voo, após concluir o CCEM ou missão no exterior.', 'Ten Cel Robson', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Realizar o levantamento dos Engenheiros e Pilotos de Provas que estão em missão no exterior ou servindo em outra OM. (33,4%)', 33.4, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Realizar o levantamento dos Pilotos de Prova que estão cursando o CCEM 2027. (33,3%)', 33.3, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Realizar o levantamento dos Pilotos de Prova que estão indicados para realizar o CCEM no próximo ano. (33,3%)', 33.3, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '1 - Verificar a possibilidade de formalizar o retorno dos Engenheiros e Pilotos de Prova que estão em missão no exterior para o IPEV. (33,3%)', 33.3, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 5, '2 - Verificar o interesse dos Engenheiros e Pilotos de Prova que estão servindo em outra OM em retornar para o IPEV. (33,4%)', 33.4, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 6, '3 - Verificar a possibilidade de indicação dos Pilotos de Prova para o ACSC-DL. (33,3%)', 33.3, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 7, '1 - Após realizar todos os levantamentos e análises, despachar o assunto com o Diretor do IPEV. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 8, '2 - Formalizar as solicitações, conforme o parecer do Diretor de IPEV. (60%)', 60.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 3, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Realizar o planejamento das missões das aeronaves externas (esforço aéreo PACTA). / Priorizar o planejamento das aeronaves externas (esforço aéreo PACTA) para manutenção operacional das equipagens de ensaios.', 'Priorizar o planejamento das aeronaves, com esforço aéreo PACTA, para manutenção operacional das equipagens de ensaios.', 'Maj Zanette', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Receber o quantitativo do esforço PACTA das aeronaves não orgânicas do IPEV. (10%)', 10.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Planejar o consumo do esforço PACTA para manutenção operacional das equipagens de Ensaios em Voo. (90%)', 90.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '1 - Reajustar o planejamento do consumo do esforço PACTA, para manutenção operacional das equipagens de ensaios, conforme a evolução da disponibilidade das aeronaves externas. (15%)', 15.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '2 - Controlar o consumo do esforço PACTA, a fim de manter as equipagens de ensaios adaptadas nas aeronaves para o cumprimento das Campanhas de Ensaio. (85%)', 85.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 4, 'CONTINGÊNCIA', 'Melhorar o Controle Existente',
      'Adequar a prestação dos serviços de Ensaios em Voo à capacidade disponível, buscando seu restabelecimento.', 'Realizar gestões para restabelecer a capacidade na prestação de serviços de Ensaios em Voo, caso seja atingido o gatilho do Risco "Diminuição da capacidade de realização de atividade de Ensaios em Voo".', 'Maj Zanette', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Redefinir junto ao SDT as prioridades de serviços de Ensaios em Voo a serem realizados pelo IPEV.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Verificar a possibilidade de alocar PP e EP não orgânicos para participarem da prestação de serviços em Ensaios em Voo.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Reajustar o Tetris com a capacidade disponível de pessoal especializado em Ensaios em Voo.', 0.0, false
    );
  end if;

  if not exists (
    select 1 from public.risks where organization_id = v_org_id and year = 2027 and subprocess_name = 'Formar Pessoal em Ensaios em Voo'
  ) then
    insert into public.risks (
      organization_id, year, subprocess_name, risk_event, causes, consequences, category, is_budgetary,
      responsible_name, responsible_email, responsible_ramal, sector_sigla, designados,
      current_controls, control_design_eval, control_op_eval,
      inherent_impacts, inherent_probability, residual_impacts, residual_probability,
      response_type, urgency, trend, contingency_trigger, contingency_summary,
      start_date, end_date, status
    ) values (
      v_org_id, 2027, 'Formar Pessoal em Ensaios em Voo', 'Diminuição da capacidade de formação de pessoal especializado  em Ensaios em Voo.', '1. Diminuição de pessoal capacitado para exercer a função de instrutor na Escola de Formação em Ensaios em Voo (EFEV).

2. Falta de meios aéreos para Curso de Ensaios em Voo (CEV).', '1. Perda da capacidade de formação de pessoal especializado em Ensaios em Voo.

2. Dilatação do tempo necessário para concluir a formação de pessoal especializado em Ensaios em Voo.

3. Degradação na qualidade do Curso de Ensaios em Voo (CEV).',
      'Operacional', false,
      'Ten Cel Neto', 'netoazn@fab.mil.br', '4066', 'EFEV', 'Ten Cel Bordignon',
      '1. Manter o fluxo de formação de pessoal especializado em Ensaios em Voo

2. Realizar as coordenações com o Comando de Preparo (COMPREP) para empréstimo de aeronaves para a realização do CEV

3. Realizar parcerias com o Exército Brasileiro e com a Marinha do Brasil, para a utilização de suas aeronaves em fases específias do CEV-AR

4. Ajustar o cronograma do CEV para cumprir o currículo mínimo do curso', 'O sistema de controle é eficaz na gestão de riscos', 'Controle implantado e executado de maneira uniforme pela equipe e na frequência desejada.

Periodicamente os controles são testados e aperfeiçoados.',
      '{"gestao": 4, "regulacao": 4, "reputacao": 4, "servicos": 4, "hierarquica": 4, "orcamentario": 4}'::jsonb, 2, '{"gestao": 2, "regulacao": 2, "reputacao": 2, "servicos": 2, "hierarquica": 2, "orcamentario": 2}'::jsonb, 2,
      'Transferir', 3, 3, '1. No mínimo 03 duplas de ensaios em voo para exercer a função de instrutores para cada curso: CEV-AF e CEV-AR.

2. Para o CEV-AF, a EFEV necessita possuir no mínimo os seguintes meios aéreos orgânicos: 02 T-27, 01 C-95 e 01 U-100.

3. Para o CEV-AR, a EFEV necessita possuir no mínimo os seguintes meios aéreos orgânicos: 01 helicóptero.', '1. Recomposição da disponibilidade de pessoal especializado para instrução no CEV.

2. Recomposição da disponibilidade de meios aéreos necessários à realização do CEV.',
      '2027-01-01'::date, '2027-12-31'::date, 'Não Iniciado'
    )
    returning id into v_risk_id;

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 1, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Promover o cumprimento do currículo mínimo do CEV, considerando a disponibilidade de instrutores e meios aéreos.', 'Ajustar o cronograma do CEV para cumprir o currículo mínimo do curso.', 'Ten Cel Neto', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Planejar as fases do CEV para o cumprimento do PUD. (15%)', 15.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Realizar os ajustes nos QTS conforme a disponibilidade dos instrutores e dos meios aéreos. (80%)', 80.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Informar o Diretor do IPEV, caso vislumbre dificuldades para o cumprimento do currículo mínimo do CEV, dentro do período planejado do curso. (5%)', 5.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 2, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Viabilizar a disponibilidade de meios aéreos do Exército Brasileiro e da Marinha do Brasil para a realização das fases do CEV-AR.', 'Realizar parcerias com o Exército Brasileiro e com a Marinha do Brasil, para a utilização de suas aeronaves em fases específicas do CEV-AR.', 'Ten Cel Neto', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Planejar as fases do CEV-AR. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Verificar as necessidades de aeronaves e esforço aéreo do EB e da MB para cumprir as fases do CEV-AR. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 -Realizar a formalização da solicitação de aeronaves com seu respectivo esforço aéreo ao Exército Brasileiro e à Marinha do Brasil. (60%)', 60.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 3, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Viabilizar a disponibilidade dos meios aéreos necessários à realização das fases do CEV-AF e CEV-AR.', 'Realizar as coordenações com o Comando de Preparo (COMPREP) para empréstimo de aeronaves para a realização do CEV.', 'Ten Cel Neto', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Planejar as fases do CEV-AF e CEV-AR. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 -  Verificar as necessidades de aeronaves COMPREP para cumprir as fases dos Cursos de Ensaios em Voo. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Realizar a solicitação das aeronaves com seus respectivos esforço aéreo para o período para o cumprimento das fases do CEV-AF e CEV-AR. (60%)', 60.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 4, 'CONTINGÊNCIA', 'Melhorar o Controle Existente',
      'Restabelecer a capacidade de formação de pessoal especializado em Ensaios em Voo, mediante adequação dos recursos humanos e meios aéreos disponíveis.', 'Realizar gestões para retornar ao quantitativo mínimo de pessoal especializado para exercer a função de instrutor da EFEV e de disponibilidade dos meios aéreos para o CEV, caso seja atingido o gatilho do Risco "Diminuição da capacidade de formação de pessoal especializado em Ensaios em Voo".', 'Ten Cel Neto', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Verificar a possibilidade de realocação de PP e EP de outros setores do IPEV na EFEV.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Verificar a possibilidade de apoio de PP e EP de outros setores do DCTA para exercer a função de instrutores convidados em algumas atividades específicas do CEV.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Coordenar o empréstimos de aeronaves do COMPREP ou DIRMAB para realização das fases do CEV.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '4 - Informar a situação ao SDT, caso o IPEV não consiga coordenar o empréstimos das aeronaves do COMPREP ou DIRMAB, para a realização das fases do CEV.', 0.0, false
    );
  end if;

  if not exists (
    select 1 from public.risks where organization_id = v_org_id and year = 2027 and subprocess_name = 'Realizar Pesquisa e Desenvolvimento em Ensaios em Voo'
  ) then
    insert into public.risks (
      organization_id, year, subprocess_name, risk_event, causes, consequences, category, is_budgetary,
      responsible_name, responsible_email, responsible_ramal, sector_sigla, designados,
      current_controls, control_design_eval, control_op_eval,
      inherent_impacts, inherent_probability, residual_impacts, residual_probability,
      response_type, urgency, trend, contingency_trigger, contingency_summary,
      start_date, end_date, status
    ) values (
      v_org_id, 2027, 'Realizar Pesquisa e Desenvolvimento em Ensaios em Voo', 'Diminuição da capacidade de realizar pesquisa e desenvolvimento em Ensaios em Voo.', '1. Insuficiência de recurso para realizar pesquisa aplicada em Ensaios em Voo

2. Insuficiência de pessoal capacitado para realizar pesquisa aplicada em Ensaios em Voo', '1. Perda da capacidade de realizar pesquisa aplicada em Ensaios em voo

2. Aumento da carga de trabalho do pessoal qualificado para realizar pesquisa aplicada em Ensaios em Voo

3. Dificuldade em aprovação de novos projetos de pesquisa junto as fundações',
      'Operacional', false,
      'Ten Cel Preisighe', 'preisighemvpv@fab.mil.br', '3477', 'EPD', 'Maj Moro',
      '1. Prospectar novas fundações de fomento à pesquisa aplicada e submeter projetos de pesquisas em Ensaios em voo

2. Captar alunos do ITA para pesquisa aplicada, por meio de trabalho de graduação e de mestrado ou estágios relacionados a Ensaios em Voo

3. Capacitar pessoal interno (MSc e PhD) para a realização de pesquisa aplicada em Ensaios em Voo', 'O sistema de controle é eficaz na gestão de riscos', 'Controle implantado e executado de maneira uniforme pela equipe e na frequência desejada.

Periodicamente os controles são testados e aperfeiçoados.',
      '{"gestao": 4, "regulacao": 4, "reputacao": 4, "servicos": 4, "hierarquica": 4, "orcamentario": 4}'::jsonb, 2, '{"gestao": 2, "regulacao": 2, "reputacao": 2, "servicos": 2, "hierarquica": 2, "orcamentario": 2}'::jsonb, 2,
      'Transferir', 2, 2, '1. Possuir apenas 01 militar ou servidor civil com doutorado na EPD.

2. Não possuir projeto aprovado.', '1. Recomposição da disponibilidade de pessoal qualificado para Pesquisa e Desenvolvimento em Ensaios em Voo.

2. Adequação dos meios disponíveis para continuidade das atividades de Pesquisa e Desenvolvimento em Ensaios em Voo.',
      '2027-01-01'::date, '2027-12-31'::date, 'Não Iniciado'
    )
    returning id into v_risk_id;

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 1, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Promover a qualificação do efetivo para o desenvolvimento da pesquisa aplicada em Ensaios em Voo.', 'Capacitar pessoal interno (MSc e PhD) para a realização de pesquisa aplicada em Ensaios em Voo.', 'Ten Cel Preisighe', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Verificar, no efetivo, os interessados em realizar mestrado e doutorado. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Definir o tema do mestrado e doutorado que colabore com as Pesquisas e Desenvolvimentos do IPEV. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Realizar gestões para viabilizar a execução do mestrado ou doutorado. (30%)', 30.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 2, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Promover a participação de alunos do ITA em atividades de pesquisa aplicada em Ensaios em Voo.', 'Captar alunos do ITA para pesquisa aplicada, por meio de trabalho de graduação e de mestrado ou estágios relacionados a Ensaios em Voo.', 'Ten Cel Preisighe', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Manter a cooperação ITA - IPEV. (25%)', 25.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Verificar, entre os alunos do ITA, os interessados em realizar Estágio, Trabalho de Graduação (TG) ou mestrado, na área de Ensaios em Voo. (15%)', 15.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Definir o tema do Trabalho de Graduação ou Mestrado que colabore com as Pesquisas e Desenvolvimentos do IPEV. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '4 - Realizar gestões para execução do Estágio, Trabalho de Graduação e Mestrado. (30%)', 30.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 3, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Ampliar as oportunidades de fomento à pesquisa aplicada em Ensaios em Voo.', 'Prospectar novas fundações de fomento à pesquisa aplicada e submeter projetos de pesquisas em Ensaios em Voo.', 'Ten Cel Preisighe', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Montar a proposta de projeto em pesquisa em Ensaios em Voo. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 -  Submeter o projeto as fundações de fomento à pesquisa aplicada. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Alocar pessoal capacitado para a planejamento e submeter o projeto. (40%)', 40.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 4, 'CONTINGÊNCIA', 'Melhorar o Controle Existente',
      'Restabelecer a capacidade de Pesquisa e Desenvolvimento em Ensaios em Voo, mediante adequação dos recursos humanos e materiais disponíveis.', 'Realizar gestões para retornar a capacidade de ICT, caso seja atingido o gatilho do Risco "Diminuição da capacidade de realizar pesquisa e desenvolvimento em Ensaios em Voo".', 'Ten Cel Preisighe', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Verificar a possibilidade de transferência de pessoal especializado em Ensaios em Voo, com mestrado ou doutorado, de outros setores do DCTA para o IPEV.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Verificar a possibilidade de transferência de pessoal especializado em Ensaios em Voo, com mestrado ou doutorado, de outras OM da FAB para o IPEV.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Verificar a possibilidade de desenvolver projetos com os meios materiais internos do IPEV.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '4 -  Informar ao SDT as dificuldades em manter a capacitação em Pesquisa e Desenvolvimento em Ensaios em Voo.', 0.0, false
    );
  end if;

  if not exists (
    select 1 from public.risks where organization_id = v_org_id and year = 2027 and subprocess_name = 'Preservar a Integridade da Instituição'
  ) then
    insert into public.risks (
      organization_id, year, subprocess_name, risk_event, causes, consequences, category, is_budgetary,
      responsible_name, responsible_email, responsible_ramal, sector_sigla, designados,
      current_controls, control_design_eval, control_op_eval,
      inherent_impacts, inherent_probability, residual_impacts, residual_probability,
      response_type, urgency, trend, contingency_trigger, contingency_summary,
      start_date, end_date, status
    ) values (
      v_org_id, 2027, 'Preservar a Integridade da Instituição', 'Comprometimento da Integridade da Instituição', '1. Fiscalização de contrato por agente público cuja entidade contratada tenha em seu quadro societário cônjuge, companheiro ou parente em linha reta, colateral ou por afinidade, até o terceiro grau.

2. Exercício de atividade privada, acumulada com cargo público que cause incompatibilidade.

3. Recebimento de presente de quem tenha interesse em decisão do agente público.

4. Assédio moral e sexual no âmbito da OM.', '1. Leniência na fiscalização do serviço prestado ou do material recebido.

2. Prejuízo para as atividades publicas exercidas pelo agente.

3. Leniência nas decisões do agente público.

4. Dano à personalidade, à dignidade ou à integridade física ou psíquica da pessoa assediada.

5. Necessidade de instauração de Sindicância IPM ou PAR.

6. Danos a imagem da FAB.',
      'Integridade', false,
      'Cap Max', 'maxmps@fab.mil.br', '6221', 'ACI', '-',
      '1. Promover amplo conhecimento da Lei 12.813-2013 e suas implicações entre os agentes públicos envolvidos no processo de fiscalização de contratos

2. Promover amplo conhecimento da Lei 12.813/2013 e suas implicações para o efetivo, buscando esclarecer as situações que podem gerar conflitos de interesse entre a atividade privada e o cargo público

3. Promover amplo conhecimento do Decreto 10.889/2021 e as implicações do recebimento de presentes

4. Promover amplo conhecimento à dignidade, à conduta ética, ao respeito e aos direitos da pessoa, independente de gênero

5. Estabelecer um canal de comunicação eficiente para denúncias', 'O sistema de controle é eficaz na gestão de riscos', 'Controle implantado e executado de maneira uniforme pela equipe e na frequência desejada. Periodicamente os controles são testados e aperfeiçoados.',
      '{"gestao": 4, "regulacao": 4, "reputacao": 4, "servicos": 4, "hierarquica": 4, "orcamentario": 4}'::jsonb, 1, '{"gestao": 2, "regulacao": 2, "reputacao": 2, "servicos": 2, "hierarquica": 2, "orcamentario": 2}'::jsonb, 1,
      'Mitigar', 3, 2, '1. Reporte de algum militar ou servidor civil do IPEV com conflito de interesse na atividade privada ou cargo público.

2. Reporte de algum militar ou servidor civil do IPEV recebendo presentes de empresas com interesse em serviços do IPEV ou participando de concorrência para prestação de serviço no Instituto.

3. Reporte de algum militar ou servidor civil do IPEV que faltou com à dignidade, à conduta ética, ao respeito e aos direitos da pessoa, independente de gênero.

4. Reporte de algum militar ou servidor civil do IPEV que cometeu assédio moral ou sexual no âmbito da OM.', '1. Adoção de medidas administrativas para tratamento de condutas que possam comprometer a integridade institucional.

2. Comunicação ao DCTA das ocorrências que possam comprometer a integridade institucional.',
      '2027-01-01'::date, '2027-12-31'::date, 'Não Iniciado'
    )
    returning id into v_risk_id;

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 1, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Realizar palestra e difundir informações sobre o tema "Assédio Moral e Sexual". / Estabelecer um canal de comunicação eficiente para denúncias.', 'Estabelecer um canal de comunicação eficiente para denúncias de assédio moral e sexual.', 'Cap Max', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Elaborar Informativos  de Integridade sobre o tema "Assédio Moral e Sexual, no âmbito da OM", contendo orientações objetivas sobre as condutas que podem caracterizar assédio moral e sexual. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Elaborar informativos contendo situações práticas ou hipotéticas relacionadas ao assédio moral e sexual, indicando as condutas esperadas e os procedimentos a serem adotados. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Divulgar periodicamente as Informativos de Integridade ao efetivo do IPEV, por meio do correio eletrônico institucional, página Intraer, pop-ups ou outros canais internos disponíveis. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '4 - Manter disponíveis e divulgar os canais institucionais destinados à orientação e ao recebimento de denúncias relacionadas ao assédio moral e sexual. (10%)', 10.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 5, '1 - Solicitar apoio da CTI para manter ativo o canal de denúncia à assédio moral ou sexual, na página intraer do IPEV. (15%)', 15.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 6, '2 - A CTI deverá informar o ACI, Vice-Diretor e Diretor do IPEV a ocorrência de denúncia. (5%)', 5.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 7, '3 - Tomar as medidas necessárias para apurar a denúncia e acolher a vítima. (60%)', 60.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 8, '4 - Após a apuração da denúncia, despachar o assunto com o Vice-Diretor e Diretor do IPEV, a fim que sejam adotadas as medidas pertinentes. (20%)', 20.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 2, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Promover amplo conhecimento da Lei 12.813/2013 e suas implicações para o efetivo, buscando esclarecer as situações que podem gerar conflitos de interesse entre a atividade privada e o cargo público. / Realizar as medidas administrativas para corrigir ações de membro do efetivo do IPEV, referente ao exercício de atividade privada incompatível com o cargo público.', 'Promover amplo conhecimento da Lei 12.813/2013 e suas implicações para o efetivo, buscando esclarecer as situações que podem gerar conflitos de interesse entre a atividade privada e o cargo público.', 'Cap Max', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Elaborar Informativos de Integridade sobre a Lei nº 12.813/2013 e as situações que possam caracterizar conflito de interesses entre o exercício de atividade privada e o cargo público. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Elaborar e divulgar situações práticas ou hipotéticas relacionadas ao exercício de atividade privada que possa causar incompatibilidade ou conflito de interesses com o cargo público. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Divulgar periodicamente os conteúdos ao efetivo do IPEV, por meio do correio eletrônico institucional, página Intraer, pop-ups ou outros canais internos disponíveis. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '4 - Manter disponíveis, em local de fácil acesso, as orientações relacionadas ao conflito de interesses e aos canais institucionais para esclarecimento de dúvidas. (10%)', 10.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 5, '1 - Caso tenha ciência de algum militar ou servidor civil do efetivo exerce atividade privada, acumulada com cargo público que cause incompatibilidade, despachar o assunto com o Vice-Diretor e Diretor do IPEV. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 6, '2 - Realizar as ações administrativas pertinentes para corrigir ações do membro do efetivo do IPEV que possa comprometer a Integridade da Instituição. (70%)', 70.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 3, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Promover amplo conhecimento da Lei 12.813/2013 e suas implicações para o efetivo, buscando esclarecer as situações que podem gerar conflitos de interesse entre a atividade privada e o cargo público. / Realizar as ações administrativas para corrigir ações de membro do efetivo do IPEV que venha a exercer a fiscalização de contrato cuja entidade contratada tenha em seu quadro societário cônjuge, companheiro ou parente em linha reta, colateral ou por afinidade, até o terceiro grau.', 'Promover amplo conhecimento da Lei 12.813-2013 e suas implicações entre os agentes públicos envolvidos no processo de fiscalização de contratos.', 'Cap Max', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Elaborar Pílulas de Integridade contendo orientações sobre situações de conflito de interesses relacionadas à fiscalização de contratos. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Elaborar e divulgar situações práticas ou hipotéticas envolvendo a fiscalização de contratos por agente público que possua vínculo pessoal ou familiar com integrantes da entidade contratada. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Divulgar periodicamente os conteúdos aos agentes públicos envolvidos nas atividades de contratação e fiscalização, por meio dos canais institucionais disponíveis. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '4 - Manter disponíveis, em local de fácil acesso, as orientações relacionadas à prevenção e à identificação de situações de conflito de interesses no processo de fiscalização de contratos. (10%)', 10.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 5, '1 - Despachar o assunto com o Vice-Diretor e Diretor do IPEV. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 6, '2 - Realizar as ações administrativas para corrigir o evento da fiscalização do contrato ser realizada por um militar ou servidor civil de uma entidade contratada tenha em seu quadro societário cônjuge, companheiro ou parente em linha reta, colateral ou por afinidade, até o terceiro grau. (70%)', 70.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 4, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Promover amplo conhecimento do Decreto 10.889/2021 e as implicações do recebimento de presentes. / Coibir o recebimento de presente de terceiros por membro do efetivo do Instituto.', 'Promover amplo conhecimento do Decreto 10.889/2021 e as implicações do recebimento de presentes.', 'Cap Max', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Elaborar Informativos de Integridade sobre as implicações do recebimento de presentes ou vantagens por membros do efetivo. (20%)', 20.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Elaborar e divulgar situações práticas ou hipotéticas relacionadas ao recebimento de presentes ou vantagens de terceiros que possuam interesse em decisões ou atividades desenvolvidas pelo agente público. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '3 - Divulgar periodicamente os conteúdos ao efetivo do IPEV, por meio do correio eletrônico institucional, página Intraer, pop-ups ou outros canais internos disponíveis. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '4 - Manter disponíveis, em local de fácil acesso, as orientações relacionadas ao recebimento de presentes e aos procedimentos a serem adotados em caso de dúvida. (10%)', 10.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 5, '1 - Ao tomar ciência do fato, despachar o assunto com o Vice-Diretor e Diretor do IPEV. (30%)', 30.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 6, '2 - Realizar as ações administrativas para corrigir a situação referente ao recebimento de presente de terceiros por um militar ou servidor civil do IPEV. (70%)', 70.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 5, 'CONTINGÊNCIA', 'Melhorar o Controle Existente',
      'Adotar as providências institucionais cabíveis diante da identificação de condutas que possam comprometer a integridade da Instituição.', 'Realizar as ações para combater o assédio moral e sexual, no âmbito da OM; fiscalização de contrato por agente público cuja entidade contratada tenha em seu quadro societário cônjuge, companheiro ou parente em linha reta, colateral ou por afinidade, até o terceiro grau; Exercício de atividade privada, acumulada com cargo público que cause incompatibilidade; e Recebimento de presente de quem tenha interesse em decisão do agente público.', 'Cap Max', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Realizar as atividades administrativas para coibir e corrigir ações dos militares e servidores civis do efetivo que possam comprometer a integridade da Instituição.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Informar ao DCTA as ocorrências que, em razão de sua natureza ou gravidade, demandem providências adicionais no âmbito institucional.', 0.0, false
    );
  end if;

  if not exists (
    select 1 from public.risks where organization_id = v_org_id and year = 2027 and subprocess_name = 'Enfrentar o uso indevido de substâncias psicoativas'
  ) then
    insert into public.risks (
      organization_id, year, subprocess_name, risk_event, causes, consequences, category, is_budgetary,
      responsible_name, responsible_email, responsible_ramal, sector_sigla, designados,
      current_controls, control_design_eval, control_op_eval,
      inherent_impacts, inherent_probability, residual_impacts, residual_probability,
      response_type, urgency, trend, contingency_trigger, contingency_summary,
      start_date, end_date, status
    ) values (
      v_org_id, 2027, 'Enfrentar o uso indevido de substâncias psicoativas', 'Uso indevido de substâncias psicoativas', '1. Falta de informações adequadas sobre substâncias psicoativas e seus efeitos.

2. Situações de vulnerabilidade, frustração, desmotivação ou desengajamento.

3. Dificuldades nos relacionamentos interpessoais e vínculos sociais negativos.

4. Facilidade de acesso a álcool e outras substâncias psicoativas fora do ambiente de trabalho.

5. Histórico pessoal ou familiar associado ao uso ou abuso de substâncias psicoativas.

6. Insuficiência de ações de sensibilização, conscientização e fortalecimento dos fatores de proteção.', '1. Prejuízos à saúde física e mental e ao bem-estar do integrante do efetivo.

2. Absenteísmo, redução da produtividade e comprometimento da qualidade do trabalho.

3. Comprometimento da segurança nas atividades desenvolvidas pela OM.

4. Problemas de ordem familiar, financeira, administrativa, policial ou judicial.

5. Necessidade de acolhimento, avaliação, tratamento e acompanhamento por estruturas especializadas.

6. Danos à imagem institucional.',
      'Integridade', false,
      'Maj Fonseca', 'fonsecaafm@fab.mil.br', '7800', 'SMA', '-',
      '1. Promover ações de sensibilização e conscientização previstas no PVV-ATS sobre o uso indevido ou abusivo de álcool, tabaco e outras substâncias psicoativas.

2. Divulgar ao efetivo campanhas e materiais educativos produzidos pelos órgãos competentes do COMAER.', 'O sistema de controle é eficaz na gestão de riscos', 'Controle a ser implantado e executado de maneira uniforme pela equipe e na frequência desejada. Periodicamente os controles serão testados e aperfeiçoados.',
      '{"gestao": 4, "regulacao": 4, "reputacao": 4, "servicos": 4, "hierarquica": 4, "orcamentario": 4}'::jsonb, 1, '{"gestao": 2, "regulacao": 2, "reputacao": 2, "servicos": 2, "hierarquica": 2, "orcamentario": 2}'::jsonb, 1,
      'Mitigar', 3, 2, '1. Identificação ou reporte de indícios de possível uso indevido de substâncias psicoativas por integrante do efetivo.

2. Identificação de indicadores previstos na DCA 160-1 associados a indícios de possível uso indevido de substâncias psicoativas.

3. Resultado positivo em exame toxicológico realizado conforme os protocolos estabelecidos na legislação aplicável.', '1. Acolhimento e encaminhamento dos casos identificados para avaliação pela estrutura competente.

2. Comunicação aos órgãos competentes das ocorrências relacionadas ao uso indevido de substâncias psicoativas.',
      '2027-01-01'::date, '2027-12-31'::date, 'Não Iniciado'
    )
    returning id into v_risk_id;

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 1, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Promover a conscientização do efetivo para a prevenção ao uso indevido de substâncias psicoativas. / Difundir orientações preventivas sobre o uso indevido de substâncias psicoativas.', 'Promover ações de sensibilização e conscientização previstas no PVV-ATS sobre o uso indevido ou abusivo de álcool, tabaco e outras substâncias psicoativas.', 'Maj Fonseca', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Planejar palestra de sensibilização e conscientização sobre o uso indevido de substâncias psicoativas. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Realizar a palestra ao efetivo do IPEV. (60%)', 60.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 3, '1 - Elaborar informativo com orientações sobre fatores de risco e de proteção. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 4, '2 - Divulgar o informativo ao efetivo do IPEV. (60%)', 60.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 2, 'PREVENTIVA', 'Melhorar o Controle Existente',
      'Ampliar a divulgação de informações preventivas sobre o uso indevido de substâncias psicoativas.', 'Divulgar ao efetivo campanhas e materiais educativos produzidos pelos órgãos competentes do COMAER.', 'Maj Fonseca', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Selecionar campanhas e materiais educativos produzidos pelos órgãos competentes do COMAER. (40%)', 40.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Divulgar os materiais selecionados ao efetivo do IPEV. (60%)', 60.0, false
    );

    insert into public.risk_action_plans (
      organization_id, risk_id, line_number, plan_type, objective, what_title, plan_summary, who_name, where_location, when_range
    ) values (
      v_org_id, v_risk_id, 3, 'CONTINGÊNCIA', 'Melhorar o Controle Existente',
      'Adotar as providências institucionais cabíveis diante da identificação de possível uso indevido de substâncias psicoativas.', 'Realizar o encaminhamento e as providências institucionais cabíveis quando identificada situação relacionada ao uso indevido de substâncias psicoativas.', 'Maj Fonseca', 'IPEV', 'De 01/01/2027 a 31/12/2027'
    )
    returning id into v_plan_id;

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 1, '1 - Realizar o acolhimento e, quando necessário, encaminhar o integrante para avaliação pela estrutura competente do SISAU, por intermédio do responsável designado.', 0.0, false
    );

    insert into public.risk_action_items (
      organization_id, plan_id, item_order, description, weight_percent, completed
    ) values (
      v_org_id, v_plan_id, 2, '2 - Informar ao DCTA as ocorrências que, em razão de sua natureza ou gravidade, demandem providências adicionais no âmbito institucional.', 0.0, false
    );
  end if;

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Sistemas Corporativos', 'SILOMS (Aquisição e Contratos)', 'https://www.siloms.intraer/', 'Documentos na Unidade, Documentos para Assinatura e e-PAG.', 1
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'SILOMS (Aquisição e Contratos)'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Sistemas Corporativos', 'SIGADAER', 'https://www.sigadaer.intraer/', 'Caixa de entrada, ofícios, conferência de portarias e processos.', 2
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'SIGADAER'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Sistemas Corporativos', 'Zimbra IPEV', 'https://webmail.fab.mil.br/', 'Correio institucional da Assessoria de Controle Interno.', 3
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'Zimbra IPEV'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Finanças e Orçamento', 'Tesouro Gerencial (TG)', 'https://www.tesourogerencial.tesouro.gov.br/', 'Execução orçamentária, restos a pagar e relatório DGC (PCASP 26).', 4
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'Tesouro Gerencial (TG)'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Finanças e Orçamento', 'SIAFI Web', 'https://siafi.tesouro.gov.br/', 'Mensagens SIAFI e Conformidade dos Operadores (REGCONFOP até dia 5).', 5
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'SIAFI Web'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Finanças e Orçamento', 'SIAFI HOD / Rol de Agentes', 'https://siafi.tesouro.gov.br/', 'Atualização do Rol dos Agentes da Administração (Manual G Módulo 13).', 6
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'SIAFI HOD / Rol de Agentes'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Finanças e Orçamento', 'AEC-SEFA (SUCONT / DIREF)', 'https://www.sefa.intraer/', 'Sistema Eletrônico de Contas para envio mensal do DGC (dias 8 a 15).', 7
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'AEC-SEFA (SUCONT / DIREF)'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Finanças e Orçamento', 'Portal da Transparência', 'https://portaldatransparencia.gov.br/', 'Consulta de restos a pagar e execução de contratos federais.', 8
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'Portal da Transparência'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Gestão e Pessoal', 'GPAER', 'https://www.gpaer.intraer/', 'Lançamento mensal dos percentuais da ACI, Riscos e Calendário Administrativo.', 9
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'GPAER'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Gestão e Pessoal', 'SCDP', 'https://www2.scdp.gov.br/', 'Conferência diária de PCDP provenientes da CFO-F para despacho.', 10
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'SCDP'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Gestão e Pessoal', 'SIGPES / Portal da OM', 'https://www.portalom.intraer/', 'Itens Financeiros, confecção e aprovação de itens de Boletim Interno.', 11
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'SIGPES / Portal da OM'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Gestão e Pessoal', 'NGI (Página do GAP-SJ)', 'https://www.gapsj.intraer/', 'Consulta diária de Itens Financeiros e comunicados do GAP-SJ.', 12
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'NGI (Página do GAP-SJ)'
  );

  insert into public.quick_links (organization_id, category, name, url, description, sort_order)
  select v_org_id, 'Arquivos Internos', 'Nuvem do IPEV (Despachos / Calendário)', 'https://nuvem.ipev.intraer/', 'Pasta de despachos em PDF com o Diretor e calendário de eventos.', 13
  where not exists (
    select 1 from public.quick_links where organization_id = v_org_id and name = 'Nuvem do IPEV (Despachos / Calendário)'
  );
end $$;
