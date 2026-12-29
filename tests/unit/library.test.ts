import { describe, expect, it } from "vitest";
import { activeControls, articleKey, effectiveControl, evaluate, requestedEvidence, unknownControls, visibleProfile, type Profile, type Rule } from "@/audit-engine";
import { currentLibrary, getLibrary } from "@/library";
import { integrityProblems, parseLibrary, type Library } from "@/library/schema";
import raw from "../../data/audit-library.json";
import { audit, control, golden, library } from "./helpers";

describe("library", () => {
  it("has the promised size", () => {
    expect(library.controls).toHaveLength(274);
    expect(library.evidence).toHaveLength(120);
    expect(integrityProblems(library)).toEqual([]);
  });

  it("refuses a changed count, an unknown reference and an extra field", () => {
    const copy = () => structuredClone(raw) as unknown as Library;
    const fewer = copy();
    fewer.controls.pop();
    expect(() => parseLibrary(fewer)).toThrow(/controls: found 273/);
    const broken = copy();
    broken.controls[0].evidence = ["BKT-999"];
    expect(() => parseLibrary(broken)).toThrow(/unknown evidence BKT-999/);
    expect(() => parseLibrary({ ...copy(), extra: 1 })).toThrow();
  });
});

describe("library versions", () => {
  it("0.6 differs from 0.5 only in 42 titles and test instructions, never in a rule", () => {
    const old = getLibrary("0.5")!;
    expect(currentLibrary.meta.version).toBe("0.6");
    const editable = ["title", "test_design", "test_operation"] as const;
    const blank = (l: Library) => ({ ...l, meta: null, controls: l.controls.map((c) => ({ ...c, title: "", test_design: "", test_operation: "" })) });
    expect(blank(currentLibrary)).toEqual(blank(old));
    expect(old.controls.flatMap((c, i) => editable.filter((k) => c[k] !== currentLibrary.controls[i][k]))).toHaveLength(42);
  });
});

describe("golden tests", () => {
  it.each(library.golden_tests.map((g) => [g.name, g] as const))("%s", (_, g) => {
    const active = activeControls(library, { profile: g.profile, leadScope: {} });
    expect(active.map((c) => c.id).sort()).toEqual([...g.active_controls].sort());
    expect(requestedEvidence(active)).toHaveLength(g.requested_evidence_count);
    expect(unknownControls(library, g.profile)).toEqual([]);
  });
});

/** Every combination of answers that satisfies a rule. */
function solutions(rule: Rule): Profile[] {
  if ("field" in rule) return rule.in.map((v) => ({ [rule.field]: v }));
  if ("any" in rule) return rule.any.flatMap(solutions);
  return rule.all.map(solutions).reduce<Profile[]>(
    (acc, next) => acc.flatMap((a) => next.filter((b) => Object.keys(b).every((k) => !a[k] || a[k] === b[k])).map((b) => ({ ...a, ...b }))), [{}]);
}

describe("completeness", () => {
  it("every control and evidence type can be reached by answering visible questions", () => {
    const reached = new Set<string>();
    const evidence = new Set<string>();
    for (const c of library.controls)
      for (const s of solutions(c.applies_when)) {
        // SNAP can be added to any audit type, or be the audit itself.
        const profile = s.jenis ? s : { jenis: "SNAP saja", ...s };
        if (activeControls(library, { profile, leadScope: {} }).some((x) => x.id === c.id)) {
          reached.add(c.id);
          c.evidence.forEach((e) => evidence.add(e));
          break;
        }
      }
    expect(library.controls.filter((c) => !reached.has(c.id)).map((c) => c.id)).toEqual([]);
    expect(evidence.size).toBe(120);
  });
});

describe("scope rules", () => {
  it("has three results and treats empty as unknown", () => {
    const r: Rule = { all: [{ field: "a", in: ["1"] }, { any: [{ field: "b", in: ["1"] }, { field: "c", in: ["1"] }] }] };
    expect(evaluate(r, { a: "1", c: "1" })).toBe("yes");
    expect(evaluate(r, { a: "1", b: "2" })).toBe("unknown");
    expect(evaluate(r, { a: "2" })).toBe("no");
    expect(evaluate(r, { a: "" })).toBe("unknown");
  });

  it("ignores answers to questions that are no longer shown", () => {
    const { answers } = visibleProfile(library, { ...golden("tahunan_snap").profile, jenis: "Audit umum", addS: "Tidak" });
    expect(answers).not.toHaveProperty("paket");
    expect(answers).not.toHaveProperty("peran");
  });

  it("uses the non-PJP text, with its own article validation", () => {
    const a = audit("snap");
    const c = control("S12");
    expect(a.profile.peran).toBe("Non-PJP Pengguna Layanan");
    expect(effectiveControl(library, a.profile, c)).toMatchObject({ ...c.override_for_non_pjp, title: c.title });
    expect(articleKey(library, a.profile, c)).toBe(`${library.meta.version}:S12:non-pjp`);
    expect(effectiveControl(library, { ...a.profile, peran: "Penyedia Layanan" }, c).label).toBe("Wajib");
  });
});
