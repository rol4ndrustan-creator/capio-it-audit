import { z } from "zod";
import type { Rule } from "../audit-engine/types";

const rule: z.ZodType<Rule> = z.lazy(() =>
  z.union([
    z.strictObject({ all: z.array(rule) }),
    z.strictObject({ any: z.array(rule) }),
    z.strictObject({ field: z.string(), in: z.array(z.string()).min(1) }),
  ]),
);

const text = z.string().min(1);
const label = z.enum(["Wajib", "Bersyarat", "Praktik baik", "Pasal belum dicek"]);

const control = z.strictObject({
  id: text,
  group: text,
  session: z.number().int(),
  title: text,
  label,
  legal_basis: text,
  rule_summary: text,
  source: z.string().nullable(),
  article_status: text,
  evidence: z.array(text).min(1),
  test_design: text,
  test_operation: text,
  pass_if: text,
  fail_if: text,
  common_mistake: text,
  example_note: text,
  sample_frequency: z.string().nullable(),
  applies_when: rule,
  minimum_by_package: z.record(z.string(), z.string()).optional(),
  override_for_non_pjp: z
    .strictObject({ label, legal_basis: text, rule_summary: text, pass_if: text, fail_if: text, common_mistake: text })
    .optional(),
});

export const librarySchema = z.strictObject({
  meta: z.strictObject({
    version: text,
    date: text,
    status: text,
    controls: z.number(),
    evidence_types: z.number(),
    integrity: z.strictObject({
      controls: z.number(),
      evidence_types: z.number(),
      profile_questions: z.number(),
      qa_checks: z.number(),
      calendar_items: z.number(),
      sources: z.number(),
      controls_per_group: z.record(z.string(), z.number()),
      controls_per_session: z.record(z.string(), z.number()),
    }),
  }),
  sessions: z.array(z.strictObject({ id: z.number().int(), name: text })),
  audit_types: z.array(text),
  profile_questions: z.array(
    z.strictObject({
      key: text,
      section: text,
      question: text,
      type: z.enum(["text", "choice", "date", "person"]),
      options: z.array(text).nullable(),
      tip: z.string(),
      show_when: rule.nullable(),
      required: z.boolean(),
      answered_by: z.enum(["consultant", "lead"]),
    }),
  ),
  controls: z.array(control),
  evidence: z.array(z.strictObject({ code: text, name: text, requested_in_controls: z.array(text) })),
  answer_options: z.strictObject({
    design: z.array(text),
    operation: z.array(text),
    verdict: z.array(text),
    evidence_status: z.array(text),
    finding_status: z.array(text),
  }),
  sampling: z.strictObject({
    note: text,
    table: z.record(z.string(), z.strictObject({ normal: z.number().int(), high_risk: z.number().int() })),
  }),
  finding_score: text,
  incident_limits: z.array(
    z.strictObject({
      audit_types: z.array(text),
      notify: z.string().nullable(),
      report: z.string().nullable(),
      message: z.string().optional(),
    }),
  ),
  calendar: z.array(
    z.strictObject({ duty: text, applies_to: text, date: text, if_holiday: z.string().nullable(), basis: text }),
  ),
  qa_checks: z.array(z.strictObject({ no: z.number(), check: text, how: text })),
  sources: z.record(
    z.string(),
    z.strictObject({ name: text, about: z.string(), effective: z.string(), url: z.string().nullable(), reading_status: text }),
  ),
  golden_tests: z.array(
    z.strictObject({
      name: text,
      profile: z.record(z.string(), z.string()),
      active_controls: z.array(text),
      requested_evidence_count: z.number(),
    }),
  ),
  known_gaps: z.array(z.strictObject({ audit_types: z.array(text), gap: text })),
});

export type Library = z.infer<typeof librarySchema>;

