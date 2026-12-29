import { describe, expect, it } from "vitest";
import { ActionError, controlStatus, type Action, type Role, type Workspace } from "@/audit-engine";
import { allSah, audit, control, golden, goodSample, library, run, workspace } from "./helpers";

const id = { auditId: "a1", controlId: "D05" };
const steps = (ws: Workspace, list: [Action, Role?][]) => list.reduce((w, [a, r]) => run(w, a, r).workspace, ws);
const code = (ws: Workspace) => controlStatus({ library, evidence: ws.evidence.e1 ?? {}, validations: ws.validations }, ws.audits.a1, control("D05")).code;
const fill: [Action][] = [[{ type: "setWork", ...id, patch: { design: "Sesuai", operation: "Berjalan", sample: goodSample, facts: "Fakta.", verdict: "Memenuhi" } }]];
const approve: [Action, Role?][] = [[{ type: "send", ...id }], [{ type: "readArticle", ...id }, "Lead"], [{ type: "validateArticle", ...id }, "Lead"], [{ type: "approve", ...id }, "Lead"]];
const done = () => steps(workspace(), [...fill, ...approve]);

describe("one control from start to finish", () => {
  it("reaches Lengkap", () => expect(code(done())).toBe("done"));

  it("cannot be approved before the article is validated", () => {
    const ws = steps(workspace(), [...fill, approve[0], approve[1]]);
    expect(() => run(ws, { type: "approve", ...id }, "Lead")).toThrow("Lead: validasi pasal");
  });

  it("a change after approval resets it and is logged", () => {
    const r = run(done(), { type: "setWork", ...id, patch: { facts: "Fakta baru." } });
    expect(code(r.workspace)).toBe("to-send");
    expect(r.log.map((l) => l.action)).toEqual(["Fakta diubah", "Persetujuan kontrol dibatalkan"]);
    expect(r.log[0]).toMatchObject({ detail: "Fakta. → Fakta baru.", by: "Konsultan", controlId: "D05" });
  });

  it("saving the same answer changes nothing", () => {
    const ws = done();
    expect(run(ws, { type: "setWork", ...id, patch: { facts: "Fakta." } })).toEqual({ workspace: ws, log: [] });
  });

  it("saves sample fields one by one", () => {
    const ws = steps(done(), [[{ type: "setWork", ...id, patch: { sample: { tested: 5 } } }], [{ type: "setWork", ...id, patch: { sample: { failed: 1 } } }]]);
    expect(ws.audits.a1.work.D05.sample).toEqual({ ...goodSample, tested: 5, failed: 1 });
  });

  it("a changed evidence link or high-risk mark also resets it", () => {
    expect(code(run(done(), { type: "setEvidence", auditId: "a1", code: "BKT-024", patch: { link: "https://contoh.example/baru" } }).workspace)).toBe("evidence-not-sah");
    expect(code(run(done(), { type: "setHighRisk", ...id, on: true, reason: "x" }, "Lead").workspace)).toBe("sample");
  });

  it("return, fix, send again", () => {
    let ws = steps(workspace(), [...fill, approve[0], [{ type: "return", ...id, note: "Lengkapi" }, "Lead"]]);
    expect(code(ws)).toBe("returned");
    ws = steps(ws, [[{ type: "send", ...id }]]);
    expect(ws.audits.a1.work.D05).toMatchObject({ returned: null, returnedFixed: true });
    expect(() => run(ws, { type: "return", ...id, note: " " }, "Lead")).toThrow(ActionError);
  });

  it("a failed verdict drafts a finding from the facts, and withdraws it with the verdict", () => {
    const failed = steps(workspace(), [...fill, [{ type: "setWork", ...id, patch: { operation: "Tidak berjalan", verdict: "Tidak memenuhi" } }]]);
    expect(failed.audits.a1.findings.D05).toMatchObject({ condition: "Fakta.", evidence: "BKT-024", status: "Open" });
    expect(code(failed)).toBe("to-send");
    expect(steps(failed, [[{ type: "setWork", ...id, patch: { verdict: "Memenuhi" } }]]).audits.a1.findings).toEqual({});
  });
});

describe("profile and scope", () => {
  it("a changed profile answer cancels the scope approval", () => {
    const r = run(workspace(), { type: "setProfile", auditId: "a1", key: "nama", value: "PT Contoh Lain" });
    expect(r.workspace.audits.a1).toMatchObject({ gapsReviewed: null, profile: { scope: "", tglscope: "" } });
    expect(() => run(r.workspace, fill[0][0])).toThrow("Terkunci");
    expect(() => run(r.workspace, { type: "requestEvidence", auditId: "a1", due: "2027-01-10" })).toThrow("Terkunci");
    // Preparing the request list stays possible.
    expect(run(r.workspace, { type: "setEvidence", auditId: "a1", code: "BKT-001", patch: { due: "2027-01-10" } }).log).toHaveLength(1);
  });
  it("scope cannot be approved before the gaps are reviewed", () => {
    const ws = workspace({ ...audit("tahunan", { scope: "" }), gapsReviewed: null });
    const scope: Action = { type: "setProfile", auditId: "a1", key: "scope", value: "Ya" };
    expect(() => run(ws, scope, "Lead")).toThrow("batas cakupan");
    expect(run(run(ws, { type: "reviewGaps", auditId: "a1", done: true }, "Lead").workspace, scope, "Lead").workspace.audits.a1.profile.scope).toBe("Ya");
  });
  it("changing the testing level cancels control approvals", () => {
    const ws = run(done(), { type: "setProfile", auditId: "a1", key: "tingkat", value: "Uji desain saja" }).workspace;
    expect(ws.audits.a1.work.D05).toMatchObject({ sent: null, approval: null });
  });
  it("a Lead scope change needs a reason", () =>
    expect(() => run(workspace(), { type: "setLeadScope", ...id, decision: "out", reason: "" }, "Lead")).toThrow("alasan"));
});

