import assert from "node:assert/strict";
import {
  addBusinessDays,
  buildHolidaySet,
  computePcmMeetingMilestones,
  generateMonthlyObligations,
  nthBusinessDayOfMonth,
  nthLastBusinessDayOfMonth,
} from "../business-days";
import {
  calculatePlanProgress,
  calculateRiskOverallProgress,
  calculateRiskScores,
} from "../risk-calculations";
import { searchNormativeLocally } from "../normative-search";
import { getInitialDemoWorkspace } from "../demo-data";

// 1. Testes de Dias Uteis Brasileiros (Dezembro 2026: dia 1 = Terca, 2 = Quarta, 3 = Quinta, 25 = Natal)
const holidays = [
  { holiday_date: "2026-12-25" },
  { holiday_date: "2026-11-20" },
];
const hSet = buildHolidaySet(holidays);

assert.equal(nthBusinessDayOfMonth(2026, 12, 2, hSet), "2026-12-02");
assert.equal(nthBusinessDayOfMonth(2026, 12, 3, hSet), "2026-12-03");
assert.equal(nthBusinessDayOfMonth(2026, 12, 10, hSet), "2026-12-14");
// Ultimos dias uteis de Dezembro 2026 (31=Qui, 30=Qua, 29=Ter -> antepenultimo = 29)
assert.equal(nthLastBusinessDayOfMonth(2026, 12, 1, hSet), "2026-12-31");
assert.equal(nthLastBusinessDayOfMonth(2026, 12, 3, hSet), "2026-12-29");

// Teste com feriado em 25/12 (Sexta): 1 dia util antes de 28/12 (Seg) deve pular fim de semana e 25/12 -> 24/12
assert.equal(addBusinessDays("2026-12-28", -1, hSet), "2026-12-24");

// Marcos D-7 a D+7 da Reuniao de PCM (Dia D = 2026-12-17)
const milestones = computePcmMeetingMilestones("2026-12-17", holidays);
assert.equal(milestones.length, 7);
assert.equal(milestones.find((m) => m.key === "d_minus_7_convocacao")?.dueDate, "2026-12-08");
assert.equal(milestones.find((m) => m.key === "d_minus_3_slides")?.dueDate, "2026-12-14");
assert.equal(milestones.find((m) => m.key === "d_minus_2_minuta_ata")?.dueDate, "2026-12-15");
assert.equal(milestones.find((m) => m.key === "d_plus_2_ata_bi")?.dueDate, "2026-12-21");
assert.equal(milestones.find((m) => m.key === "d_plus_7_siloms")?.dueDate, "2026-12-29");

// 2. Geracao de Obrigacoes Mensais com seed real do IPEV
const ipev = getInitialDemoWorkspace("IPEV");
const decObligations = generateMonthlyObligations(
  ipev.taskTemplates,
  2026,
  12,
  ipev.holidays,
  ipev.taskInstances
);
assert.ok(decObligations.length >= 10, "Deve gerar obrigacoes recorrentes de dezembro");
const reinclusaoDec = decObligations.find((o) => o.title.includes("Reinclusão"));
assert.ok(reinclusaoDec, "Mes par (Dezembro) deve incluir Relatorio de Reinclusao");

const novObligations = generateMonthlyObligations(
  ipev.taskTemplates,
  2026,
  11,
  ipev.holidays
);
const reinclusaoNov = novObligations.find((o) => o.title.includes("Reinclusão"));
assert.equal(reinclusaoNov, undefined, "Mes impar (Novembro) nao deve gerar Reinclusao");
const agentesNov = novObligations.find((o) => o.title.includes("Agentes da Administração"));
assert.ok(agentesNov, "Novembro deve incluir revisao de Agentes da Administracao");

// 3. Calculos de Gestao de Riscos (AHP, 5x5, GPAER, GUT e 5W2H)
const riscoIntegridade = ipev.risks.find((r) =>
  r.subprocess_name.includes("Preservar a Integridade")
);
assert.ok(riscoIntegridade, "Risco de Integridade deve existir no seed");
const scores = calculateRiskScores(riscoIntegridade);
assert.equal(scores.inherentGravity, 4);
assert.equal(scores.inherentLevel, "Risco Moderado");
assert.equal(scores.inherentGpaer, 3);
assert.equal(scores.residualGravity, 2);
assert.equal(scores.residualLevel, "Risco Pequeno");
assert.equal(scores.gutScore, 18); // 3 * 3 * 2 = 18

const pctPlan = calculatePlanProgress([
  { weight_percent: 40, completed: true },
  { weight_percent: 60, completed: false },
]);
assert.equal(pctPlan, 40);

const pctOverall = calculateRiskOverallProgress([
  {
    plan_type: "PREVENTIVA",
    items: [
      { weight_percent: 50, completed: true },
      { weight_percent: 50, completed: false },
    ],
  },
  {
    plan_type: "CONTINGÊNCIA",
    items: [{ weight_percent: 0, completed: false }],
  },
]);
assert.equal(pctOverall, 50);

// 4. Busca Bidirecional Assunto <-> Legislacao sem acentos
const searchPatrimonio = searchNormativeLocally(
  "patrimonio",
  "subject",
  ipev.subjects,
  ipev.legislations,
  ipev.subjectLegislations
);
assert.ok(
  searchPatrimonio.subjects.some((s) =>
    s.legislations.some((l) => l.code === "ICA 179-1")
  ),
  "Busca por assunto 'patrimonio' deve retornar vinculo com ICA 179-1"
);

const searchNorma = searchNormativeLocally(
  "179-1",
  "legislation",
  ipev.subjects,
  ipev.legislations,
  ipev.subjectLegislations
);
assert.ok(
  searchNorma.legislations.some((l) => l.code === "ICA 179-1" && l.subjects.length >= 4),
  "Busca por legislacao '179-1' deve retornar assuntos vinculados"
);

console.log("ALL SACI DOMAIN TESTS PASSED OK!");
