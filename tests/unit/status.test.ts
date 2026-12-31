import { describe, expect, it } from "vitest";
import { controlStatus, FACTS_TEMPLATE, missingItems, nextControl, controlViews, activeControls, profileProblems, sampleMinimum, statusGroup, controlXp, type Audit, type EngineContext, type StatusCode, type Verdict, type Work } from "@/audit-engine";
import { allSah, allValidated, audit, control, ctx, goodSample, goodWork, library, sah, stamp } from "./helpers";

// D05: Wajib, sampled monthly, one evidence type.
const c = control("D05");
const finding = { D05: { controlId: "D05" } } as unknown as Audit["findings"];
const check = (work: Partial<Work>, over: Partial<Audit> = {}, context: Partial<EngineContext> = {}, base = audit()) =>
  controlStatus(ctx(context), { ...base, work: { D05: { ...goodWork, ...work } }, ...over }, c).code;

describe("control status, in the order of the brief", () => {
  const cases: [string, StatusCode, () => StatusCode][] = [
    ["1 missing name", "profile", () => check({}, {}, {}, audit("tahunan", { nama: "" }))],
    ["1 unknown scope answer", "profile", () => check({}, {}, {}, audit("tahunan", { paket: "" }))],
    ["1 QA equal to the Lead", "profile", () => check({}, {}, {}, audit("tahunan", { qa: "Lead" }))],
    ["1 Capio built the control", "profile", () => check({}, {}, {}, audit("tahunan", { bangun: "Ya" }))],
    ["1 gaps not reviewed", "profile", () => check({}, { gapsReviewed: null })],
    ["2 Lead scope without reason", "lead-reason", () => check({}, { leadScope: { D05: { decision: "out", reason: " " } } })],
    ["3 rule says no", "out", () => controlStatus(ctx(), audit(), control("R01")).code],
    ["3 Lead says out", "out", () => check({}, { leadScope: { D05: { decision: "out", reason: "x" } } })],
    ["4 Tidak berlaku without reason", "na-reason", () => check({ verdict: "Tidak berlaku" })],
    ["4 Tidak berlaku with reason skips testing", "done", () => check({ verdict: "Tidak berlaku", reason: "x", design: "", operation: "", facts: "" })],
    ["4 Tidak berlaku still needs the Lead", "approval", () => check({ verdict: "Tidak berlaku", reason: "x", approval: null })],
    ["5 design", "design", () => check({ design: "" })],
    ["6 operation", "operation", () => check({ operation: "" })],
    ["7 design-only audit", "design-only", () => check({}, {}, {}, audit("tahunan", { tingkat: "Uji desain saja" }))],
    ["8 facts empty", "facts", () => check({ facts: " " })],
    ["8 facts still the template", "facts", () => check({ facts: FACTS_TEMPLATE })],
    ["9 no evidence", "no-evidence", () => check({}, {}, { evidence: {} })],
    ["10 evidence without link", "evidence-not-sah", () => check({}, {}, { evidence: { ...allSah, "BKT-024": { ...sah, link: "" } } })],
    ["10 evidence without checker", "evidence-not-sah", () => check({}, {}, { evidence: { ...allSah, "BKT-024": { ...sah, checked: null } } })],
    ["10 evidence only received", "evidence-not-sah", () => check({}, {}, { evidence: { ...allSah, "BKT-024": { ...sah, status: "Diterima" } } })],
    ["11 verdict", "verdict", () => check({ verdict: "" })],
    ["12 not tested", "not-tested", () => check({ operation: "Tidak diuji" })],
    ["13 Memenuhi with exception", "conflict", () => check({ operation: "Ada pengecualian" })],
    ["13 Memenuhi with design not tested", "conflict", () => check({ design: "Tidak diuji" })],
    ["13 Tidak memenuhi without problem", "conflict", () => check({ verdict: "Tidak memenuhi" })],
    ["14 limitation", "limitation", () => check({ verdict: "Bukti belum cukup" })],
    ["14 finding", "finding", () => check({ verdict: "Tidak memenuhi", operation: "Tidak berjalan" })],
    ["15 too few samples", "sample", () => check({ sample: { ...goodSample, tested: 1 } })],
    ["15 high risk needs more", "sample", () => check({}, { highRisk: { D05: { reason: "x", by: "Lead" } } })],
    ["15 failed sample with Berjalan", "sample-failed", () => check({ sample: { ...goodSample, failed: 1 } })],
    ["hand-off", "to-send", () => check({ sent: null })],
    ["16 returned", "returned", () => check({ sent: null, returned: { ...stamp, note: "x" } })],
    ["16 article not read", "article-read", () => check({ articleRead: null })],
    ["16 unvalidated article", "article-validated", () => check({}, {}, { validations: {} })],
    ["16 not approved", "approval", () => check({ approval: null })],
    ["17 done", "done", () => check({})],
    ["17 done with a failed verdict", "done", () => check({ verdict: "Tidak memenuhi", operation: "Tidak berjalan" }, { findings: finding })],
    ["17 done with missing evidence", "done", () => check({ verdict: "Bukti belum cukup", reason: "x", operation: "Tidak diuji" }, {}, { evidence: {} })],
    ["17 done design-only", "done", () => check({ operation: "Tidak diuji" }, {}, {}, audit("tahunan", { tingkat: "Uji desain saja" }))],
  ];
  it.each(cases)("%s → %s", (_, expected, actual) => expect(actual()).toBe(expected));

  it("a Lead can force a control in", () => {
    const a = { ...audit(), leadScope: { R01: { decision: "in" as const, reason: "x" } } };
    expect(controlStatus(ctx(), a, control("R01")).code).toBe("design");
    expect(activeControls(library, a)).toHaveLength(66);
  });

  it("the form footer is empty exactly when the control can be sent", () => {
    for (const patch of [{}, { facts: "" }, { verdict: "" as const }, { operation: "Tidak diuji" as const }, { verdict: "Bukti belum cukup" as const }, { sample: { ...goodSample, failed: 1 } }, { verdict: "Tidak berlaku" as const }]) {
      const a = { ...audit(), work: { D05: { ...goodWork, sent: null, ...patch } } };
      expect(missingItems(ctx(), a, c).length === 0).toBe(controlStatus(ctx(), a, c).code === "to-send");
    }
  });
});

