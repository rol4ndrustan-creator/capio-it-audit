import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { knownGaps } from "@/audit-engine";
import { getLibrary } from "@/library";
import help from "../../data/help-draft.json";
import { termsIn } from "@/ui/terms";
import drafts from "../../data/samples-draft.json";
import { golden, library } from "./helpers";

describe("draft samples", () => {
  const snap = library.controls.filter((c) => /^[ST]\d/.test(c.id));
  it("cover every SNAP control, and the non-PJP texts, with three samples", () => {
    const expected = snap.flatMap((c) => (c.override_for_non_pjp ? [c.id, `${c.id}:non-pjp`] : [c.id]));
    expect(Object.keys(drafts.samples).sort()).toEqual(expected.sort());
    for (const s of Object.values(drafts.samples)) expect(Object.keys(s)).toEqual(["Memenuhi", "Tidak memenuhi", "Bukti belum cukup"]);
    expect(drafts.library_version).toBe(library.meta.version);
  });
});

describe("help texts", () => {
  const texts = [library, getLibrary("0.5")!].flatMap((l) => l.controls).map((c) => [
    c.title, c.rule_summary, c.pass_if, c.fail_if, c.test_design, c.test_operation, c.common_mistake, c.example_note,
    ...Object.values(c.minimum_by_package ?? {}), ...c.evidence.map((code) => library.evidence.find((e) => e.code === code)!.name),
  ].join("\n"));
  it("explain every document, with an example", () => {
    expect(help.library_version).toBe(library.meta.version);
    expect(Object.keys(help.evidence).sort()).toEqual(library.evidence.map((e) => e.code).sort());
    for (const [code, h] of Object.entries(help.evidence)) expect(h.contains && h.example, code).toBeTruthy();
  });
  it("hold no term that no library version uses", () => {
    const used = new Set(texts.flatMap((t) => termsIn(t).map((x) => x.term)));
    expect(help.terms.map((t) => t.term).filter((t) => !used.has(t))).toEqual([]);
  });
  it("find whole words only, and the longest name first", () => {
    expect(termsIn("Laporan SOC 2 dan B2B2C").map((t) => t.term)).toEqual(["B2B2C", "SOC 2"]);
    expect(termsIn("Masked SKALA discord")).toEqual([]);
    expect(termsIn("server dc")).toEqual([]);
  });
});

describe("known gaps", () => {
  it("follow the audit type, plus SNAP when it is added", () => {
    const count = (p: Record<string, string>) => knownGaps(library.known_gaps, library, p).length;
    expect(count(golden("umum").profile)).toBe(1);
    expect(count({ ...golden("umum").profile, addS: "Ya" })).toBe(2);
    expect(count(golden("tahunan").profile)).toBe(5);
  });
});

describe("design tokens", () => {
  it("raw colours live only in tokens.css", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith("tokens.css"));
    for (const f of files) expect(readFileSync(`src/${f}`, "utf8"), f).not.toMatch(/#[0-9a-f]{6}\b|rgba?\(/i);
  });
});