/** Answers the engine relies on by name. A renamed option must fail the build, not silently change a verdict. */
const EXPECTED_ANSWERS = {
  design: ["Sesuai", "Tidak sesuai", "Tidak diuji"],
  operation: ["Berjalan", "Ada pengecualian", "Tidak berjalan", "Tidak diuji"],
  verdict: ["Memenuhi", "Memenuhi sebagian", "Tidak memenuhi", "Bukti belum cukup", "Tidak berlaku"],
  evidence_status: ["Belum diterima", "Diterima", "Perlu klarifikasi", "Valid", "Tidak ada (dikonfirmasi klien)"],
  finding_status: ["Open", "In Progress", "Closed terverifikasi"],
};

const count = (items: string[]) =>
  items.reduce<Record<string, number>>((n, k) => ({ ...n, [k]: (n[k] ?? 0) + 1 }), {});

const ruleFields = (r: Rule | null): { field: string; in: string[] }[] =>
  !r ? [] : "field" in r ? [r] : ("all" in r ? r.all : r.any).flatMap(ruleFields);

/** Structural and cross-reference checks. Returns every problem found. */
export function integrityProblems(lib: Library): string[] {
  const out: string[] = [];
  const same = (what: string, found: unknown, expected: unknown) => {
    const norm = (v: unknown) =>
      JSON.stringify(v && typeof v === "object" ? Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)) : v);
    if (norm(found) !== norm(expected)) out.push(`${what}: found ${JSON.stringify(found)}, expected ${JSON.stringify(expected)}`);
  };
  const i = lib.meta.integrity;
  same("controls", lib.controls.length, i.controls);
  same("meta.controls", lib.meta.controls, i.controls);
  same("evidence types", lib.evidence.length, i.evidence_types);
  same("meta.evidence_types", lib.meta.evidence_types, i.evidence_types);
  same("profile questions", lib.profile_questions.length, i.profile_questions);
  same("qa checks", lib.qa_checks.length, i.qa_checks);
  same("calendar items", lib.calendar.length, i.calendar_items);
  same("sources", Object.keys(lib.sources).length, i.sources);
  same("controls per group", count(lib.controls.map((c) => c.group)), i.controls_per_group);
  same("controls per session", count(lib.controls.map((c) => String(c.session))), i.controls_per_session);

  const unique = (what: string, ids: string[]) => {
    if (new Set(ids).size !== ids.length) out.push(`${what}: duplicate ids`);
  };
  unique("controls", lib.controls.map((c) => c.id));
  unique("evidence", lib.evidence.map((e) => e.code));
  unique("profile questions", lib.profile_questions.map((q) => q.key));

  const evidence = new Set(lib.evidence.map((e) => e.code));
  const sessions = new Set(lib.sessions.map((s) => s.id));
  for (const c of lib.controls) {
    for (const e of c.evidence) if (!evidence.has(e)) out.push(`${c.id}: unknown evidence ${e}`);
    if (!sessions.has(c.session)) out.push(`${c.id}: unknown session ${c.session}`);
    if (c.source && !lib.sources[c.source]) out.push(`${c.id}: unknown source ${c.source}`);
    if (c.sample_frequency && !lib.sampling.table[c.sample_frequency]) out.push(`${c.id}: no sampling row for ${c.sample_frequency}`);
  }
  const questions = new Map(lib.profile_questions.map((q) => [q.key, q]));
  const rules: [string, Rule | null][] = [
    ...lib.controls.map((c): [string, Rule] => [c.id, c.applies_when]),
    ...lib.profile_questions.map((q): [string, Rule | null] => [q.key, q.show_when]),
  ];
  for (const [id, r] of rules)
    for (const f of ruleFields(r)) {
      const q = questions.get(f.field);
      if (!q) out.push(`${id}: rule uses unknown question ${f.field}`);
      else for (const v of f.in) if (q.options && !q.options.includes(v)) out.push(`${id}: ${f.field} has no option "${v}"`);
    }
  same("answer options", lib.answer_options, EXPECTED_ANSWERS);
  return out;
}

export function parseLibrary(raw: unknown): Library {
  const lib = librarySchema.parse(raw);
  const problems = integrityProblems(lib);
  if (problems.length) throw new Error(`Audit library failed its integrity check:\n- ${problems.join("\n- ")}`);
  return lib;
}
