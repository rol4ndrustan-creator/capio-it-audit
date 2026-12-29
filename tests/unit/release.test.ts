import { describe, expect, it } from "vitest";
import { activeControls, applyAction, findingStep, readyForQa, reportCanIssue, type Action, type Audit, type FindingPatch, type Role, type Verdict, type Workspace } from "@/audit-engine";
import { allSah, allValidated, AT, audit, ctx, goodSample, goodWork, library, run, workspace } from "./helpers";

const id = { auditId: "a1", controlId: "D05" };
const steps = (ws: Workspace, list: [Action, Role?][]) => list.reduce((w, [a, r]) => run(w, a, r).workspace, ws);
const content: FindingPatch = { condition: "Kondisi", cause: "Belum diketahui", impact: "Dampak", recommendation: "Saran", likelihood: 2, impactScore: 3, scoreReason: "Alasan" };
const set = (patch: FindingPatch): [Action, Role?] => [{ type: "setFinding", ...id, patch }];
const send: [Action, Role?] = [{ type: "sendFinding", ...id }];
const release: [Action, Role?] = [{ type: "releaseFinding", ...id }, "Lead"];
const answer = set({ clientResponse: "Setuju", pic: "Tono", target: "2027-02-01" });

/** Every control approved. The named ones failed and got a draft finding through the normal flow. */
function base(failed: Record<string, Verdict> = {}): Workspace {
  const a: Audit = audit();
  for (const c of activeControls(library, a)) a.work[c.id] = { ...goodWork, sample: { ...goodSample, population: 1, tested: 1 } };
  let ws: Workspace = { ...workspace(a, allSah), validations: allValidated };
  for (const [controlId, verdict] of Object.entries(failed)) {
    const c = { auditId: "a1", controlId };
    ws = steps(ws, [
      [{ type: "setWork", ...c, patch: { operation: "Tidak berjalan", verdict } }],
      [{ type: "send", ...c }], [{ type: "readArticle", ...c }, "Lead"], [{ type: "approve", ...c }, "Lead"],
    ]);
  }
  return ws;
}
const failed = () => base({ D05: "Tidak memenuhi" });
const f = (ws: Workspace) => ws.audits.a1.findings.D05;
const released = () => steps(failed(), [set(content), send, release, answer]);
const checks = library.qa_checks.map(({ no }): [Action, Role?] => [{ type: "setQa", auditId: "a1", no, result: "Lulus", reason: "" }, "QA"]);
const sign = (as: "lead" | "qa" | "signatory", role: Role): [Action, Role?] => [{ type: "sign", auditId: "a1", as }, role];
const signed: [Action, Role?][] = [...checks, sign("lead", "Lead"), sign("qa", "QA"), sign("signatory", "Penandatangan")];
const issue: [Action, Role?] = [{ type: "issueReport", auditId: "a1" }, "Lead"];
// The test actors are named after their role, so the independent QA needs another name than the profile's Lead and auditors.

