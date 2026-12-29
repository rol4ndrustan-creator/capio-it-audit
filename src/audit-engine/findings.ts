import type { Audit, ControlLabel, Finding } from "./types";

export type Level = "Critical" | "High" | "Medium" | "Low";

const validScore = (n: number | null): n is number => n !== null && Number.isInteger(n) && n >= 1 && n <= 4;

/** likelihood (1-4) x impact (1-4): >=12 Critical, >=8 High, >=4 Medium, else Low */
export function findingLevel(f: Pick<Finding, "likelihood" | "impactScore">): Level | null {
  if (!validScore(f.likelihood) || !validScore(f.impactScore)) return null;
  const score = f.likelihood * f.impactScore;
  return score >= 12 ? "Critical" : score >= 8 ? "High" : score >= 4 ? "Medium" : "Low";
}

export const findingType = (label: ControlLabel) =>
  label === "Praktik baik" ? "Saran perbaikan" : label === "Bersyarat" ? "Ketidaksesuaian bersyarat" : "Ketidaksesuaian";

export function draftFinding(controlId: string, condition: string, evidence: string[], at: string): Finding {
  return {
    controlId, createdAt: at, condition, cause: "", impact: "", recommendation: "", evidence: evidence.join(", "), likelihood: null,
    impactScore: null, scoreReason: "", clientResponse: "", noResponseAsOf: "", pic: "", target: "", status: "Open", repairEvidence: "", verifier: "",
  };
}

/** What the consultant writes. Must be complete before the Lead can review it. "Belum diketahui" is an accepted cause. */
export function findingContentProblems(f: Finding): string[] {
  const out: string[] = [];
  const need = (value: string, name: string) => value.trim() || out.push(name);
  need(f.condition, "kondisi");
  need(f.cause, "penyebab");
  need(f.impact, "dampak");
  need(f.recommendation, "rekomendasi");
  need(f.evidence, "bukti");
  if (!findingLevel(f)) out.push("kedua skor");
  need(f.scoreReason, "alasan skor");
  return out;
}

/** Fields still missing. Empty means the finding is complete. */
export function findingProblems(f: Finding): string[] {
  const out = findingContentProblems(f);
  const need = (value: string, name: string) => value.trim() || out.push(name);
  if (!f.clientResponse.trim() && !f.noResponseAsOf) out.push("tanggapan klien");
  need(f.pic, "PIC");
  need(f.target, "target");
  if (f.status === "Closed terverifikasi") {
    need(f.repairEvidence, "bukti perbaikan");
    need(f.verifier, "verifikator");
  }
  return out;
}

export type FindingStep = "Draf" | "Dikembalikan" | "Menunggu Lead" | "Dirilis";

export const findingStep = (f: Finding): FindingStep =>
  f.released ? "Dirilis" : f.sent ? "Menunggu Lead" : f.returned ? "Dikembalikan" : "Draf";

/** The control passes now, but someone already worked on its finding. A person decides whether to drop it. */
export const isObsolete = (audit: Audit, controlId: string) =>
  !!audit.findings[controlId] && !["Memenuhi sebagian", "Tidak memenuhi"].includes(audit.work[controlId]?.verdict ?? "");

/** The only parts of a finding a client may see. Everything else is internal. */
export const clientFinding = (f: Finding) => ({
  controlId: f.controlId, condition: f.condition, cause: f.cause, impact: f.impact, recommendation: f.recommendation, level: findingLevel(f), status: f.status,
  response: f.clientResponse, pic: f.pic, target: f.target,
});
