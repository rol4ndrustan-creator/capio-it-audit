import { findingProblems, isObsolete } from "./findings";
import { activeControls, effectiveControl, isDesignOnly, profileProblems, visibleProfile } from "./scope";
import { controlStatus, workOf } from "./status";
import type { Audit, EngineContext } from "./types";

export interface Decision<T extends string> {
  answer: T;
  /** Always shown with the answer. */
  reasons: string[];
}

export function readyForQa(ctx: EngineContext, audit: Audit): Decision<"Ya" | "Tidak"> {
  const reasons = profileProblems(ctx.library, audit).map((p) => p.message);
  const controls = activeControls(ctx.library, audit);
  if (!controls.length) reasons.push("Belum ada kontrol aktif");
  const open = controls.filter((c) => controlStatus(ctx, audit, effectiveControl(ctx.library, audit.profile, c)).code !== "done");
  if (open.length) reasons.push(`${open.length} dari ${controls.length} kontrol belum Lengkap`);
  // A Lead scope change without a reason hides the control from the active list, so check it here.
  if (Object.values(audit.leadScope).some((s) => !s.reason.trim())) reasons.push("Lead: tulis alasan lingkup");
  const incomplete = controls.filter((c) => audit.findings[c.id] && findingProblems(audit.findings[c.id]).length);
  if (incomplete.length) reasons.push(`${incomplete.length} temuan belum lengkap`);
  const unreleased = controls.filter((c) => audit.findings[c.id] && !audit.findings[c.id].released);
  if (unreleased.length) reasons.push(`${unreleased.length} temuan belum dirilis Lead`);
  const obsolete = controls.filter((c) => isObsolete(audit, c.id));
  if (obsolete.length) reasons.push(`${obsolete.length} temuan tidak cocok lagi dengan putusan kontrolnya`);
  return reasons.length ? { answer: "Tidak", reasons } : { answer: "Ya", reasons: ["Profil, kontrol, dan temuan sudah lengkap"] };
}

/** QA checks that still stand in the way: not done, failed, without a reason, or done before the audit changed. */
export const pendingQaChecks = (ctx: EngineContext, audit: Audit) =>
  ctx.library.qa_checks.filter(({ no }) => {
    const r = audit.qa[no];
    return !r || r.stale || r.result === "Tidak lulus" || (r.result === "Tidak berlaku" && !r.reason.trim());
  });

export function reportCanIssue(ctx: EngineContext, audit: Audit): Decision<"Ya" | "Tidak"> {
  const reasons: string[] = [];
  if (readyForQa(ctx, audit).answer !== "Ya") reasons.push("Belum siap untuk QA");
  const pending = pendingQaChecks(ctx, audit);
  if (pending.length) reasons.push(`${pending.length} pemeriksaan QA belum lulus`);
  const { lead, qa, signatory } = audit.release;
  if (!lead) reasons.push("Lead belum menyetujui");
  if (!qa) reasons.push("QA belum menyetujui");
  if (!signatory) reasons.push("Penandatangan belum menyetujui");
  return reasons.length ? { answer: "Tidak", reasons } : { answer: "Ya", reasons: ["QA lulus dan semua persetujuan bertanggal"] };
}

export type Conclusion = "Belum bisa dinilai" | "Tidak" | "Putusan Lead" | "Ya";

export function positiveConclusion(ctx: EngineContext, audit: Audit): Decision<Conclusion> & { designOnly: boolean } {
  const { library } = ctx;
  const designOnly = isDesignOnly(library, audit.profile);
  const result = (answer: Conclusion, reasons: string[]) => ({ answer, reasons, designOnly });
  if (readyForQa(ctx, audit).answer !== "Ya") return result("Belum bisa dinilai", ["Audit belum siap untuk QA"]);

  const rows = activeControls(library, audit).map((c) => ({ ...effectiveControl(library, audit.profile, c), verdict: workOf(audit, c.id).verdict }));
  const bad = (v: string) => v === "Tidak memenuhi" || v === "Bukti belum cukup";
  const no: string[] = rows.filter((r) => r.label === "Wajib" && bad(r.verdict)).map((r) => `${r.id} (Wajib): ${r.verdict}`);
  if (visibleProfile(library, audit.profile).answers.jenis === "BI PJP perubahan sistem") {
    const open = rows.filter((r) => audit.findings[r.id] && audit.findings[r.id].status !== "Closed terverifikasi");
    no.push(...open.map((r) => `Temuan ${r.id} belum ditutup`));
  }
  if (no.length) return result("Tidak", no);

  const lead = rows
    .filter((r) => (r.label !== "Wajib" && bad(r.verdict)) || (r.label === "Wajib" && r.verdict === "Memenuhi sebagian"))
    .map((r) => `${r.id} (${r.label}): ${r.verdict}`);
  if (lead.length) return result("Putusan Lead", lead);
  return result("Ya", [designOnly ? "Terbatas pada desain" : "Tidak ada kontrol yang menghalangi"]);
}

/** The conclusion as it goes into the report: the engine's answer, or the Lead's ruling where the engine leaves it to the Lead. */
export function reportConclusion(ctx: EngineContext, audit: Audit): { answer: Conclusion; reasons: string[] } {
  const { answer, reasons, designOnly } = positiveConclusion(ctx, audit);
  const ruling = audit.release.ruling;
  const final = answer === "Putusan Lead" && ruling ? { answer: ruling.answer, reasons: [...reasons, `Putusan Lead: ${ruling.reason}`] } : { answer, reasons };
  return designOnly && !final.reasons.includes("Terbatas pada desain") ? { ...final, reasons: [...final.reasons, "Terbatas pada desain"] } : final;
}
