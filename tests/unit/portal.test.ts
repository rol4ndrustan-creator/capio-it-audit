import { describe, expect, it } from "vitest";
import { clientView, EMPTY_WORK, evidenceOf, type Action, type Evidence, type Role, type Workspace } from "@/audit-engine";
import help from "../../data/help-draft.json";
import { allSah, AT, audit, library, run, sah, stamp, workspace } from "./helpers";

const steps = (ws: Workspace, list: [Action, Role?][]) => list.reduce((w, [a, r]) => run(w, a, r).workspace, ws);
const CODE = "BKT-024";
const asked: Evidence = { status: "Belum diterima", link: "", note: "", due: "2027-01-10", requested: stamp, checked: null };
const ws = (e: Partial<Evidence> = {}) => workspace(audit(), { ...allSah, [CODE]: { ...asked, ...e } });
const send = (link: string, absent?: string): [Action, Role?] => [{ type: "clientEvidence", auditId: "a1", code: CODE, link, ...(absent !== undefined && { absent }) }, "Klien"];
const got = (w: Workspace) => evidenceOf(w.evidence.e1, CODE);
const view = (w: Workspace) => clientView(library, [w.audits.a1], w.evidence.e1).documents.find((d) => d.code === CODE);

describe("client documents", () => {
  it("a sent link waits for the check", () => {
    const w = steps(ws(), [send(" https://contoh.example/a ")]);
    expect(got(w)).toMatchObject({ status: "Diterima", link: "https://contoh.example/a", checked: null });
    expect(view(w)?.status).toBe("Sedang dicek");
  });
  it("a repaired document can use the same link again", () => {
    const w = steps(ws({ status: "Perlu klarifikasi", link: "https://contoh.example/a", note: "Buram" }), [send("https://contoh.example/a")]);
    expect(got(w).status).toBe("Diterima");
  });
  it("a missing document needs an explanation and a letter, and stays unconfirmed", () => {
    expect(() => steps(ws(), [send("https://contoh.example/s", " ")])).toThrow("penjelasan");
    expect(() => steps(ws(), [send("", "Belum dibuat")])).toThrow("surat");
    const w = steps(ws(), [send("https://contoh.example/s", "Belum dibuat")]);
    expect(got(w)).toMatchObject({ status: "Diterima", absent: "Belum dibuat", checked: null });
    expect(got(steps(w, [send("https://contoh.example/file")])).absent).toBe("");
  });
  it("refuses documents not asked for or already accepted, unsafe links, and other roles", () => {
    expect(() => steps(ws({ requested: null }), [send("https://contoh.example/a")])).toThrow("belum diminta");
    expect(() => steps(ws({ ...sah, requested: stamp }), [send("https://contoh.example/a")])).toThrow("sudah diterima");
    expect(() => steps(ws(), [send("javascript:alert(1)")])).toThrow("http");
    expect(() => run(ws(), send("https://contoh.example/a")[0], "Konsultan")).toThrow();
    for (const type of ["setWork", "setEvidence", "sendFinding", "approve"] as const) expect(() => run(ws(), { type, auditId: "a1", controlId: "D05", code: CODE, patch: {} } as unknown as Action, "Klien")).toThrow("tidak boleh");
  });
});

describe("what the client can see", () => {
  const secret = (n: string) => `RAHASIA-${n}`;
  const w = ws({ link: "https://contoh.example/a", status: "Diterima", note: secret("catatan bukti") });
  const finding = {
    controlId: "D05", createdAt: AT, condition: "Kondisi", cause: "Sebab", impact: "Dampak", recommendation: "Saran", evidence: secret("bukti"), likelihood: 2, impactScore: 2, scoreReason: secret("skor"),
    clientResponse: "", noResponseAsOf: "", pic: "", target: "", status: "Open" as const, repairEvidence: secret("perbaikan"), verifier: secret("verifikator"), sent: stamp, released: stamp, returned: { ...stamp, note: secret("kembali") },
  };
  w.audits.a1.findings = { D05: finding, D08: { ...finding, controlId: "D08", condition: secret("draf"), released: null } };
  w.audits.a1.work = { D05: { ...EMPTY_WORK, facts: secret("fakta"), reason: secret("alasan"), verdict: "Tidak memenuhi" } };

  it("holds no internal text, verdict or unreleased finding", () => {
    const seen = JSON.stringify(clientView(library, [w.audits.a1], w.evidence.e1));
    expect(seen).not.toContain("RAHASIA");
    expect(seen).not.toContain("Tidak memenuhi");
    expect(seen).toContain("Kondisi");
  });
  it("the client answers released findings only", () => {
    const answer = (controlId: string, response = "Setuju"): [Action, Role?] => [{ type: "clientAnswer", auditId: "a1", controlId, response, pic: "Tono", target: "2027-02-01" }, "Klien"];
    expect(steps(w, [answer("D05")]).audits.a1.findings.D05).toMatchObject({ clientResponse: "Setuju", pic: "Tono", released: stamp });
    expect(() => steps(w, [answer("D05", " ")])).toThrow("tanggapan");
    expect(() => steps(w, [answer("D08")])).toThrow("tidak ditemukan");
  });
});

describe("texts and holidays", () => {
  it("every document has a draft explanation", () => {
    const texts = help.evidence as Record<string, { why: string; contains: string }>;
    for (const e of library.evidence) expect(texts[e.code]?.why, e.code).toMatch(/^Agar kami .+\.$/);
    expect(new Set(Object.values(texts).map((t) => t.why)).size).toBe(120);
    // Reasons in plain words never quote a rule or a number.
    for (const t of Object.values(texts)) expect(t.why).not.toMatch(/\d|Pasal|PADG|POJK/);
  });
  it("only a Lead approves texts, and the first approval stands", () => {
    const approve = (demo: boolean): Action => ({ type: "approveText", auditId: "a1", codes: [CODE], demo });
    const one = run(ws(), approve(false), "Lead").workspace;
    expect(run(one, approve(true), "Lead").workspace.clientTexts).toBe(one.clientTexts);
    expect(() => run(ws(), approve(false), "Konsultan")).toThrow();
  });
  it("only an Admin enters holidays, and can remove them", () => {
    const set = (date: string, name: string): Action => ({ type: "setHoliday", auditId: "", date, name });
    const one = run(ws(), set("2027-01-01", "Libur"), "Admin").workspace;
    expect(one.holidays).toEqual({ "2027-01-01": "Libur" });
    expect(run(one, set("2027-01-01", ""), "Admin").workspace.holidays).toEqual({});
    expect(() => run(ws(), set("", "Libur"), "Admin")).toThrow("tanggal");
    expect(() => run(ws(), set("2027-01-01", "Libur"), "Lead")).toThrow();
  });
});
