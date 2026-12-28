import type { Audit, Control, EngineLibrary, Profile, Question, Rule } from "./types";

export type Tri = "yes" | "no" | "unknown";

/** Three-valued rule check. An empty field is unknown, never "no". */
export function evaluate(rule: Rule | null, profile: Profile): Tri {
  if (!rule) return "yes";
  if ("field" in rule) {
    const value = profile[rule.field];
    return !value ? "unknown" : rule.in.includes(value) ? "yes" : "no";
  }
  const parts = ("all" in rule ? rule.all : rule.any).map((r) => evaluate(r, profile));
  const [decisive, neutral]: [Tri, Tri] = "all" in rule ? ["no", "yes"] : ["yes", "no"];
  return parts.includes(decisive) ? decisive : parts.includes("unknown") ? "unknown" : neutral;
}

/**
 * The questions to ask now, and the answers that count.
 * Answers to questions that are no longer shown stay stored but are ignored.
 */
export function visibleProfile(library: EngineLibrary, profile: Profile): { questions: Question[]; answers: Profile } {
  const answers: Profile = {};
  const questions = library.profile_questions.filter((q) => {
    if (evaluate(q.show_when, answers) !== "yes") return false;
    const value = profile[q.key]?.trim();
    if (value) answers[q.key] = value;
    return true;
  });
  return { questions, answers };
}

/** What the profile alone says about one control. */
export const ruleScope = (library: EngineLibrary, profile: Profile, control: Control): Tri =>
  evaluate(control.applies_when, visibleProfile(library, profile).answers);

export function activeControls(library: EngineLibrary, audit: Pick<Audit, "profile" | "leadScope">): Control[] {
  const { answers } = visibleProfile(library, audit.profile);
  return library.controls.filter((c) => {
    const lead = audit.leadScope[c.id];
    return lead?.reason.trim() ? lead.decision === "in" : evaluate(c.applies_when, answers) === "yes";
  });
}

/** Controls whose rule still depends on an unanswered question. */
export function unknownControls(library: EngineLibrary, profile: Profile): Control[] {
  const { answers } = visibleProfile(library, profile);
  return library.controls.filter((c) => evaluate(c.applies_when, answers) === "unknown");
}

export const isNonPjp = (library: EngineLibrary, profile: Profile) =>
  visibleProfile(library, profile).answers.peran === "Non-PJP Pengguna Layanan";

/** The control text that applies to this client. */
export function effectiveControl(library: EngineLibrary, profile: Profile, control: Control): Control {
  return control.override_for_non_pjp && isNonPjp(library, profile) ? { ...control, ...control.override_for_non_pjp } : control;
}

/** The non-PJP text cites a different legal basis, so it needs its own validation. */
export function articleKey(library: EngineLibrary, profile: Profile, control: Control): string {
  const variant = control.override_for_non_pjp && isNonPjp(library, profile) ? ":non-pjp" : "";
  return `${library.meta.version}:${control.id}${variant}`;
}

export interface ProfileProblem {
  code: "missing" | "build" | "rejected" | "scope" | "gaps" | "design-only" | "si" | "dates" | "qa";
  field: string;
  message: string;
  /** The engagement cannot go on as described. */
  stop: boolean;
}

/** Everything that keeps the profile from being ready, in question order for missing answers. */
export function profileProblems(library: EngineLibrary, audit: Pick<Audit, "profile" | "gapsReviewed">): ProfileProblem[] {
  const { questions, answers: a } = visibleProfile(library, audit.profile);
  const out: ProfileProblem[] = questions
    .filter((q) => q.required && !a[q.key])
    .map((q) => ({ code: "missing", field: q.key, message: `Isi: ${q.question}`, stop: false }));
  const add = (code: ProfileProblem["code"], field: string, message: string, stop = false) => out.push({ code, field, message, stop });

  if (a.bangun === "Ya") add("build", "bangun", "Capio membangun kontrol yang akan diaudit. Lingkup harus diubah.", true);
  if (a.terima === "Tolak") add("rejected", "terima", "Penugasan ditolak.", true);
  if (a.scope && a.scope !== "Ya") add("scope", "scope", "Lead belum menyetujui lingkup dan kriteria.");
  if (a.scope === "Ya" && !audit.gapsReviewed) add("gaps", "scope", "Lead belum memeriksa batas cakupan.");
  if (a.tahap === "Pra-operasional" && a.tingkat && a.tingkat !== "Uji desain saja")
    add("design-only", "tingkat", "Tahap Pra-operasional memakai Uji desain saja.");
  if (a.SI === "Tidak" && a.paket && a.paket !== "Paket 3") add("si", "SI", "Pilihan Tidak hanya berlaku untuk Paket 3.");
  if (a.awal && a.akhir && a.akhir < a.awal) add("dates", "akhir", "Akhir periode tidak boleh sebelum awal periode.");
  if (a.qa && [a.lead, a.aud1, a.aud2, a.aud3].includes(a.qa))
    add("qa", "qa", "QA tidak boleh sama dengan Lead atau auditor di audit ini.");
  return out;
}

export const profileReady = (library: EngineLibrary, audit: Pick<Audit, "profile" | "gapsReviewed">) =>
  profileProblems(library, audit).length === 0;

export const isDesignOnly = (library: EngineLibrary, profile: Profile) =>
  visibleProfile(library, profile).answers.tingkat === "Uji desain saja";

/** Known gaps for this audit type. An audit with SNAP added also gets the gaps of the SNAP audit. */
export function knownGaps<T extends { audit_types: string[] }>(gaps: T[], library: EngineLibrary, profile: Profile): T[] {
  const { answers } = visibleProfile(library, profile);
  return gaps.filter((g) => g.audit_types.includes(answers.jenis) || (answers.addS === "Ya" && g.audit_types.includes("SNAP saja")));
}
