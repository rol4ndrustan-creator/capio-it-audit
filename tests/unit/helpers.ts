import { applyAction, type Action, type Audit, type EngineContext, type Evidence, type Role, type Work, type Workspace, EMPTY_WORK, EMPTY_WORKSPACE, newAudit } from "@/audit-engine";
import raw from "../../data/audit-library.json";
import { parseLibrary } from "@/library/schema";

export const library = parseLibrary(raw);
export const AT = "2026-12-28T03:00:00.000Z";
export const stamp = { by: "Tes", at: AT };
export const golden = (name: string) => library.golden_tests.find((g) => g.name === name)!;

const NAMES = {
  nama: "PT Contoh Pay Indonesia", kontrak: "001", izin: "002", sistem: "Sistem", luar: "Tidak ada", awal: "2026-01-01", akhir: "2026-12-31",
  cutoff: "2027-01-31", lead: "Lead", aud1: "Auditor", qa: "QA", pd: "Direktur", rinci: "Tidak ada", tglscope: "2026-12-01", tglreg: "2026-12-01",
};

/** A complete, approved audit on a golden profile. */
export const audit = (name = "tahunan", profile: Record<string, string> = {}): Audit => ({
  ...newAudit("a1", "e1", library.meta.version, AT, { ...golden(name).profile, ...NAMES, ...profile }), gapsReviewed: stamp,
});

export const sah: Evidence = { status: "Valid", link: "https://contoh.example/x", note: "", due: "", requested: null, checked: stamp };
export const allSah = Object.fromEntries(library.evidence.map((e) => [e.code, sah]));
export const allValidated = Object.fromEntries(library.controls.flatMap((c) => [`${library.meta.version}:${c.id}`, `${library.meta.version}:${c.id}:non-pjp`]).map((k) => [k, { ...stamp, demo: false }]));

export const ctx = (over: Partial<EngineContext> = {}): EngineContext => ({ library, evidence: allSah, validations: allValidated, ...over });
export const control = (id: string) => library.controls.find((c) => c.id === id)!;

export const goodSample = { population: 12, populationComplete: true, method: "Acak", items: "1, 2", tested: 2, failed: 0 };
export const goodWork: Work = {
  ...EMPTY_WORK, design: "Sesuai", operation: "Berjalan", sample: goodSample, facts: "Saya memeriksa 2 item, hasilnya sesuai.", verdict: "Memenuhi",
  sent: stamp, articleRead: stamp, approval: stamp,
};

export const run = (ws: Workspace, action: Action, role: Role = "Konsultan") => applyAction(library, ws, action, { name: role, role }, AT);
export const workspace = (a: Audit = audit(), evidence = allSah): Workspace => ({ ...EMPTY_WORKSPACE, audits: { [a.id]: a }, evidence: { [a.engagementId]: evidence } });