describe("profile stops", () => {
  const codes = (p: Record<string, string>, base = "tahunan") => profileProblems(library, audit(base, p)).map((x) => x.code);
  it("accepts a complete profile", () => expect(codes({})).toEqual([]));
  it.each([
    [{ bangun: "Ya" }, "build"], [{ terima: "Tolak" }, "rejected"], [{ scope: "Belum" }, "scope"], [{ tahap: "Pra-operasional" }, "design-only"],
    [{ SI: "Tidak" }, "si"], [{ akhir: "2025-12-31" }, "dates"], [{ qa: "Lead" }, "qa"], [{ qa: "Auditor" }, "qa"], [{ aud3: "QA" }, "qa"],
  ])("%j", (p, code) => expect(codes(p as unknown as Record<string, string>)).toEqual([code]));
  it("SI = Tidak is fine for Paket 3", () => expect(codes({ SI: "Tidak", paket: "Paket 3" })).toEqual([]));
});

describe("samples", () => {
  it("minimum is the smaller of population and table", () => {
    expect(sampleMinimum(library, "Harian", false, 1000)).toBe(library.sampling.table.Harian.normal);
    expect(sampleMinimum(library, "Harian", true, 1000)).toBe(library.sampling.table.Harian.high_risk);
    expect(sampleMinimum(library, "Harian", true, 3)).toBe(3);
    expect(sampleMinimum(library, "Harian", true, null)).toBeNull();
  });
  it.each([{ populationComplete: false }, { method: "" }, { items: "" }, { failed: null }, { failed: 3 }, { tested: 13 }, { population: null }])("%j is not enough", (s) =>
    expect(check({ sample: { ...goodSample, ...s } })).toBe("sample"));
});

describe("XP", () => {
  const xp = (work: Partial<Work>, findings = {}) => {
    const a = { ...audit(), findings, work: { D05: { ...goodWork, ...work } } };
    return controlXp(library, a, controlViews(ctx(), a, [c])[0]);
  };
  it("is the same for every verdict", () => {
    const verdicts = library.answer_options.verdict as Verdict[];
    const values = verdicts.map((verdict) => xp({ verdict, reason: "x" }, finding));
    expect(xp({ verdict: "Memenuhi" })).toBeGreaterThan(0);
    expect(xp({ verdict: "Memenuhi" })).toBe(xp({ verdict: "Tidak memenuhi", operation: "Tidak berjalan" }, finding));
    expect(new Set(values).size).toBe(1);
  });
});

describe("next control", () => {
  const next = (work: Record<string, Partial<Work>>, evidence = {}) => {
    const a = { ...audit(), work: Object.fromEntries(Object.entries(work).map(([k, w]) => [k, { ...goodWork, sent: null, approval: null, ...w }])) };
    return nextControl(controlViews({ library, evidence, validations: allValidated }, a, activeControls(library, a)));
  };
  it("returned, then in progress, then ready evidence, then the rest", () => {
    expect(next({ D05: {}, E01: { returned: { ...stamp, note: "x" } } })?.id).toBe("E01");
    expect(next({ D05: {} })?.id).toBe("D05");
    expect(next({}, { "BKT-024": sah })?.id).toBe("D05");
    expect(next({}, { "BKT-024": { ...sah, status: "Diterima", checked: null } })).toEqual({ id: "D05", reason: "Dokumen sudah masuk, siap dicek" });
    expect(next({})?.id).toBe("A01");
    expect(next({ D05: { later: true } })?.id).toBe("A01");
  });
  it("shows one plain word per control", () => {
    expect(statusGroup({ code: "design", message: "" }, { ...goodWork, design: "", operation: "", facts: "", verdict: "" })).toBe("Belum mulai");
  });
});
