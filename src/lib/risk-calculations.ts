import type { ImpactCriteria, Risk, RiskActionItem, RiskActionPlan } from "./types";

export const AHP_WEIGHTS: Record<keyof ImpactCriteria, number> = {
  gestao: 0.15,
  regulacao: 0.17,
  reputacao: 0.12,
  servicos: 0.18,
  hierarquica: 0.13,
  orcamentario: 0.25,
};

export const IMPACT_LABELS: Record<keyof ImpactCriteria, string> = {
  gestao: "Esforço da Gestão (15%)",
  regulacao: "Regulação (17%)",
  reputacao: "Reputação (12%)",
  servicos: "Serviços à Sociedade (18%)",
  hierarquica: "Intervenção Hierárquica (13%)",
  orcamentario: "Valor Orçamentário (25%)",
};

export const PROBABILITY_SCALE = [
  { value: 1, label: "Raro", pct: "< 10%" },
  { value: 2, label: "Improvável", pct: ">= 10% a <= 30%" },
  { value: 3, label: "Possível", pct: "> 30% a <= 50%" },
  { value: 4, label: "Provável", pct: "> 50% a <= 90%" },
  { value: 5, label: "Quase Certo", pct: "> 90%" },
] as const;

export const URGENCY_SCALE = [
  { value: 1, label: "Pode Esperar" },
  { value: 2, label: "Pouco Urgente" },
  { value: 3, label: "O Mais Rápido Possível" },
  { value: 4, label: "É Urgente" },
  { value: 5, label: "Precisa de Ação Imediata" },
] as const;

export const TREND_SCALE = [
  { value: 1, label: "Não Irá Mudar" },
  { value: 2, label: "Irá Piorar a Longo Prazo" },
  { value: 3, label: "Irá Piorar" },
  { value: 4, label: "Irá Piorar em Pouco Tempo" },
  { value: 5, label: "Irá Piorar Rapidamente" },
] as const;

export type RiskLevelLabel =
  | "Risco Pequeno"
  | "Risco Moderado"
  | "Risco Alto"
  | "Risco Crítico";

export function classifyImpactName(roundedImpact: number): string {
  switch (Math.round(roundedImpact)) {
    case 1:
      return "INSIGNIFICANTE";
    case 2:
      return "PEQUENO";
    case 3:
      return "MODERADO";
    case 4:
      return "GRANDE";
    case 5:
      return "CATASTRÓFICO";
    default:
      return "MODERADO";
  }
}

export function classifyRiskLevel(gravity: number): RiskLevelLabel {
  if (gravity < 4) return "Risco Pequeno";
  if (gravity < 7) return "Risco Moderado";
  if (gravity < 15) return "Risco Alto";
  return "Risco Crítico";
}

export function riskLevelToGpaerScore(level: RiskLevelLabel): number {
  switch (level) {
    case "Risco Pequeno":
      return 2;
    case "Risco Moderado":
      return 3;
    case "Risco Alto":
      return 4;
    case "Risco Crítico":
      return 5;
  }
}

export function computeWeightedAhpImpact(impacts: ImpactCriteria): number {
  let num = 0;
  let den = 0;
  (Object.keys(AHP_WEIGHTS) as Array<keyof ImpactCriteria>).forEach((k) => {
    const val = Number(impacts[k] ?? 0);
    if (val > 0) {
      num += val * AHP_WEIGHTS[k];
      den += AHP_WEIGHTS[k];
    }
  });
  return den > 0 ? Number((num / den).toFixed(2)) : 0;
}

export function computeAverageImpact(impacts: ImpactCriteria): number {
  const vals = (Object.keys(AHP_WEIGHTS) as Array<keyof ImpactCriteria>).map((k) =>
    Number(impacts[k] ?? 0)
  );
  const sum = vals.reduce((acc, v) => acc + v, 0);
  return Number((sum / vals.length).toFixed(2));
}

