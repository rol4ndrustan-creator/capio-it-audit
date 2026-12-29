import { describe, expect, it } from "vitest";
import {
  activeControls, addWorkingDays, calendarDate, draftFinding, findingLevel, findingProblems, findingType, incidentDeadlines, incidentReportVerdict, isWorkingDay,
  positiveConclusion, readyForQa, reportCanIssue, reportDueDate, type Audit, type Finding, type Verdict,
} from "@/audit-engine";
import { AT, audit, ctx, goodSample, goodWork, library, stamp } from "./helpers";

const fullFinding = (id: string, over: Partial<Finding> = {}): Finding => ({
  ...draftFinding(id, "Kondisi", ["BKT-001"], AT), cause: "Belum diketahui", impact: "x", recommendation: "x", likelihood: 2, impactScore: 2, scoreReason: "x",
  noResponseAsOf: "2026-12-28", released: stamp, pic: "x", target: "2027-01-31", ...over,
});

/** All active controls done, with some verdicts changed. */
function finished(name: string, verdicts: Record<string, Verdict> = {}, profile = {}): Audit {
  const a = audit(name, profile);
  const designOnly = a.profile.tingkat === "Uji desain saja";
  for (const c of activeControls(library, a)) {
    const verdict = verdicts[c.id] ?? "Memenuhi";
    const failed = verdict === "Memenuhi sebagian" || verdict === "Tidak memenuhi";
    a.work[c.id] = {
      ...goodWork, verdict, reason: "x", design: failed ? "Tidak sesuai" : "Sesuai", operation: designOnly ? "Tidak diuji" : "Berjalan",
      sample: { ...goodSample, population: 1, tested: 1 },
    };
    if (failed) a.findings[c.id] = fullFinding(c.id);
  }
  return a;
}
const conclusion = (a: Audit) => positiveConclusion(ctx(), a).answer;

describe("three decisions", () => {
  it("ready for QA needs everything, and says why not", () => {
    expect(readyForQa(ctx(), finished("tahunan")).answer).toBe("Ya");
    const a = finished("tahunan");
    delete a.work.A01;
    expect(readyForQa(ctx(), a)).toEqual({ answer: "Tidak", reasons: ["1 dari 65 kontrol belum Lengkap"] });
    const b = finished("tahunan", { D05: "Tidak memenuhi" });
    b.findings.D05 = draftFinding("D05", "x", [], AT);
    expect(readyForQa(ctx(), b).reasons).toEqual(["1 temuan belum lengkap", "1 temuan belum dirilis Lead"]);
  });

  it("the report needs QA and three approvals", () => {
    const a = finished("umum");
    expect(reportCanIssue(ctx(), a).answer).toBe("Tidak");
    for (const { no } of library.qa_checks) a.qa[no] = { result: "Lulus", reason: "" };
    a.release = { lead: stamp, qa: stamp, signatory: stamp };
    expect(reportCanIssue(ctx(), a).answer).toBe("Ya");
    a.qa[3] = { result: "Tidak berlaku", reason: "" };
    expect(reportCanIssue(ctx(), a).answer).toBe("Tidak");
    a.qa[3].reason = "x";
    expect(reportCanIssue(ctx(), a).answer).toBe("Ya");
    a.release.signatory = null;
    expect(reportCanIssue(ctx(), a).reasons).toEqual(["Penandatangan belum menyetujui"]);
  });

  it("positive conclusion", () => {
    expect(conclusion(audit())).toBe("Belum bisa dinilai");
    expect(conclusion(finished("tahunan"))).toBe("Ya");
    expect(conclusion(finished("tahunan", { D05: "Tidak memenuhi" }))).toBe("Tidak");
    expect(conclusion(finished("tahunan", { D05: "Bukti belum cukup" }))).toBe("Tidak");
    expect(conclusion(finished("tahunan", { D05: "Memenuhi sebagian" }))).toBe("Putusan Lead");
    expect(conclusion(finished("tahunan", { E07: "Tidak memenuhi" }))).toBe("Putusan Lead");
    expect(conclusion(finished("tahunan", { E07: "Memenuhi sebagian" }))).toBe("Ya");
    // The non-PJP text turns S12 into Bersyarat.
    expect(conclusion(finished("snap", { S12: "Tidak memenuhi" }))).toBe("Putusan Lead");
  });

  it("system change audits need every finding closed", () => {
    const id = library.controls.find((c) => c.label !== "Wajib" && activeControls(library, audit("perubahan")).includes(c))?.id ?? "P01";
    const a = finished("perubahan", { [id]: "Memenuhi sebagian" });
    expect(conclusion(a)).toBe("Tidak");
    a.findings[id] = fullFinding(id, { status: "Closed terverifikasi", repairEvidence: "x", verifier: "x" });
    expect(conclusion(a)).not.toBe("Tidak");
  });

  it("a design-only audit says so", () => {
    const r = positiveConclusion(ctx(), finished("tahunan", {}, { tingkat: "Uji desain saja" }));
    expect(r).toMatchObject({ answer: "Ya", reasons: ["Terbatas pada desain"], designOnly: true });
  });
});

