import { activeControls, addDays, jakartaDate, requestedEvidence, type Action, type Control, type Role } from "@/audit-engine";
import { currentLibrary } from "@/library";

/** Fictional people for the demo. Real sign-in comes in phase 3. */
export const TEAM: Record<Role, string> = {
  Konsultan: "Rani Contoh", Junior: "Sari Contoh", Lead: "Bima Contoh", QA: "Dewi Contoh", Klien: "Tono Contoh", Admin: "Adi Contoh", Penandatangan: "Hadi Contoh",
};

export const DEMOS = { tahunan: "BI PJP Tahunan", snap: "SNAP" } as const;

/** A complete consultant profile on one of the library's golden tests. The Lead has not answered yet. */
export function demoProfile(golden: string, today: string): Record<string, string> {
  return {
    ...currentLibrary.golden_tests.find((g) => g.name === golden)!.profile,
    nama: "PT Contoh Pay Indonesia", kontrak: "PKS-CONTOH-001", izin: "Surat contoh 001", sistem: "Payment gateway contoh",
    luar: "Tidak ada", awal: "2026-01-01", akhir: "2026-12-31", cutoff: addDays(today, 30), lead: TEAM.Lead, aud1: TEAM.Konsultan, aud2: TEAM.Junior,
    qa: TEAM.QA, pd: TEAM.Penandatangan, rinci: "Tidak ada", terima: "", scope: "",
  };
}

export const approveScope = (auditId: string, today: string): [Role, Action][] => [
  ["Lead", { type: "setProfile", auditId, key: "terima", value: "Terima" }],
  ["Lead", { type: "reviewGaps", auditId, done: true }],
  ["Lead", { type: "setProfile", auditId, key: "scope", value: "Ya" }],
  ["Lead", { type: "setProfile", auditId, key: "tglscope", value: today }],
  ["Lead", { type: "setProfile", auditId, key: "tglreg", value: today }],
];

/** Asks for the documents one session at a time, a week apart. */
export function requestBySession(auditId: string, controls: Control[], today: string): [Role, Action][] {
  const sessions = [...new Set(controls.map((c) => c.session))].sort((a, b) => a - b);
  return sessions.map((s, i) => ["Konsultan", { type: "requestEvidence", auditId, due: addDays(today, 7 * (i + 1)), codes: requestedEvidence(controls.filter((c) => c.session === s)) }]);
}

/** Steps that build a fictional audit with an approved scope and part of the evidence received. */
export function demoSteps(kind: keyof typeof DEMOS, auditId: string, now = new Date()): [Role, Action][] {
  const today = jakartaDate(now);
  const profile = demoProfile(kind, today);
  const evidence = requestedEvidence(activeControls(currentLibrary, { profile, leadScope: {} }));
  return [
    ["Konsultan", { type: "createAudit", auditId, profile }],
    ...approveScope(auditId, today),
    ...requestBySession(auditId, activeControls(currentLibrary, { profile, leadScope: {} }), today),
    ...evidence.slice(0, Math.ceil(evidence.length / 2)).map((code): [Role, Action] => [
      "Konsultan", { type: "setEvidence", auditId, code, patch: { link: `https://contoh.example/${code}` } },
    ]),
  ];
}