describe("a finding", () => {
  it("goes from draft to the Lead, to the client, and to closed", () => {
    let ws = failed();
    expect(findingStep(f(ws))).toBe("Draf");
    expect(() => steps(ws, [send])).toThrow("penyebab");
    ws = steps(ws, [set(content), send]);
    expect(findingStep(f(ws))).toBe("Menunggu Lead");
    expect(() => steps(ws, [answer])).toThrow("setelah Lead merilis");
    ws = steps(ws, [release, answer]);
    expect(findingStep(f(ws))).toBe("Dirilis");
    expect(() => steps(ws, [[{ type: "closeFinding", ...id }, "Lead"]])).toThrow("bukti perbaikan");
    ws = steps(ws, [set({ status: "In Progress", repairEvidence: "https://contoh.example/r" }), [{ type: "closeFinding", ...id }, "Lead"]]);
    expect(f(ws)).toMatchObject({ status: "Closed terverifikasi", verifier: "Lead" });
    // New repair evidence has to be verified again.
    expect(f(steps(ws, [set({ repairEvidence: "https://contoh.example/r2" })]))).toMatchObject({ status: "In Progress", verifier: "" });
  });

  it("can be returned with a note", () => {
    const ws = steps(failed(), [set(content), send, [{ type: "returnFinding", ...id, note: "Perjelas" }, "Lead"]]);
    expect(findingStep(f(ws))).toBe("Dikembalikan");
    expect(f(steps(ws, [send])).returned).toBeNull();
    expect(() => steps(steps(ws, [send]), [[{ type: "returnFinding", ...id, note: " " }, "Lead"]])).toThrow("catatan");
  });

  it("goes back to draft when its content or its control changes, but not when the client answers", () => {
    expect(findingStep(f(released()))).toBe("Dirilis");
    expect(findingStep(f(steps(released(), [set({ impact: "Lain" })])))).toBe("Draf");
    const changed = run(released(), { type: "setWork", ...id, patch: { facts: "Fakta lain" } });
    expect(findingStep(f(changed.workspace))).toBe("Draf");
    expect(changed.log.map((l) => l.action)).toContain("Temuan kembali ke draf");
  });

  it("is released only after its control is approved", () => {
    const ws = steps(failed(), [set(content), send]);
    const w = ws.audits.a1.work.D05;
    const waiting = { ...ws, audits: { a1: { ...ws.audits.a1, work: { ...ws.audits.a1.work, D05: { ...w, approval: null } } } } };
    expect(() => steps(waiting, [release])).toThrow("Setujui kontrolnya dulu");
  });

  it("someone's work is never dropped silently when the verdict changes", () => {
    const ws = steps(released(), [[{ type: "setWork", ...id, patch: { operation: "Berjalan", verdict: "Memenuhi" } }]]);
    expect(f(ws).impact).toBe("Dampak");
    expect(readyForQa(ctx({ evidence: ws.evidence.e1 }), ws.audits.a1).reasons).toContain("1 temuan tidak cocok lagi dengan putusan kontrolnya");
    expect(() => run(ws, { type: "dropFinding", ...id, reason: "" })).toThrow("alasan");
    expect(run(ws, { type: "dropFinding", ...id, reason: "Diuji ulang" }).workspace.audits.a1.findings).toEqual({});
    expect(() => run(released(), { type: "dropFinding", ...id, reason: "x" })).toThrow("masih gagal");
  });

  it("refuses bad scores and links, and other roles", () => {
    expect(() => steps(failed(), [set({ likelihood: 5 })])).toThrow("1 sampai 4");
    expect(() => steps(released(), [set({ repairEvidence: "javascript:1" })])).toThrow("http");
    expect(() => run(failed(), { type: "setFinding", ...id, patch: { cause: "x" } }, "Lead")).toThrow();
    expect(() => run(steps(failed(), [set(content), send]), { type: "releaseFinding", ...id }, "Konsultan")).toThrow();
  });
});

