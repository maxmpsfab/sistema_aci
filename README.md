# SACI — Sistema da Assessoria de Controle Interno (Multi-OM)

Sistema web de Controle Interno desenvolvido com **Next.js (App Router + TypeScript)**, **Tailwind CSS** e **Supabase** para hospedagem na **Vercel**, com suporte a **múltiplas Organizações Militares (Multi-OM)** isoladas por Row Level Security (RLS), autenticação automática sem confirmação de e-mail, identidade visual inspirada no COMPRAER e carga inicial completa dos procedimentos e controles do IPEV.

## Módulos Implementados

1. **Início (Dashboard Executivo)**: KPIs operacionais, gráfico cronograma interativo (Gantt) por Mês/Trimestre/Ano, fila de ação prioritária e checklist diário (`P-ACI-01`).
2. **Tarefas & Checklists**: Obrigações recorrentes com cálculo automático de dias úteis e feriados da OM, checklist de sistemas (diário/semanal/mensal/anual), Despachos com o Diretor (`P-ACI-10`) e Restos a Pagar (`P-ACI-15`).
3. **Calendário Administrativo**: Visão mensal com feriados e marcos regulatórios (`2º`, `3º`, `10º dia útil`, `Antepenúltimo dia útil` e `D-7..D+7` da PCM).
4. **Prestação de Contas (PCM) & DGC**: Matriz anual completa (`JAN` a `DEZ`), painel de cobrança por setor, planejador automático da Reunião de PCM (`P-ACI-04`) e rastreador do DGC / AEC-SEFA (`P-ACI-03`).
5. **Assuntos & Legislações de Referência**: Base normativa N:N com busca instantânea em Português (`tsvector` + `unaccent` + trigram) pesquisável por **Assunto** ou por **Legislação**.
6. **Inventários Analíticos (`P-ACI-14`)**: Controle por exercício das comissões (`ESM-S`, `ESM-MAA`, `CFO-R`, `CFO-X`) com portarias, BI, subprocessos SILOMS e etapas.
7. **Processos Especiais & Biblioteca de POPs (`P-ACI-01` a `P-ACI-15`)**: Fluxos guiados (`Comissionamento`, `GRAT REP`, `Inspeção Interna`, `Contratos`, `BMP`, `Agentes da Administração`) e textos padrão copiáveis.
8. **Gestão de Riscos & 5W2H**: Calculadora AHP, Matriz de Riscos 5×5, Ranking GUT e cálculo automático de percentual para lançamento no GPAER.
9. **Mundo Eletrônico & Configurações Multi-OM**: Atalhos rápidos, código de convite da OM, gestão de equipe (`aci_admin` / `auxiliar`), setores e feriados.

---

## Configuração do Supabase (`tgastymzihsiujmykmkc`)

1. Acesse o projeto **`https://supabase.com/dashboard/project/tgastymzihsiujmykmkc`**.
2. Abra **SQL Editor** e execute os dois scripts na ordem:
   - [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql)
   - [`supabase/migrations/0002_seed_ipev_data.sql`](supabase/migrations/0002_seed_ipev_data.sql)
3. Para **autenticação automática sem confirmação por e-mail**:
   - Vá em **Authentication → Sign In / Providers → Email** e desative **Confirm email**.
   - Em **Authentication → URL Configuration**, adicione a URL do deploy da Vercel em **Site URL** e **Redirect URLs**.
4. Copie a **Project URL** e a **Publishable Key** (`sb_publishable_...`) em **Settings → API Keys**.

---

## Deploy na Vercel

1. Conecte este repositório GitHub na **Vercel**.
2. Em **Settings → Environment Variables**, adicione:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://tgastymzihsiujmykmkc.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
3. Faça o deploy.
4. No primeiro acesso à tela `/login`, clique em **Criar Conta (Auto-Login)** e informe o código de convite do IPEV:
   - **Código inicial do IPEV:** `IPEV-ACI-2026` *(o primeiro usuário cadastrado nesta OM recebe automaticamente o perfil `aci_admin`; os auxiliares recebem `auxiliar`)*.
   - Usuários de outras OMs podem escolher **Cadastrar nova OM** no mesmo formulário, criando seu próprio espaço isolado por RLS.

---

## Desenvolvimento Local & Testes

```bash
npm install
npx tsx src/lib/__tests__/domain.test.ts
npm run lint
npm run build
npm run dev
```
