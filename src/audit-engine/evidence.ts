import type { Control, Evidence, EvidenceMap } from "./types";

export const NO_EVIDENCE: Evidence = { status: "Belum diterima", link: "", note: "", due: "", requested: null, checked: null };

export const evidenceOf = (map: EvidenceMap, code: string): Evidence => map[code] ?? NO_EVIDENCE;

/** Something has arrived for this evidence, whatever its quality. */
export const isLinked = (e: Evidence) => e.status !== "Belum diterima" || !!e.link.trim();

/** "Sah": accepted, with a link, and checked by a named person on a date. */
export const isSah = (e: Evidence) =>
  (e.status === "Valid" || e.status === "Tidak ada (dikonfirmasi klien)") && !!e.link.trim() && !!e.checked?.by && !!e.checked.at;

/** Each evidence type once, in library order of the controls that need it. */
export const requestedEvidence = (controls: Control[]): string[] => [...new Set(controls.flatMap((c) => c.evidence))];
