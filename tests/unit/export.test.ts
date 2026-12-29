import write from "write-excel-file/universal";
import { describe, expect, it } from "vitest";
import { activeControls, applyAction, controlViews, EMPTY_WORKSPACE, type Workspace } from "@/audit-engine";
import { TEAM } from "@/ui/demo";
import { scenarioSteps } from "@/ui/demo-scenarios";
import { checklistSheets, exportName, fullHex, type Palette } from "@/ui/export";
import { AT, library } from "./helpers";

let n = 0;
let ws: Workspace = EMPTY_WORKSPACE;
for (const [role, action] of scenarioSteps(() => `id${++n}`, new Date(AT))) ws = applyAction(library, ws, action, { name: TEAM[role], role }, AT).workspace;

const palette = new Proxy({}, { get: () => ({ text: "#111111", fill: "#EEEEEE" }) }) as Palette;
const build = (code: string, change = (w: Workspace) => w) => {
  const state = change(ws);
  const audit = Object.values(state.audits).find((a) => a.profile.nama.startsWith(code))!;
  const ctx = { library, evidence: state.evidence[audit.engagementId] ?? {}, validations: state.validations };
  const data = { audit, library, ctx, views: controlViews(ctx, audit, activeControls(library, audit)) };
  return checklistSheets(data, { by: "Rani Contoh", at: AT }, palette);
};
const sheets = (code: string, change?: (w: Workspace) => Workspace) => build(code, change).map((s) => (s as unknown as { data: unknown[][] }).data.map((r) => r.map((c) => (c as { value?: unknown } | null)?.value ?? null)));
const record = (sheet: unknown[][], id: string) => Object.fromEntries(sheet[0].map((h, i) => [h, sheet.find((r) => r[0] === id)![i]]));

describe("Excel export", () => {
  it("has every control of every audit once, in both sheets, with matching columns", () => {
    for (const audit of Object.values(ws.audits)) {
      const [, list, detail, documents] = sheets(audit.profile.nama);
      const ids = activeControls(library, audit).map((c) => c.id);
      expect(detail.slice(1).map((r) => r[0])).toEqual(ids);
      expect(list.slice(1, ids.length + 1).map((r) => r[0])).toEqual(ids);
      for (const sheet of [list, detail, documents]) expect(new Set(sheet.map((r) => r.length)).size).toBe(1);
    }
  });
  it("copies the regulation text word for word", () => {
    const [, , detail] = sheets("U02");
    for (const c of activeControls(library, Object.values(ws.audits).find((a) => a.profile.nama.startsWith("U02"))!)) {
      const r = record(detail, c.id);
      expect([r.Pasal, r.Aturan, r["Memenuhi Jika"], r["Tidak Memenuhi Jika"]]).toEqual([c.legal_basis, c.rule_summary, c.pass_if, c.fail_if]);
    }
  });
  it("shows status, verdict, sample and evidence as the app does", () => {
    const [summary, list, detail, documents] = sheets("U02");
    expect(summary.find((r) => r[0] === "Selesai dikerjakan")![1]).toBe(34);
    expect(record(list, "F03")).toMatchObject({ Status: "Dikembalikan", "Langkah Berikutnya": "Dikembalikan: Tulis nomor kelima tiket yang diuji." });
    expect(record(detail, "G01")).toMatchObject({ "Minimum Sampel": 40, Diuji: 25, Risiko: "Tinggi: Volume transaksi naik tajam pada periode audit." });
    expect(record(detail, "A02")).toMatchObject({ Putusan: "Tidak memenuhi" });
    expect(record(detail, "A02")["Draf Temuan"]).toContain("Ketidaksesuaian: ");
    expect(record(documents, "BKT-001")).toMatchObject({ Status: "Diterima", "Dicek Oleh": "Rani Contoh" });
  });
  it("lists a control the Lead took out, with the reason", () => {
    const [, list] = sheets("U10");
    expect(record(list, "R01")).toMatchObject({ Status: "Di luar lingkup", "Langkah Berikutnya": "Alasan Lead: Sudah diperiksa di audit lain (contoh fiktif)." });
  });
  it("writes text that looks like a formula as text and drops control characters", () => {
    const [, , detail] = sheets("U11", (w) => {
      const id = Object.values(w.audits).find((a) => a.profile.nama.startsWith("U11"))!.id;
      return applyAction(library, w, { type: "setWork", auditId: id, controlId: "U05", patch: { facts: "=1+1\u000b\nbaris dua" } }, { name: "Rani Contoh", role: "Konsultan" }, AT).workspace;
    });
    expect(record(detail, "U05").Fakta).toBe("=1+1\nbaris dua");
  });
  it("writes a real Excel file for every audit", async () => {
    for (const code of ["U01", "U02", "U04", "U05", "U12"]) {
      const bytes = new Uint8Array(await (await write(build(code), { fontFamily: "Arial", fontSize: 10 }).toBlob()).arrayBuffer());
      expect([...bytes.slice(0, 2)]).toEqual([0x50, 0x4b]);
    }
  });
  it("gives Excel six-digit colours", () => {
    expect([fullHex(" #fff"), fullHex("#1c379c")]).toEqual(["#ffffff", "#1c379c"]);
  });
  it("holds the findings, the 14 QA checks and the history", () => {
    const [, , , , profile, findings, release] = sheets("U13");
    expect(profile.find((r) => r[1] === library.profile_questions.find((q) => q.key === "nama")!.question)![2]).toContain("U13");
    expect(findings.slice(1).map((r) => r[13])).toEqual(["Draf", "Dikembalikan", "Menunggu Lead", "Dirilis", "Dirilis", "Dirilis", "Dirilis"]);
    for (const c of library.qa_checks) expect(release.some((r) => r[1] === c.check)).toBe(true);
    const issued = sheets("U15")[6];
    expect(issued.find((r) => r[1] === "Kesimpulan positif")![2]).toBe("Tidak");
    expect(issued.find((r) => r[1] === "Laporan terbit")![2]).toBe("Sudah");
  });
  it("makes a safe file name", () => {
    expect(exportName('PT A/B: "x"', "2026-12-28T20:00:00Z")).toBe("Kertas Kerja PT AB x 2026-12-29.xlsx");
  });
});
