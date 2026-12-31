import { describe, expect, it } from "vitest";
import { activeControls, clientPlan, controlPlan, controlViews, documentPlan, EMPTY_WORK, evidenceOf, unrequestedBySession, type ClientDocument, type Evidence, type Role, type Work } from "@/audit-engine";
import { allSah, allValidated, AT, audit, library, run, sah, stamp, workspace } from "./helpers";

const waiting: Evidence = { status: "Belum diterima", link: "", note: "", due: "2027-01-10", requested: stamp, checked: null };
const all = activeControls(library, audit());
const plan = (role: Role, work: Record<string, Partial<Work>> = {}, evidence: Record<string, Evidence> = allSah, highRisk = {}) => {
  const a = { ...audit(), highRisk, work: Object.fromEntries(Object.entries(work).map(([k, w]) => [k, { ...EMPTY_WORK, ...w }])) };
  return controlPlan(controlViews({ library, evidence, validations: allValidated }, a, all), role, { highRisk, evidence });
};
const of = (cards: ReturnType<typeof plan>, id: string) => cards.find((c) => c.view.control.id === id)!;
const [first, second, third, fourth] = all.map((c) => c.id);

describe("control plan", () => {
  it("holds every control once, in three columns in order", () => {
    const cards = plan("Konsultan", { [first]: { later: true } }, {});
    expect(cards.map((c) => c.view.control.id).sort()).toEqual(all.map((c) => c.id).sort());
    const order = cards.map((c) => ["todo", "waiting", "done"].indexOf(c.column));
    expect(order).toEqual([...order].sort());
  });
  it("consultant: returned, started, high risk, ready, later; a junior's task waits", () => {
    const cards = plan("Konsultan", { [third]: { returned: { ...stamp, note: "x" } }, [second]: { facts: "x" }, [first]: { later: true }, [all[5].id]: { handover: { ...stamp, note: "x" } } }, allSah, { [fourth]: { ...stamp, reason: "x" } });
    expect(cards.slice(0, 3).map((c) => [c.view.control.id, c.state])).toEqual([[third, "Dikembalikan"], [second, "Belum selesai"], [fourth, "Siap dicek"]]);
    expect(cards.filter((c) => c.column === "todo").at(-1)).toMatchObject({ state: "Nanti" });
    expect(of(cards, all[5].id)).toMatchObject({ column: "waiting", state: "Dikerjakan junior" });
  });
  it("junior: the own task comes first", () => {
    const cards = plan("Junior", { [third]: { returned: { ...stamp, note: "x" } }, [fourth]: { handover: { ...stamp, note: "x" } } });
    expect(cards[0]).toMatchObject({ state: "Tugas Anda", column: "todo" });
  });
  it("Lead: only questions and sent controls are work", () => {
    const cards = plan("Lead", { [third]: { question: { text: "?", answer: "" } }, [second]: { facts: "x" } });
    expect(cards.filter((c) => c.column === "todo").map((c) => c.view.control.id)).toEqual([third]);
    expect(of(cards, second).state).toBe("Sedang diuji");
  });
  it("waits for the client with the nearest date, and says when nobody has asked", () => {
    const codes = all[0].evidence;
    const cards = plan("Konsultan", {}, Object.fromEntries(codes.map((c) => [c, waiting])));
    expect(of(cards, first)).toMatchObject({ column: "waiting", state: "Menunggu klien", due: "2027-01-10" });
    expect(cards.some((c) => c.state === "Dokumen belum diminta")).toBe(true);
  });
});

describe("document plan", () => {
  it("check, ask, then wait", () => {
    const evidence: Record<string, Evidence> = { b: { ...waiting, status: "Diterima", link: "https://a.example" }, c: waiting, d: sah, e: { ...waiting, due: "2026-01-01" } };
    expect(documentPlan(["a", "b", "c", "d", "e"], evidence, "2027-01-01").map((d) => [d.code, d.state])).toEqual([["b", "Perlu dicek"], ["a", "Belum diminta"], ["e", "Lewat batas"], ["c", "Menunggu klien"], ["d", "Diterima"]]);
  });
  it("requests go out per session, and each keeps its own deadline", () => {
    const a = audit();
    const views = controlViews({ library, evidence: {}, validations: {} }, a, all);
    const batches = unrequestedBySession({ library, evidence: {}, validations: {} }, views);
    const codes = batches.flatMap((b) => b.codes);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.length).toBe(new Set(all.flatMap((c) => c.evidence)).size);
    const ws = run(workspace(a, {}), { type: "requestEvidence", auditId: a.id, due: "2027-02-01", codes: batches[0].codes }).workspace;
    expect(evidenceOf(ws.evidence.e1, batches[0].codes[0])).toMatchObject({ due: "2027-02-01", requested: { at: AT } });
    expect(evidenceOf(ws.evidence.e1, batches[1].codes[0]).requested).toBeNull();
  });
});

describe("client plan", () => {
  const doc = (code: string, status: ClientDocument["status"], due = "") => ({ code, status, due }) as ClientDocument;
  it("shows one date at a time, repairs first", () => {
    const p = clientPlan([doc("a", "Belum dikirim", "2027-01-20"), doc("b", "Belum dikirim", "2027-01-10"), doc("c", "Perlu diperbaiki", "2027-01-30"), doc("d", "Sedang dicek"), doc("e", "Diterima")], "2027-01-01");
    expect([p.now, p.later, p.checking, p.accepted].map((l) => l.map((d) => d.code))).toEqual([["c", "b"], ["a"], ["d"], ["e"]]);
    expect([p.due, p.late]).toEqual(["2027-01-10", false]);
  });
  it("takes everything that is late together", () => {
    const p = clientPlan([doc("a", "Belum dikirim", "2027-01-01"), doc("b", "Belum dikirim", "2027-01-05"), doc("c", "Belum dikirim", "2027-01-20")], "2027-01-10");
    expect(p.now.map((d) => d.code)).toEqual(["a", "b"]);
    expect(p.late).toBe(true);
  });
  it("without dates everything is due now", () => expect(clientPlan([doc("a", "Belum dikirim")], "2027-01-10")).toMatchObject({ due: "", late: false, now: [{ code: "a" }] }));
});
