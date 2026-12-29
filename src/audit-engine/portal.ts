import { evidenceOf, isSah } from "./evidence";
import { activeControls } from "./scope";
import { clientFinding } from "./findings";
import type { Audit, EngineLibrary, Evidence, EvidenceMap, Stamp } from "./types";

export type ClientStatus = "Belum dikirim" | "Sedang dicek" | "Perlu diperbaiki" | "Diterima";
export type ClientTexts = Record<string, Stamp & { demo: boolean }>;

/** Explanations are approved once per document and library version, like articles. */
export const textKey = (version: string, code: string) => `${version}:${code}`;

export const clientStatus = (e: Evidence): ClientStatus =>
  isSah(e) ? "Diterima" : e.status === "Perlu klarifikasi" ? "Perlu diperbaiki" : e.link.trim() ? "Sedang dicek" : "Belum dikirim";

/** The client still has to do something for this document. */
export const clientMustAct = (e: Evidence) => ["Belum dikirim", "Perlu diperbaiki"].includes(clientStatus(e));

export interface ClientDocument {
  code: string;
  /** The audit to save under. Linked audits share the document. */
  auditId: string;
  status: ClientStatus;
  due: string;
  link: string;
  /** What to repair. Only when something is wrong: other notes stay internal. */
  fix: string;
  absent: string;
}

/** Everything the client may see of one engagement: requested documents by due date, and released findings. Built here so no screen can show more. */
export function clientView(library: EngineLibrary, audits: Audit[], evidence: EvidenceMap) {
  const documents = new Map<string, ClientDocument>();
  for (const a of audits)
    for (const code of activeControls(library, a).flatMap((c) => c.evidence)) {
      const e = evidenceOf(evidence, code);
      if (!e.requested || documents.has(code)) continue;
      const status = clientStatus(e);
      documents.set(code, { code, auditId: a.id, status, due: e.due, link: e.link, fix: status === "Perlu diperbaiki" ? e.note : "", absent: e.absent ?? "" });
    }
  return {
    documents: [...documents.values()].sort((a, b) => (a.due || "9").localeCompare(b.due || "9") || a.code.localeCompare(b.code)),
    findings: audits.flatMap((a) => Object.values(a.findings).filter((f) => f.released).map((f) => ({ auditId: a.id, locked: !!a.release.issued || f.status === "Closed terverifikasi", ...clientFinding(f) }))),
  };
}