describe("QA and release", () => {
  const asQa = (ws: Workspace, list: [Action, Role?][]) => list.reduce((w, [action, role = "Konsultan"]) =>
    applyAction(library, w, action, { name: role === "QA" ? "Dewi" : role, role }, AT).workspace, ws);

  it("runs in order: checks, Lead, QA, signatory, then the report", () => {
    const ws = released();
    expect(() => asQa(ws, [sign("qa", "QA")])).toThrow("Lead harus menyetujui dulu");
    expect(() => asQa(ws, [sign("lead", "Lead"), sign("qa", "QA")])).toThrow("14 pemeriksaan");
    expect(() => asQa(ws, [...checks, sign("lead", "Lead"), sign("signatory", "Penandatangan")])).toThrow("Lead dan QA");
    expect(() => asQa(ws, [issue])).toThrow("QA");
    const out = asQa(ws, [...signed, issue]);
    expect(out.audits.a1.release.issued).toMatchObject({ conclusion: "Tidak" });
  });

  it("QA is independent and only the right role signs", () => {
    const ws = released();
    for (const name of ["Lead", "Auditor"]) expect(() => applyAction(library, ws, checks[0][0], { name, role: "QA" }, AT)).toThrow("tidak boleh sama");
    expect(() => asQa(ws, [sign("lead", "Penandatangan")])).toThrow("Hanya Lead");
    expect(() => run(ws, checks[0][0], "Lead")).toThrow();
  });

  it("a check that did not pass needs a reason", () => {
    const qa = (result: "Tidak lulus" | "Tidak berlaku", reason: string): [Action, Role?] => [{ type: "setQa", auditId: "a1", no: 3, result, reason }, "QA"];
    expect(() => asQa(released(), [qa("Tidak berlaku", "")])).toThrow("alasan");
    expect(() => asQa(released(), [...checks, qa("Tidak lulus", "x"), sign("lead", "Lead"), sign("qa", "QA")])).toThrow("1 pemeriksaan");
  });

  it("the Lead must rule before signing when the engine leaves it to the Lead", () => {
    const e07 = { auditId: "a1", controlId: "E07" };
    const ws = steps(base({ E07: "Tidak memenuhi" }), [
      [{ type: "setFinding", ...e07, patch: content }], [{ type: "sendFinding", ...e07 }], [{ type: "releaseFinding", ...e07 }, "Lead"],
      [{ type: "setFinding", ...e07, patch: { clientResponse: "Setuju", pic: "Tono", target: "2027-02-01" } }],
    ]);
    expect(() => asQa(ws, [sign("lead", "Lead")])).toThrow("putusan Lead");
    const ruling: [Action, Role?] = [{ type: "setRuling", auditId: "a1", answer: "Ya", reason: "Dampak kecil" }, "Lead"];
    const out = asQa(ws, [ruling, ...signed, issue]);
    expect(out.audits.a1.release.issued?.conclusion).toBe("Ya");
    expect(out.audits.a1.release.issued?.reasons).toContain("Putusan Lead: Dampak kecil");
    expect(() => asQa(released(), [ruling])).toThrow("tidak memerlukan");
  });

  it("a change after approval cancels the approvals and QA looks again", () => {
    const ws = asQa(released(), signed);
    const r = run(ws, { type: "setFinding", ...id, patch: { pic: "Lain" } });
    const a = r.workspace.audits.a1;
    expect(a.release).toMatchObject({ lead: null, qa: null, signatory: null });
    expect(a.qa[1].stale).toBe(true);
    expect(reportCanIssue(ctx(), a).reasons).toContain("14 pemeriksaan QA belum lulus");
    expect(r.log.map((l) => l.action)).toContain("Persetujuan laporan dibatalkan");
  });

  it("an issued audit is locked except for follow-up, until the Lead reopens it", () => {
    const ws = asQa(released(), [...signed, issue]);
    expect(() => steps(ws, [[{ type: "setWork", ...id, patch: { facts: "x" } }]])).toThrow("sudah terbit");
    expect(() => steps(ws, [set({ impact: "x" })])).toThrow("tindak lanjut");
    expect(() => run(ws, { type: "setEvidence", auditId: "a1", code: "BKT-024", patch: { link: "https://contoh.example/z" } })).toThrow("sudah terbit");
    const closed = steps(ws, [set({ status: "In Progress", repairEvidence: "https://contoh.example/r" }), [{ type: "closeFinding", ...id }, "Lead"]]);
    expect(closed.audits.a1.release).toEqual(ws.audits.a1.release);
    const open = run(ws, { type: "reopen", auditId: "a1", reason: "Koreksi" }, "Lead").workspace.audits.a1;
    expect(open.release).toMatchObject({ issued: null, lead: null });
    expect(open.qa[1].stale).toBe(true);
  });
});