describe("evidence", () => {
  const set = (patch: object, ws = workspace(audit(), {}), role: Role = "Konsultan") => run(ws, { type: "setEvidence", auditId: "a1", code: "BKT-024", patch }, role).workspace;
  it("a link means received, and accepting records who and when", () => {
    const got = set({ link: "https://contoh.example/a" });
    expect(got.evidence.e1["BKT-024"]).toMatchObject({ status: "Diterima", checked: null });
    expect(set({ status: "Valid" }, got).evidence.e1["BKT-024"].checked?.by).toBe("Konsultan");
  });
  it("refuses unsafe links, acceptance without link, and rejection without reason", () => {
    expect(() => set({ link: "javascript:alert(1)" })).toThrow("http");
    expect(() => set({ status: "Valid" })).toThrow("tautannya");
    expect(() => set({ link: "https://a.example", status: "Perlu klarifikasi" })).toThrow("diperbaiki");
  });
  it("requests each type once", () => {
    const r = run(workspace(audit(), {}), { type: "requestEvidence", auditId: "a1", due: "2027-01-10" });
    expect(Object.keys(r.workspace.evidence.e1)).toHaveLength(golden("tahunan").requested_evidence_count);
    expect(run(r.workspace, { type: "requestEvidence", auditId: "a1", due: "2027-02-10" }).log).toEqual([]);
  });
  it("is shared by a second SNAP role, and a change there resets this audit too", () => {
    const ws = run({ ...workspace(audit("tahunan_snap")) }, { type: "copyForRole", auditId: "a1", newId: "a2" }).workspace;
    expect(ws.audits.a2).toMatchObject({ engagementId: "e1", gapsReviewed: null, profile: { peran: "", nama: "PT Contoh Pay Indonesia" } });
    expect(ws.audits.a2.profile).not.toHaveProperty("scope");
    expect(() => run(workspace(), { type: "copyForRole", auditId: "a1", newId: "a2" })).toThrow("SNAP");
  });
});

describe("roles", () => {
  it.each<[Role, Action]>([
    ["Konsultan", { type: "approve", ...id }], ["Konsultan", { type: "validateArticle", ...id }], ["Lead", { type: "setWork", ...id, patch: {} }],
    ["Junior", { type: "return", ...id, note: "x" }], ["QA", { type: "approve", ...id }], ["Klien", { type: "setEvidence", auditId: "a1", code: "BKT-024", patch: {} }],
    ["Konsultan", { type: "setProfile", auditId: "a1", key: "scope", value: "Ya" }], ["Lead", { type: "setProfile", auditId: "a1", key: "nama", value: "x" }],
  ])("%s may not %j", (role, action) => expect(() => run(workspace(), action, role)).toThrow(ActionError));

  it("a junior tests and sends any control, but cannot approve or change the profile", () => {
    const ws = steps(workspace(audit(), allSah), fill.map(([action]) => [action, "Junior"]));
    const sent = run(ws, { type: "send", ...id }, "Junior").workspace;
    expect(sent.audits.a1.work.D05.sent).not.toBeNull();
    expect(() => run(sent, { type: "approve", ...id }, "Junior")).toThrow(ActionError);
    expect(() => run(sent, { type: "validateArticle", ...id }, "Junior")).toThrow(ActionError);
    expect(() => run(sent, { type: "setProfile", auditId: "a1", key: "nama", value: "x" }, "Junior")).toThrow(ActionError);
  });

  it.each<Role>(["Konsultan", "Lead"])("%s may set a control aside for a junior without locking it", (role) => {
    const handed = run(workspace(), { type: "handOver", ...id, note: "Tolong cek" }, role).workspace;
    expect(handed.audits.a1.work.D05.handover).toEqual({ note: "Tolong cek" });
    expect(run(handed, fill[0][0], "Konsultan").workspace.audits.a1.work.D05.handover).not.toBeNull();
    expect(run(handed, { type: "takeBack", ...id }, role).workspace.audits.a1.work.D05.handover).toBeNull();
    expect(() => run(handed, { type: "handOver", ...id, note: "" }, "Junior")).toThrow(ActionError);
  });

  it("the Lead can write a note on the gaps, and only the Lead", () => {
    const ws = run(workspace(), { type: "noteGaps", auditId: "a1", text: " Klien bukan bursa. " }, "Lead").workspace;
    expect(ws.audits.a1.gapsNote).toBe("Klien bukan bursa.");
    expect(ws.audits.a1.profile.scope).toBe("Ya");
    expect(() => run(ws, { type: "noteGaps", auditId: "a1", text: "x" }, "Konsultan")).toThrow(ActionError);
  });

  it("the demo validation is marked as demo and never overwrites a real one", () => {
    const real = steps(workspace(audit(), allSah), [...fill, approve[0], approve[1], approve[2]]);
    const ws = run(real, { type: "validateAllDemo", auditId: "a1" }, "Lead").workspace;
    expect(ws.validations[`${library.meta.version}:D05`].demo).toBe(false);
    expect(ws.validations[`${library.meta.version}:A01`].demo).toBe(true);
    expect(Object.keys(ws.validations)).toHaveLength(277);
  });
});