export interface RiskCalculatedScores {
  inherentImpactAvg: number;
  inherentImpactAhp: number;
  inherentImpactRounded: number;
  inherentImpactLabel: string;
  inherentGravity: number;
  inherentLevel: RiskLevelLabel;
  inherentGpaer: number;
  residualImpactAvg: number;
  residualImpactAhp: number;
  residualImpactRounded: number;
  residualImpactLabel: string;
  residualGravity: number;
  residualLevel: RiskLevelLabel;
  residualGpaer: number;
  gutGravity: number;
  gutScore: number;
}

export function calculateRiskScores(
  risk: Pick<
    Risk,
    | "inherent_impacts"
    | "inherent_probability"
    | "residual_impacts"
    | "residual_probability"
    | "urgency"
    | "trend"
  >
): RiskCalculatedScores {
  const inhAvg = computeAverageImpact(risk.inherent_impacts);
  const inhAhp = computeWeightedAhpImpact(risk.inherent_impacts);
  const inhRounded = Math.min(5, Math.max(1, Math.round(inhAvg)));
  const inhGravity = inhRounded * Math.round(risk.inherent_probability);
  const inhLevel = classifyRiskLevel(inhGravity);
  const inhGpaer = riskLevelToGpaerScore(inhLevel);

  const resAvg = computeAverageImpact(risk.residual_impacts);
  const resAhp = computeWeightedAhpImpact(risk.residual_impacts);
  const resRounded = Math.min(5, Math.max(1, Math.round(resAvg)));
  const resGravity = resRounded * Math.round(risk.residual_probability);
  const resLevel = classifyRiskLevel(resGravity);
  const resGpaer = riskLevelToGpaerScore(resLevel);

  const gutScore = inhGpaer * risk.urgency * risk.trend;

  return {
    inherentImpactAvg: inhAvg,
    inherentImpactAhp: inhAhp,
    inherentImpactRounded: inhRounded,
    inherentImpactLabel: classifyImpactName(inhRounded),
    inherentGravity: inhGravity,
    inherentLevel: inhLevel,
    inherentGpaer: inhGpaer,
    residualImpactAvg: resAvg,
    residualImpactAhp: resAhp,
    residualImpactRounded: resRounded,
    residualImpactLabel: classifyImpactName(resRounded),
    residualGravity: resGravity,
    residualLevel: resLevel,
    residualGpaer: resGpaer,
    gutGravity: inhGpaer,
    gutScore,
  };
}

/**
 * Calcula progresso percentual (0-100) de um plano de acao 5W2H.
 * Quando ha pesos > 0, usa a soma ponderada normalizada pelo total de pesos positivos.
 * Para planos de contingencia (pesos = 0), usa contagem simples dos itens concluidos.
 */
export function calculatePlanProgress(items: Pick<RiskActionItem, "weight_percent" | "completed">[]): number {
  if (items.length === 0) return 0;
  const totalWeight = items.reduce((acc, it) => acc + Number(it.weight_percent || 0), 0);
  if (totalWeight > 0) {
    const doneWeight = items
      .filter((it) => it.completed)
      .reduce((acc, it) => acc + Number(it.weight_percent || 0), 0);
    return Math.round((doneWeight / totalWeight) * 100);
  }
  const doneCount = items.filter((it) => it.completed).length;
  return Math.round((doneCount / items.length) * 100);
}

/**
 * Calcula percentual global de execucao das acoes preventivas do risco (para GPAER).
 */
export function calculateRiskOverallProgress(
  plans: Array<Pick<RiskActionPlan, "plan_type"> & { items: Pick<RiskActionItem, "weight_percent" | "completed">[] }>
): number {
  const preventivePlans = plans.filter((p) => p.plan_type === "PREVENTIVA" && p.items.length > 0);
  const target = preventivePlans.length > 0 ? preventivePlans : plans.filter((p) => p.items.length > 0);
  if (target.length === 0) return 0;
  const sum = target.reduce((acc, p) => acc + calculatePlanProgress(p.items), 0);
  return Math.round(sum / target.length);
}
