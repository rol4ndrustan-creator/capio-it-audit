import { evidenceOf, isLinked, isSah } from "./evidence";
import { EMPTY_SAMPLE, sampleProblems } from "./sampling";
import { articleKey, effectiveControl, isDesignOnly, profileProblems, ruleScope } from "./scope";
import type { Role, Audit, Control, EngineContext, Verdict, Work } from "./types";

export const EMPTY_WORK: Work = {
  design: "", operation: "", sample: EMPTY_SAMPLE, facts: "", verdict: "", reason: "", articleRead: null, sent: null,
  approval: null, returned: null, returnedFixed: false, later: false, handover: null, question: null,
};

export const workOf = (audit: Audit, id: string): Work => audit.work[id] ?? EMPTY_WORK;

export type StatusCode =
  | "profile" | "lead-reason" | "out" | "na-reason" | "design" | "operation" | "design-only" | "facts" | "no-evidence"
  | "evidence-not-sah" | "verdict" | "not-tested" | "conflict" | "limitation" | "finding" | "sample" | "sample-failed"
  | "to-send" | "returned" | "article-read" | "article-validated" | "approval" | "done";

export interface Status {
  code: StatusCode;
  message: string;
}

/** The sentence pattern from the brief. Facts that still hold a placeholder are not finished. */
export const FACTS_TEMPLATE = "Saya memeriksa [apa], [jumlah], hasilnya [hasil], pengecualian [apa atau tidak ada].";
const PLACEHOLDERS = FACTS_TEMPLATE.match(/\[[^\]]+\]/g)!;
export const factsComplete = (facts: string) => !!facts.trim() && !PLACEHOLDERS.some((p) => facts.includes(p));

export const isFailedVerdict = (v: string) => v === "Memenuhi sebagian" || v === "Tidak memenuhi";

/** Whether a verdict contradicts the test results. Used for hints and for the status. */
export function verdictConflict(work: Pick<Work, "design" | "operation">, verdict: Verdict): boolean {
  const problemInOperation = work.operation === "Ada pengecualian" || work.operation === "Tidak berjalan";
  if (verdict === "Memenuhi") return work.design !== "Sesuai" || problemInOperation;
  if (isFailedVerdict(verdict)) return work.design !== "Tidak sesuai" && !problemInOperation;
  return false;
}

/** Section 8 of the brief: the first status that applies, in this order. */
export function controlStatus(ctx: EngineContext, audit: Audit, control: Control): Status {
  const { library } = ctx;
  const w = workOf(audit, control.id);
  const at = (code: StatusCode, message: string): Status => ({ code, message });
  const lead = audit.leadScope[control.id];
  const scope = ruleScope(library, audit.profile, control);

  // 1. Profile
  const problems = profileProblems(library, audit);
  if (problems.length || (scope === "unknown" && !lead)) return at("profile", problems[0]?.message ?? "Lengkapi Profil");
  // 2-3. Scope
  if (lead && !lead.reason.trim()) return at("lead-reason", "Lead: tulis alasan lingkup");
  if (lead ? lead.decision === "out" : scope === "no") return at("out", "Di luar lingkup");

  if (w.verdict === "Tidak berlaku") {
    // 4. Skips testing, but not the Lead
    if (!w.reason.trim()) return at("na-reason", "Tulis alasan Tidak berlaku");
  } else {
    const designOnly = isDesignOnly(library, audit.profile);
    const tested = !!w.operation && w.operation !== "Tidak diuji";
    // 5-8. Test results and facts
    if (!w.design) return at("design", "Pilih hasil desain");
    if (!w.operation) return at("operation", "Pilih hasil pelaksanaan");
    if (designOnly && tested) return at("design-only", "Uji desain saja: pilih Tidak diuji pada pelaksanaan");
    if (!factsComplete(w.facts)) return at("facts", "Lengkapi fakta");
    // 9-10. Evidence
    const records = control.evidence.map((code) => ({ code, record: evidenceOf(ctx.evidence, code) }));
    const missing = records.filter((r) => !isLinked(r.record));
    if (missing.length && w.verdict !== "Bukti belum cukup") return at("no-evidence", `Bukti belum ada: ${missing.map((r) => r.code).join(", ")}`);
    const notSah = records.filter((r) => isLinked(r.record) && !isSah(r.record));
    if (notSah.length) return at("evidence-not-sah", `Bukti belum sah: ${notSah.map((r) => r.code).join(", ")}`);
    // 11-13. Verdict
    if (!w.verdict) return at("verdict", "Pilih putusan");
    if (!designOnly && w.operation === "Tidak diuji" && w.verdict !== "Bukti belum cukup")
      return at("not-tested", "Pelaksanaan belum diuji. Pilih hasilnya, atau putuskan Bukti belum cukup");
    if (verdictConflict(w, w.verdict)) return at("conflict", "Putusan bertentangan dengan hasil uji");
    // 14. Limitation or finding
    if (w.verdict === "Bukti belum cukup" && !w.reason.trim()) return at("limitation", "Tulis batasannya");
    if (isFailedVerdict(w.verdict) && !audit.findings[control.id]) return at("finding", "Buat temuan");
    // 15. Sample
    if (control.sample_frequency && tested) {
      const lacking = sampleProblems(library, control.sample_frequency, !!audit.highRisk[control.id], w.sample, records.some((r) => isLinked(r.record)));
      if (lacking.length) return at("sample", `Sampel belum cukup: ${lacking.join(", ")}`);
      if (w.operation === "Berjalan" && w.sample.failed !== 0) return at("sample-failed", "Ada sampel gagal, jadi pelaksanaan bukan Berjalan");
    }
  }

  // 16. Hand-off and Lead steps
  if (w.returned && !w.sent) return at("returned", `Dikembalikan: ${w.returned.note}`);
  if (!w.sent) return at("to-send", "Siap dikirim ke Lead");
  if (!w.articleRead) return at("article-read", "Lead: baca pasal");
  if (!ctx.validations[articleKey(library, audit.profile, control)]) return at("article-validated", "Lead: validasi pasal");
  if (!w.approval) return at("approval", "Lead: setujui atau kembalikan");
  return at("done", "Lengkap");
}