describe("findings", () => {
  it.each([[4, 3, "Critical"], [4, 2, "High"], [3, 3, "High"], [2, 2, "Medium"], [3, 1, "Low"], [5, 1, null], [null, 1, null]])("%s x %s = %s", (likelihood, impactScore, level) =>
    expect(findingLevel({ likelihood, impactScore })).toBe(level));
  it("closing needs repair evidence and a verifier", () => {
    expect(findingProblems(fullFinding("A01"))).toEqual([]);
    expect(findingProblems(fullFinding("A01", { status: "Closed terverifikasi" }))).toEqual(["bukti perbaikan", "verifikator"]);
  });
  it("type follows the label", () => {
    expect(["Praktik baik", "Bersyarat", "Wajib"].map((l) => findingType(l as "Wajib"))).toEqual(["Saran perbaikan", "Ketidaksesuaian bersyarat", "Ketidaksesuaian"]);
  });
});

describe("deadlines", () => {
  const none: string[] = [];
  it("skips weekends and entered holidays only", () => {
    expect(isWorkingDay("2026-12-26", none)).toBe(false);
    expect(addWorkingDays("2026-12-24", 1, none)).toBe("2026-12-25");
    expect(addWorkingDays("2026-12-24", 1, ["2026-12-25"])).toBe("2026-12-28");
  });
  it("incidents: BI counts from known and occurred", () => {
    const t = "BI PJP tahunan";
    expect(incidentDeadlines(library, t, "2026-12-30T23:30", "2026-12-31T23:30", none)).toMatchObject({ notifyBy: "2027-01-01T00:30", reportBy: "2027-01-02" });
    const v = (reported: string) => incidentReportVerdict(library, t, "2026-12-10T09:00", "2026-12-10T10:00", reported, none);
    expect(v("2026-12-13T09:00")).toBe("Tepat waktu");
    expect(v("2026-12-13T09:01")).toBe("Hari batas: tanya Lead");
    expect(v("2026-12-14T00:00")).toBe("Terlambat");
  });
  it("incidents: OJK uses working days, others are not supported", () => {
    expect(incidentDeadlines(library, "OJK bank umum", "2026-12-10T09:00", "2026-12-11T10:00", none)).toMatchObject({ notifyBy: "2026-12-12T10:00", reportBy: "2026-12-18" });
    expect(incidentDeadlines(library, "OJK BPR/BPRS", "2026-12-10T09:00", "2026-12-11T10:00", none)).toMatchObject({ reportBy: "2026-12-22", notes: ["Lead memastikan titik awal hitungan"] });
    expect(incidentDeadlines(library, "Audit umum", "2026-12-10T09:00", "2026-12-11T10:00", none)).toMatchObject({ notifyBy: null, notes: ["Belum didukung. Tanya Lead"] });
    expect(() => incidentDeadlines(library, "Audit umum", "2026-12-12T09:00", "2026-12-11T10:00", none)).toThrow();
  });
  it("every calendar item gives a date", () => {
    for (const item of library.calendar) expect(calendarDate(item, 2027, none).date, item.duty).toMatch(/^2027-/);
    const find = (d: string) => library.calendar.find((i) => i.duty.startsWith(d))!;
    expect(calendarDate(find("Laporan kematangan KKS"), 2027, none).date).toBe("2027-01-29"); // 31 Jan 2027 is a Sunday
    expect(calendarDate(find("Self-assessment TIKMI (Jan"), 2027, none).date).toBe("2027-08-02"); // 1 Aug 2027 is a Sunday
    expect(calendarDate(find("Perubahan RBSP"), 2027, ["2027-06-30"]).date).toBe("2027-06-29");
  });
  it("report due date is only for BI PJP", () => {
    expect(reportDueDate("BI PJP tahunan", "2027-01-04", none)).toBe("2027-01-18");
    expect(reportDueDate("SNAP saja", "2027-01-04", none)).toBeNull();
  });
});
