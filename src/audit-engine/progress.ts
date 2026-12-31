import { evidenceOf, isSah, requestedEvidence } from "./evidence";
import { pendingQaChecks, readyForQa } from "./decisions";
import { findingProblems, findingStep, isObsolete } from "./findings";
import { profileProblems } from "./scope";
import { nextControl } from "./board";
import type { ControlView } from "./status";
import type { Audit, EngineContext, Role } from "./types";

export type StageKey = "profil" | "bukti" | "kontrol" | "temuan" | "rilis";
export interface Stage {
  key: StageKey;
  name: string;
  /** Where this stage stands, in a few words. */
  note: string;
  /** The same as a short count, for the tabs. */
  count: string;
  done: boolean;
}

const findingsOf = (audit: Audit, views: ControlView[]) => views.filter((v) => audit.findings[v.control.id]).map((v) => ({ view: v, finding: audit.findings[v.control.id] }));

/** The five stages from profile to report. Every screen and the list of audits use the same answer. */
export function stages(ctx: EngineContext, audit: Audit, views: ControlView[]): Stage[] {
  const codes = requestedEvidence(views.map((v) => v.control));
  const accepted = codes.filter((c) => isSah(evidenceOf(ctx.evidence, c))).length;
  const approved = views.filter((v) => v.group === "Lengkap").length;
  const controlsDone = views.length > 0 && approved === views.length;
  const findings = findingsOf(audit, views);
  const released = findings.filter((f) => f.finding.released).length;
  const checks = ctx.library.qa_checks.length;
  const profile = !profileProblems(ctx.library, audit).length;
  return [
    { key: "profil", name: "Profil Audit", note: profile ? "Selesai" : "Belum selesai", count: "", done: profile },
    // An approved control may rest on a document that never came, with a limitation. Then nothing is left to collect.
    { key: "bukti", name: "Dokumen", note: `${accepted} dari ${codes.length} diterima`, count: `${accepted}/${codes.length}`, done: controlsDone || (codes.length > 0 && accepted === codes.length) },
    { key: "kontrol", name: "Kontrol", note: `${approved} dari ${views.length} disetujui`, count: `${approved}/${views.length}`, done: controlsDone },
    { key: "temuan", name: "Temuan", note: findings.length ? `${released} dari ${findings.length} dirilis` : "Belum ada temuan", count: findings.length ? `${released}/${findings.length}` : "", done: controlsDone && findings.every((f) => f.finding.released && !findingProblems(f.finding).length) },
    { key: "rilis", name: "QA dan Rilis", note: audit.release.issued ? "Laporan terbit" : `${checks - pendingQaChecks(ctx, audit).length} dari ${checks} dicek`, count: audit.release.issued ? "" : `${checks - pendingQaChecks(ctx, audit).length}/${checks}`, done: !!audit.release.issued },
  ];
}

export interface LeadQueue {
  controls: number;
  questions: number;
  findings: number;
  repairs: number;
  total: number;
}

/** Everything that waits for the Lead. */
export function leadQueue(audit: Audit, views: ControlView[]): LeadQueue {
  const findings = findingsOf(audit, views).map((f) => f.finding);
  const q = {
    controls: views.filter((v) => v.group === "Menunggu Lead").length,
    questions: views.filter((v) => v.work.question && !v.work.question.answer).length,
    findings: audit.release.issued ? 0 : findings.filter((f) => findingStep(f) === "Menunggu Lead").length,
    repairs: findings.filter((f) => f.released && f.repairEvidence && f.status !== "Closed terverifikasi").length,
  };
  return { ...q, total: q.controls + q.questions + q.findings + q.repairs };
}

export interface NextStep {
  /** Where the button goes. Without it there is only something to wait for. */
  open: { kind: "control" | "finding"; id: string } | { kind: "lead" | "rilis" } | null;
  label: string;
  reason: string;
}

/** The one thing this person should do next, over the whole path to the report. */
export function nextStep(ctx: EngineContext, audit: Audit, views: ControlView[], role: Role): NextStep {
  const wait = (reason: string): NextStep => ({ open: null, label: "", reason });
  if (audit.release.issued) return wait("");
  if (!views.length) return wait("Isi profil untuk melihat kontrol.");
  const ready = readyForQa(ctx, audit).answer === "Ya";
  const { lead, qa, signatory } = audit.release;
  const queue = leadQueue(audit, views);

  if (role === "Konsultan" || role === "Junior") {
    const control = nextControl(views, role, { highRisk: audit.highRisk, evidence: ctx.evidence });
    if (control) return { open: { kind: "control", id: control.id }, label: `Lanjutkan ${control.id}`, reason: control.reason };
    const findings = findingsOf(audit, views).filter((f) => !isObsolete(audit, f.view.control.id));
    const toWrite = findings.find((f) => findingStep(f.finding) === "Dikembalikan") ?? findings.find((f) => findingStep(f.finding) === "Draf");
    if (toWrite) return { open: { kind: "finding", id: toWrite.view.control.id }, label: `Tulis Temuan ${toWrite.view.control.id}`, reason: findingStep(toWrite.finding) === "Dikembalikan" ? "Dikembalikan oleh Lead" : "Temuan ini belum dikirim ke Lead" };
    const unanswered = findings.find((f) => f.finding.released && findingProblems(f.finding).length);
    if (unanswered) return { open: { kind: "finding", id: unanswered.view.control.id }, label: `Lengkapi Temuan ${unanswered.view.control.id}`, reason: "Tanggapan klien belum lengkap" };
    if (views.some((v) => !["Menunggu Lead", "Lengkap"].includes(v.group))) return wait("Sisanya sedang dikerjakan junior.");
    if (queue.controls) return wait("Semua kontrol sudah dikirim. Menunggu Lead.");
    if (queue.findings) return wait("Semua temuan sudah dikirim. Menunggu Lead.");
    return ready ? { open: { kind: "rilis" }, label: "Lihat Pemeriksaan QA", reason: "Bagian Anda selesai. Giliran QA memeriksa." } : { open: { kind: "rilis" }, label: "Lihat yang Kurang", reason: "Audit belum siap untuk QA" };
  }
  if (role === "Lead") {
    if (queue.total) return { open: { kind: "lead" }, label: `Tinjau ${queue.total} Hal`, reason: "Menunggu keputusan Anda" };
    if (ready && !lead) return { open: { kind: "rilis" }, label: "Setujui Laporan", reason: "Kontrol dan temuan sudah lengkap" };
    if (ready && lead && qa && signatory) return { open: { kind: "rilis" }, label: "Terbitkan Laporan", reason: "Semua persetujuan sudah ada" };
    return wait(ready ? "Menunggu QA dan Penandatangan." : "Belum ada yang perlu Anda tinjau.");
  }
  if (role === "QA") {
    if (!ready) return wait("Audit belum siap untuk QA.");
    return qa ? wait("Bagian QA selesai.") : { open: { kind: "rilis" }, label: "Isi Pemeriksaan QA", reason: `${pendingQaChecks(ctx, audit).length} pemeriksaan tersisa` };
  }
  if (role === "Penandatangan") {
    if (signatory) return wait("Anda sudah menyetujui laporan ini.");
    return lead && qa ? { open: { kind: "rilis" }, label: "Setujui Laporan", reason: "Lead dan QA sudah menyetujui" } : wait("Menunggu persetujuan Lead dan QA.");
  }
  return wait("");
}
