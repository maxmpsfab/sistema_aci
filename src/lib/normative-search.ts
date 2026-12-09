import type {
  Legislation,
  LegislationWithSubjects,
  NormativeSearchResult,
  Subject,
  SubjectLegislation,
  SubjectWithLegislations,
} from "./types";
import { normalizeText } from "./utils";

export function searchNormativeLocally(
  query: string,
  mode: "all" | "subject" | "legislation",
  subjects: Subject[],
  legislations: Legislation[],
  links: SubjectLegislation[]
): NormativeSearchResult {
  const qNorm = normalizeText(query);
  const tokens = qNorm.split(/\s+/).filter(Boolean);

  const matchesTokens = (text: string): boolean => {
    if (tokens.length === 0) return true;
    const norm = normalizeText(text);
    return tokens.every((tk) => norm.includes(tk));
  };

  const legMap = new Map(legislations.map((l) => [l.id, l]));
  const subMap = new Map(subjects.map((s) => [s.id, s]));

  const subjectResults: SubjectWithLegislations[] = [];
  if (mode === "all" || mode === "subject") {
    for (const s of subjects) {
      const attachedLinks = links
        .filter((lk) => lk.subject_id === s.id)
        .map((lk) => {
          const leg = legMap.get(lk.legislation_id);
          if (!leg) return null;
          return {
            link_id: lk.id,
            legislation_id: leg.id,
            code: leg.code,
            title: leg.title,
            norm_type: leg.norm_type,
            status: leg.status,
            article_reference: lk.article_reference,
            deadline_rule: lk.deadline_rule,
            practical_notes: lk.practical_notes,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const searchable = [
        s.name,
        s.category,
        s.summary ?? "",
        s.tags.join(" "),
        ...attachedLinks.map(
          (l) => `${l.code} ${l.title} ${l.article_reference} ${l.deadline_rule ?? ""} ${l.practical_notes ?? ""}`
        ),
      ].join(" ");

      if (matchesTokens(searchable)) {
        subjectResults.push({
          ...s,
          legislations: attachedLinks,
        });
      }
    }
  }

  const legislationResults: LegislationWithSubjects[] = [];
  if (mode === "all" || mode === "legislation") {
    for (const l of legislations) {
      const attachedLinks = links
        .filter((lk) => lk.legislation_id === l.id)
        .map((lk) => {
          const sub = subMap.get(lk.subject_id);
          if (!sub) return null;
          return {
            link_id: lk.id,
            subject_id: sub.id,
            name: sub.name,
            category: sub.category,
            article_reference: lk.article_reference,
            deadline_rule: lk.deadline_rule,
            practical_notes: lk.practical_notes,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const searchable = [
        l.code,
        l.title,
        l.norm_type,
        l.issuing_body,
        l.summary ?? "",
        l.category ?? "",
        l.file_path ?? "",
        ...attachedLinks.map(
          (s) => `${s.name} ${s.category} ${s.article_reference} ${s.deadline_rule ?? ""} ${s.practical_notes ?? ""}`
        ),
      ].join(" ");

      if (matchesTokens(searchable)) {
        legislationResults.push({
          ...l,
          subjects: attachedLinks,
        });
      }
    }
  }

  return {
    subjects: subjectResults,
    legislations: legislationResults,
  };
}
