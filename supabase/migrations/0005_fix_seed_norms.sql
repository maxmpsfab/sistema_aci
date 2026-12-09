-- 0005: Correções nas normas do cadastro inicial (IPEV), conferidas na ICA 179-1/2020
-- - MCA 172-3 e MCA 172-4: títulos e resumos conforme o item 1.3.2 da ICA 179-1.
-- - ICA 174-3: o Anexo G é o Controle de Procedimentos de Ressarcimento ao Erário (ICA 174-3/2018).
-- - "MCA 174-3" não existe na ICA 179-1: o Anexo G dos PAG é da própria ICA 179-1.
--   O vínculo da PCM passa para a ICA 179-1, a referência "MCA 174-3" é removida
--   e o item 17 da PCM deixa de citá-la.
-- - Módulos do repositório indicam a qual manual pertencem.
-- Idempotente.

do $$
declare
  v_org_id bigint;
  v_ica179 bigint;
  v_pcm bigint;
begin
  select id into v_org_id from public.organizations where sigla = 'IPEV';
  if v_org_id is null then
    raise notice 'Organização IPEV não encontrada; nada a fazer.';
    return;
  end if;

  update public.legislations
     set title = 'Manual de Execução Orçamentária, Financeira e Patrimonial do Comando da Aeronáutica (Digital)',
         summary = 'Manual digital da SEFA/DIREF organizado em módulos (ex.: Módulo 3 receitas/GRU, Módulo 7 execução patrimonial, Módulo 13 demonstração da execução contábil e anexos 13A a 13O, Módulo 19 apropriação de custos). Base dos demonstrativos da PCM, do DGC e do rol de agentes no SIAFI. Citado no item 1.3.2 c da ICA 179-1.'
   where organization_id = v_org_id and code = 'MCA 172-3';

  update public.legislations
     set title = 'Manual de Procedimentos das Unidades de Apoio e Apoiadas (Digital)',
         summary = 'Manual digital da SEFA com os procedimentos entre unidades de apoio e apoiadas (ex.: Módulo 7 alterações patrimoniais, Módulo 14 controle interno, Módulo 15 prestação de contas e PAG, item 15.1.3.1 b do Anexo N). Citado no item 1.3.2 d da ICA 179-1.'
   where organization_id = v_org_id and code = 'MCA 172-4';

  update public.legislations
     set title = 'Controle de Procedimentos de Ressarcimento ao Erário (ICA 174-3/2018)',
         summary = 'Anexo G — Controle de Procedimentos de Ressarcimento ao Erário: remessa ao CENCIAR até o 10º dia útil quando houver processo de ressarcimento em andamento (FAX 3/SCCO/292).'
   where organization_id = v_org_id and code = 'ICA 174-3';

  update public.subject_legislations sl
     set article_reference = 'Anexo G — Controle de Procedimentos de Ressarcimento ao Erário'
    from public.legislations l
   where l.id = sl.legislation_id and l.organization_id = v_org_id and l.code = 'ICA 174-3'
     and sl.article_reference = 'Anexo G + FAX 3/SCCO/292';

  -- PAG: vínculo da PCM passa da "MCA 174-3" para a ICA 179-1 (Anexo G)
  select id into v_ica179 from public.legislations where organization_id = v_org_id and code = 'ICA 179-1';
  select id into v_pcm from public.subjects where organization_id = v_org_id and name = 'Prestação de Contas Mensal (PCM) e Anexos';
  if v_ica179 is not null and v_pcm is not null then
    insert into public.subject_legislations (organization_id, subject_id, legislation_id, article_reference, deadline_rule, practical_notes)
    values (v_org_id, v_pcm, v_ica179, 'Anexo G — Processos Administrativos de Gestão (PAG)', 'Mensal',
            'Acompanhamento mensal dos PAG pela EAD-RH/ACI. Procedimentos no Módulo 13 do MCA 172-3 e no Módulo 15 do MCA 172-4 (item 4.1.5 da ICA 179-1).')
    on conflict (subject_id, legislation_id, article_reference) do nothing;
  end if;
  delete from public.legislations
   where organization_id = v_org_id and code = 'MCA 174-3' and file_path is null;

  -- PCM: nome do item 17 sem a referência inexistente
  update public.pcm_documents
     set title = 'Anexo G - Mapa de Acompanhamento dos PAG'
   where organization_id = v_org_id and title = 'Anexo G - Mapa de Acompanhamento dos PAG (MCA 174-3)';

  -- Módulos do repositório: indicar o manual de origem
  update public.legislations l
     set summary = 'Módulo do ' || v.manual || ' (Digital). ' || l.summary
    from (values
      ('Módulo 3 - Contabilização de Receitas', 'MCA 172-3'),
      ('Módulo 7 - Execução Patrimonial', 'MCA 172-3'),
      ('Módulo 13 - Demonstração da Execução Contábil', 'MCA 172-3'),
      ('Módulo 19 - Apropriação de Custos', 'MCA 172-3'),
      ('Módulo 14 - Controle Interno', 'MCA 172-4')
    ) as v(code, manual)
   where l.organization_id = v_org_id and l.code = v.code
     and coalesce(l.summary, '') not like 'Módulo do %';
end
$$;
