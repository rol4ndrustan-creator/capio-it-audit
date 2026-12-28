import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { knownGaps } from "@/audit-engine";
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