export type StatusGroup = "Belum mulai" | "Sedang dikerjakan" | "Menunggu Lead" | "Dikembalikan" | "Lengkap" | "Di luar lingkup";

const LEAD_CODES: StatusCode[] = ["article-read", "article-validated", "approval"];

export const isStarted = (w: Work) => !!(w.design || w.operation || w.facts.trim() || w.verdict);

/** The one word shown in lists. */
export function statusGroup(status: Status, work: Work): StatusGroup {
  if (status.code === "out") return "Di luar lingkup";
  if (status.code === "done") return "Lengkap";
  if (LEAD_CODES.includes(status.code)) return "Menunggu Lead";
  if (work.returned && !work.sent) return "Dikembalikan";
  return isStarted(work) ? "Sedang dikerjakan" : "Belum mulai";
}

/** The consultant's part is done: with the Lead, or approved. */
export const isFinished = (g: StatusGroup) => g === "Menunggu Lead" || g === "Lengkap";

/** Everything the consultant still has to fill in, for the footer of the form. */
export function missingItems(ctx: EngineContext, audit: Audit, control: Control): string[] {
  const w = workOf(audit, control.id);
  if (w.verdict === "Tidak berlaku") return w.reason.trim() ? [] : ["alasan"];
  const out: string[] = [];
  const designOnly = isDesignOnly(ctx.library, audit.profile);
  const tested = !!w.operation && w.operation !== "Tidak diuji";
  const records = control.evidence.map((code) => evidenceOf(ctx.evidence, code));
  if (records.some((r) => (isLinked(r) ? !isSah(r) : w.verdict !== "Bukti belum cukup"))) out.push("bukti diterima");
  if (!w.design) out.push("desain");
  if (!w.operation) out.push("pelaksanaan");
  if (designOnly && tested) out.push("pelaksanaan harus Tidak diuji");
  if (control.sample_frequency && tested) {
    if (sampleProblems(ctx.library, control.sample_frequency, !!audit.highRisk[control.id], w.sample, records.some(isLinked)).length) out.push("sampel cukup");
    else if (w.operation === "Berjalan" && w.sample.failed !== 0) out.push("sampel gagal harus 0 jika Berjalan");
  }
  if (!factsComplete(w.facts)) out.push("fakta");
  if (!w.verdict) out.push("putusan");
  else if (w.design && w.operation && (verdictConflict(w, w.verdict) || (!designOnly && w.operation === "Tidak diuji" && w.verdict !== "Bukti belum cukup")))
    out.push("putusan yang cocok dengan hasil uji");
  if (w.verdict === "Bukti belum cukup" && !w.reason.trim()) out.push("batasan");
  return out;
}

export interface ControlView {
  control: Control;
  work: Work;
  status: Status;
  group: StatusGroup;
  sahCount: number;
  /** Documents that have arrived, checked or not. */
  arrivedCount: number;
}

/** One row per active control, with the text that applies to this client. */
export function controlViews(ctx: EngineContext, audit: Audit, controls: Control[]): ControlView[] {
  return controls.map((raw) => {
    const control = effectiveControl(ctx.library, audit.profile, raw);
    const work = workOf(audit, control.id);
    const status = controlStatus(ctx, audit, control);
    return { control, work, status, group: statusGroup(status, work), sahCount: control.evidence.filter((c) => isSah(evidenceOf(ctx.evidence, c))).length,
      arrivedCount: control.evidence.filter((c) => isLinked(evidenceOf(ctx.evidence, c))).length };
  });
}

export interface NextControl {
  id: string;
  reason: string;
}

/** The most useful control to open next: returned, in progress, ready to test, evidence waiting for a check, then the rest. Controls marked for later come last. A junior starts with what was set aside for them; the consultant skips it. */
export function nextControl(views: ControlView[], role: Role = "Konsultan"): NextControl | null {
  const unsent = views.filter((v) => ["Dikembalikan", "Sedang dikerjakan", "Belum mulai"].includes(v.group));
  const mine = role === "Junior" ? unsent.find((v) => v.work.handover && !v.work.later) : undefined;
  if (mine) return { id: mine.control.id, reason: "Diserahkan kepada Anda" };
  const open = unsent.filter((v) => !v.work.handover);
  const pick = (reason: string, test: (v: ControlView) => boolean) => {
    const hit = open.find((v) => test(v));
    return hit ? { id: hit.control.id, reason } : null;
  };
  return (
    pick("Dikembalikan oleh Lead", (v) => v.group === "Dikembalikan") ??
    pick("Belum selesai", (v) => v.group === "Sedang dikerjakan" && !v.work.later) ??
    pick("Semua bukti sudah diterima", (v) => !v.work.later && v.sahCount === v.control.evidence.length) ??
    pick("Bukti sudah masuk, siap dicek", (v) => !v.work.later && v.arrivedCount === v.control.evidence.length) ??
    pick("Bukti masih perlu dilengkapi", (v) => !v.work.later) ??
    pick("Ditandai nanti", () => true)
  );
}
