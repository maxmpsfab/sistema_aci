import type { Holiday, TaskInstance, TaskTemplate } from "./types";

export function parseISODateUTC(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatISODateUTC(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysISO(iso: string, days: number): string {
  const dt = parseISODateUTC(iso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatISODateUTC(dt);
}

export function diffDaysISO(startISO: string, endISO: string): number {
  const a = parseISODateUTC(startISO).getTime();
  const b = parseISODateUTC(endISO).getTime();
  return Math.round((b - a) / 86400000);
}

export function daysInMonthUTC(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function buildHolidaySet(holidays: Pick<Holiday, "holiday_date">[]): Set<string> {
  return new Set(holidays.map((h) => h.holiday_date));
}

export function isBusinessDay(iso: string, holidaySet: Set<string>): boolean {
  const dt = parseISODateUTC(iso);
  const dow = dt.getUTCDay();
  if (dow === 0 || dow === 6) return false;
  return !holidaySet.has(iso);
}

export function nthBusinessDayOfMonth(
  year: number,
  month: number,
  nth: number,
  holidaySet: Set<string>
): string {
  const totalDays = daysInMonthUTC(year, month);
  let count = 0;
  let lastBusiness = "";
  for (let d = 1; d <= totalDays; d++) {
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    if (isBusinessDay(iso, holidaySet)) {
      count++;
      lastBusiness = iso;
      if (count === nth) return iso;
    }
  }
  return (
    lastBusiness ||
    `${year}-${String(month).padStart(2, "0")}-${String(totalDays).padStart(2, "0")}`
  );
}

/**
 * nthLast = 1 -> ultimo dia util do mes
 * nthLast = 2 -> penultimo dia util
 * nthLast = 3 -> antepenultimo dia util (P-ACI-04: abertura dos subprocessos PCM)
 */
export function nthLastBusinessDayOfMonth(
  year: number,
  month: number,
  nthLast: number,
  holidaySet: Set<string>
): string {
  const totalDays = daysInMonthUTC(year, month);
  let count = 0;
  let firstBusiness = "";
  for (let d = totalDays; d >= 1; d--) {
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    if (isBusinessDay(iso, holidaySet)) {
      count++;
      firstBusiness = iso;
      if (count === nthLast) return iso;
    }
  }
  return firstBusiness || `${year}-${String(month).padStart(2, "0")}-01`;
}

export function addBusinessDays(
  baseISO: string,
  delta: number,
  holidaySet: Set<string>
): string {
  if (delta === 0) return baseISO;
  const step = delta > 0 ? 1 : -1;
  let remaining = Math.abs(delta);
  let cursor = baseISO;
  let guard = 0;
  while (remaining > 0 && guard < 365) {
    cursor = addDaysISO(cursor, step);
    if (isBusinessDay(cursor, holidaySet)) {
      remaining--;
    }
    guard++;
  }
  return cursor;
}

/**
 * Se a data fixa (ex: dia 5 REGCONFOP) cair em fim de semana ou feriado,
 * avanca ou ajusta conforme regra de exibicao (para prazos de entrega fixos,
 * retorna proximo dia util se nao for dia util, ou mantem dia util anterior/exato).
 */
export function fixedDayInMonthISO(
  year: number,
  month: number,
  day: number,
  holidaySet?: Set<string>,
  adjustToNextBusinessDay = false
): string {
  const maxD = daysInMonthUTC(year, month);
  const clamped = Math.min(Math.max(1, day), maxD);
  const iso = `${year}-${String(month).padStart(2, "0")}-${String(clamped).padStart(2, "0")}`;
  if (!adjustToNextBusinessDay || !holidaySet) return iso;
  let cursor = iso;
  let guard = 0;
  while (!isBusinessDay(cursor, holidaySet) && guard < 15) {
    cursor = addDaysISO(cursor, 1);
    guard++;
  }
  return cursor;
}

export interface PcmMilestoneItem {
  key: string;
  label: string;
  offsetLabel: string;
  dueDate: string;
  description: string;
}

/**
 * Gera os marcos oficiais da Reunião de Prestação de Contas conforme P-ACI-04:
 * D-7 du: Convocação (motivo 7496), divulgação aos Gestores, reserva de auditório
 * D-3 du: Compor apresentação em slides
 * D-2 du: Gerar minuta da Ata da reunião
 * D:      Realização da Reunião de PCM
 * D+2 du: Enviar Ata para publicação em BI (motivo 8050)
 * D+7 du: Inserir Ata no SILOMS e consolidar parcialmente o processo
 */
export function computePcmMeetingMilestones(
  meetingDateISO: string,
  holidays: Pick<Holiday, "holiday_date">[]
): PcmMilestoneItem[] {
  const hSet = buildHolidaySet(holidays);
  return [
    {
      key: "d_minus_7_convocacao",
      label: "Enviar item de convocação (BI motivo 7496) e divulgar aos Gestores",
      offsetLabel: "D - 7 dias úteis",
      dueDate: addBusinessDays(meetingDateISO, -7, hSet),
      description: "Ofício SIGADAER + item SIGPES motivo 7496 + divulgação aos setores.",
    },
    {
      key: "d_minus_7_auditorio",
      label: "Reservar Auditório para a Reunião de PCM",
      offsetLabel: "D - 7 dias úteis",
      dueDate: addBusinessDays(meetingDateISO, -7, hSet),
      description: "Garantir local e horário confirmados na convocação.",
    },
    {
      key: "d_minus_3_slides",
      label: "Compor a apresentação em slides da Prestação de Contas",
      offsetLabel: "D - 3 dias úteis",
      dueDate: addBusinessDays(meetingDateISO, -3, hSet),
      description: "Consolidar gráficos, execução orçamentária e destaques dos gestores.",
    },
    {
      key: "d_minus_2_minuta_ata",
      label: "Gerar minuta da Ata da Reunião de PCM",
      offsetLabel: "D - 2 dias úteis",
      dueDate: addBusinessDays(meetingDateISO, -2, hSet),
      description: "Preparar minuta prévia no SIGADAER com pauta e participantes.",
    },
    {
      key: "d_day_reuniao",
      label: "Realização da Reunião dos Agentes da Administração",
      offsetLabel: "Dia D",
      dueDate: meetingDateISO,
      description: "Reunião presidida pelo Dirigente Máximo com apresentação dos relatórios.",
    },
    {
      key: "d_plus_2_ata_bi",
      label: "Enviar Ata aprovada para publicação em Boletim Interno (motivo 8050)",
      offsetLabel: "D + 2 dias úteis",
      dueDate: addBusinessDays(meetingDateISO, 2, hSet),
      description: "Formatar texto no SIGPES conforme regras de quebra de linha do P-ACI-04.",
    },
    {
      key: "d_plus_7_siloms",
      label: "Inserir Ata no SILOMS e consolidar parcialmente a PCM",
      offsetLabel: "D + 7 dias úteis",
      dueDate: addBusinessDays(meetingDateISO, 7, hSet),
      description: "Anexar BI da Ata e consolidar módulo Aquisição e Contratos no SILOMS.",
    },
  ];
}

export function getRecurrenceLabel(tpl: Pick<TaskTemplate, "recurrence_type" | "day_value" | "months_filter" | "window_end_day">): string {
  switch (tpl.recurrence_type) {
    case "daily":
      return "Diário (dias úteis)";
    case "weekly":
      return "Semanal";
    case "monthly_business_day":
      return `${tpl.day_value ?? 1}º dia útil do mês`;
    case "monthly_fixed_day":
      return tpl.window_end_day
        ? `Dias ${tpl.day_value ?? 1} a ${tpl.window_end_day} do mês`
        : `Dia ${tpl.day_value ?? 1} do mês`;
    case "monthly_last_business_day":
      return tpl.day_value === 3
        ? "Antepenúltimo dia útil"
        : tpl.day_value === 2
          ? "Penúltimo dia útil"
          : "Último dia útil";
    case "bimonthly_even":
      return `Meses pares (dia ${tpl.day_value ?? 5})`;
    case "quarterly":
      return "Trimestral";
    case "specific_months":
      return "Meses programados";
    case "annual":
      return "Anual";
    case "on_demand":
      return "Sob demanda";
  }
}

/**
 * Gera instancias virtuais / agendadas para o mes informado a partir dos TaskTemplates ativos.
 */
export function generateMonthlyObligations(
  templates: TaskTemplate[],
  year: number,
  month: number,
  holidays: Pick<Holiday, "holiday_date">[],
  existingInstances: TaskInstance[] = []
): TaskInstance[] {
  const hSet = buildHolidaySet(holidays);
  const periodMonth = `${year}-${String(month).padStart(2, "0")}`;
  const generated: TaskInstance[] = [];

  for (const tpl of templates) {
    if (!tpl.active) continue;
    if (tpl.kind === "rotina_checklist" && tpl.recurrence_type === "daily") continue;
    if (tpl.recurrence_type === "on_demand") continue;

    let dueDate: string | null = null;
    let startDate: string | null = null;
    const periodKey = `${periodMonth}-tpl-${tpl.id}`;

    switch (tpl.recurrence_type) {
      case "monthly_business_day":
        dueDate = nthBusinessDayOfMonth(year, month, tpl.day_value ?? 2, hSet);
        startDate = nthBusinessDayOfMonth(year, month, 1, hSet);
        break;
      case "monthly_fixed_day":
        startDate = fixedDayInMonthISO(year, month, tpl.day_value ?? 5);
        dueDate = tpl.window_end_day
          ? fixedDayInMonthISO(year, month, tpl.window_end_day)
          : fixedDayInMonthISO(year, month, tpl.day_value ?? 5, hSet, true);
        break;
      case "monthly_last_business_day":
        dueDate = nthLastBusinessDayOfMonth(year, month, tpl.day_value ?? 1, hSet);
        startDate = addBusinessDays(dueDate, -2, hSet);
        break;
      case "bimonthly_even":
        if (month % 2 === 0) {
          dueDate = fixedDayInMonthISO(year, month, tpl.day_value ?? 5, hSet, true);
          startDate = fixedDayInMonthISO(year, month, 1);
        }
        break;
      case "quarterly":
      case "specific_months":
      case "annual":
        if (!tpl.months_filter || tpl.months_filter.includes(month)) {
          dueDate = fixedDayInMonthISO(year, month, tpl.day_value ?? 15, hSet, true);
          startDate = fixedDayInMonthISO(year, month, 1);
        }
        break;
      case "weekly": {
        // Gera a semana corrente ou primeira segunda/quarta util do mes para visao de cronograma
        const day = tpl.day_value ?? 1;
        for (let week = 0; week < 4; week++) {
          const targetDay = Math.min(daysInMonthUTC(year, month), 1 + week * 7 + (day % 5));
          const wkISO = fixedDayInMonthISO(year, month, targetDay, hSet, true);
          const wkKey = `${periodMonth}-w${week + 1}-tpl-${tpl.id}`;
          const existing = existingInstances.find(
            (inst) => inst.template_id === tpl.id && inst.period_key === wkKey
          );
          if (existing) {
            if (existing.status !== "cancelada") {
              generated.push(existing);
            }
          } else {
            generated.push({
              id: -(tpl.id * 100 + week + 1),
              organization_id: tpl.organization_id,
              template_id: tpl.id,
              title: `${tpl.title} (Sem. ${week + 1})`,
              description: tpl.description,
              kind: tpl.kind,
              system_name: tpl.system_name,
              due_date: wkISO,
              start_date: addDaysISO(wkISO, -2),
              period_key: wkKey,
              status: "pendente",
              priority: tpl.priority,
              sector_sigla: tpl.sector_sigla,
              destination: tpl.destination,
              subject_id: tpl.subject_id,
              legislation_id: tpl.legislation_id,
              article_reference: tpl.article_reference,
            });
          }
        }
        continue;
      }
    }

    if (!dueDate) continue;

    const existing = existingInstances.find(
      (inst) => inst.template_id === tpl.id && inst.period_key === periodKey
    );

    if (existing) {
      if (existing.status !== "cancelada") {
        generated.push(existing);
      }
    } else {
      generated.push({
        id: -tpl.id,
        organization_id: tpl.organization_id,
        template_id: tpl.id,
        title: tpl.title,
        description: tpl.description,
        kind: tpl.kind,
        system_name: tpl.system_name,
        due_date: dueDate,
        start_date: startDate ?? dueDate,
        period_key: periodKey,
        status: "pendente",
        priority: tpl.priority,
        sector_sigla: tpl.sector_sigla,
        destination: tpl.destination,
        subject_id: tpl.subject_id,
        legislation_id: tpl.legislation_id,
        article_reference: tpl.article_reference,
      });
    }
  }

  return generated;
}
