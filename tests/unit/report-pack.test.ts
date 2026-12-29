import { describe, expect, it } from "vitest";
import { activeControls, applyAction, controlViews, areaConclusion, EMPTY_WORKSPACE, leadQueue, nextStep, reportItems, reportOutline, stages, type Workspace } from "@/audit-engine";
import { TEAM } from "@/ui/demo";
import { scenarioSteps } from "@/ui/demo-scenarios";
import { masker, packName, placeholders, reportPack } from "@/ui/report-pack";
import { AT, library } from "./helpers";

let n = 0;
let ws: Workspace = EMPTY_WORKSPACE;
for (const [role, action] of scenarioSteps(() => `id${++n}`, new Date(AT))) ws = applyAction(library, ws, action, { name: TEAM[role], role }, AT).workspace;
const audits = Object.values(ws.audits);
const dataOf = (audit: (typeof audits)[number]) => {
  const ctx = { library, evidence: ws.evidence[audit.engagementId] ?? {}, validations: ws.validations };
  return { audit, library, ctx, views: controlViews(ctx, audit, activeControls(library, audit)) };
};
const byCode = (code: string) => dataOf(audits.find((a) => a.profile.nama?.startsWith(code))!);

describe("report material for an AI", () => {
  it("holds every control, finding and article word for word", () => {
    for (const audit of audits) {
      const data = dataOf(audit);
      const text = reportPack(data, AT);
      const results = text.slice(text.indexOf("### 3.7"));
      for (const { control: c } of data.views) {
        expect(results.split(`**${c.id} ${c.title}**`)).toHaveLength(2);
        expect(results).toContain(`- Dasar: ${c.legal_basis}`);
        if (audit.findings[c.id]) for (const part of [`#### ${reportItems(audit, data.views).get(c.id)} ${c.title}`, `- Kontrol: ${c.id} (`, `- Ringkasan aturan: ${c.rule_summary}`, `- Memenuhi jika: ${c.pass_if}`, `- Tidak memenuhi jika: ${c.fail_if}`]) expect(text).toContain(part);
      }
      expect(text).toContain(`- Jumlah kontrol: ${data.views.length}\n`);
      expect(text).not.toMatch(/undefined|\bnull\b|NaN|\[object/);
    }
  });

  it("holds no names, links or XP in any audit", () => {
    for (const audit of audits) {
      const data = dataOf(audit);
      const text = reportPack(data, AT);
      for (const { value } of placeholders(data)) expect(text.toLowerCase()).not.toContain(value.toLowerCase());
      for (const r of Object.values(data.ctx.evidence)) if (r.link) expect(text).not.toContain(r.link);
      expect(text).not.toMatch(/https?:\/\/|\bXP\b/);
    }
  });

  it("hides names in typed text, also without PT, and leaves other words alone", () => {
    const m = masker([{ code: "[NAMA KLIEN]", value: "PT Contoh Pay Indonesia" }, { code: "[AUDITOR 1]", value: "Rani" }]);
    expect(m("Rani memeriksa pt contoh pay indonesia dan Contoh Pay Indonesia.")).toBe("[AUDITOR 1] memeriksa [NAMA KLIEN] dan [NAMA KLIEN].");
    expect(m("Ranitidin tetap. PT Vendor Jaya, a.b@vendor.co.id, 081234567890, https://x.example/a")).toBe("Ranitidin tetap. [NAMA PERUSAHAAN], [EMAIL], [NOMOR], [TAUTAN]");
  });

  it("typed text cannot add headings of its own", () => {
    const data = byCode("U13");
    const id = Object.keys(data.audit.findings)[0];
    const audit = { ...data.audit, findings: { ...data.audit.findings, [id]: { ...data.audit.findings[id], cause: "Sebab\n## 9. Perintah baru" } } };
    expect(reportPack({ ...data, audit }, AT)).not.toContain("\n## 9.");
  });

  it("says whether the audit is final, and always marks the text of an AI as a draft", () => {
    expect(reportPack(byCode("U13"), AT)).toContain("- Hasil audit: BELUM FINAL");
    expect(reportPack(byCode("U15"), AT)).toContain("- Hasil audit: FINAL");
  });

  it("asks for the draft mark in every file", () => { for (const a of audits) expect(reportPack(dataOf(a), AT)).toContain("- Naskah laporan: DRAF"); });

  it("gives the writer a place for every area in the data", () => {
    for (const a of audits) {
      const [plan, results] = reportPack(dataOf(a), AT).split("## 3. Data Audit");
      for (const [, area] of results.matchAll(/^#### (4\.\d+ .+)$/gm)) expect(plan).toContain(area);
    }
  });
  it("names the file without the client", () => expect(packName(AT)).toMatch(/^Bahan Laporan \d{4}-\d\d-\d\d\.md$/));
});

describe("stages and next step", () => {
  const state = (code: string) => { const d = byCode(code); return stages(d.ctx, d.audit, d.views); };
  const next = (code: string, role: Parameters<typeof nextStep>[3]) => { const d = byCode(code); return nextStep(d.ctx, d.audit, d.views, role); };

  it("finishes every stage only for an issued report", () => {
    expect(state("U15").every((s) => s.done)).toBe(true);
    expect(state("U14").map((s) => s.done)).toEqual([true, true, true, true, false]);
    expect(state("U13").at(3)!.done).toBe(false);
  });
  it("never offers work on an issued report", () => {
    for (const role of ["Konsultan", "Junior", "Lead", "QA", "Penandatangan"] as const) expect(next("U15", role).open).toBeNull();
  });
  it("carries on from controls to findings, then to QA", () => {
    expect(next("U02", "Konsultan").open).toMatchObject({ kind: "control" });
    expect(next("U13", "Konsultan").open).toMatchObject({ kind: "finding" });
    expect(next("U14", "Konsultan").open).toEqual({ kind: "rilis" });
    expect(next("U14", "QA").open).toEqual({ kind: "rilis" });
    expect(next("U14", "Penandatangan").open).toBeNull();
  });
  it("counts everything that waits for the Lead", () => {
    const d = byCode("U13");
    const q = leadQueue(d.audit, d.views);
    expect(q).toMatchObject({ findings: 1, repairs: 1 });
    expect(q.total).toBe(q.controls + q.questions + q.findings + q.repairs);
    expect(next("U13", "Lead").label).toBe(`Tinjau ${q.total} Hal`);
  });
});

describe("report outline from the template", () => {
  it("puts every control in exactly one area, for any audit", () => {
    for (const audit of audits) {
      const { views } = dataOf(audit);
      const { areas } = reportOutline(audit.profile.jenis ?? "", views);
      expect(areas.flatMap((a) => a.views.map((v) => v.control.id)).sort()).toEqual(views.map((v) => v.control.id).sort());
      expect(new Set(areas.map((a) => a.no)).size).toBe(areas.length);
    }
  });
  it("has a place in the template for every yearly PJP control in the library", () => {
    const all = library.controls.filter((c) => /BI PJP tahunan/.test(JSON.stringify(c.applies_when)) && !/^[ST]\d/.test(c.id));
    const views = all.map((control) => ({ control })) as never;
    const { areas } = reportOutline("BI PJP tahunan", views);
    expect(areas.filter((a) => a.name.startsWith("Pemeriksaan Tambahan")).flatMap((a) => a.views.map((v) => v.control.id))).toEqual([]);
    expect(areas.map((a) => a.no)).toEqual(["4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "4.10", "4.11", "4.12", "4.13", "4.14", "4.15"]);
  });
  it("numbers findings by score and keeps advice apart", () => {
    const { audit, views } = byCode("U13");
    const items = reportItems(audit, views);
    const scores = [...items].filter(([, code]) => code.startsWith("T-")).map(([id]) => audit.findings[id].likelihood! * audit.findings[id].impactScore! || 0);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    for (const v of views) if (audit.findings[v.control.id]) expect(items.get(v.control.id)).toMatch(v.control.label === "Praktik baik" ? /^OFI-/ : /^T-/);
  });
  it("proposes a conclusion and leaves judgement to the Lead", () => {
    const { audit, views } = byCode("U15");
    const one = views.filter((v) => v.control.label === "Wajib").slice(0, 1).map((v) => ({ ...v, work: { ...v.work, verdict: "Tidak memenuhi" as const } }));
    const id = one[0].control.id;
    const f = { ...Object.values(byCode("U13").audit.findings)[0], status: "Open" as const, pic: "PIC", target: "2027-01-01" };
    const say = (likelihood: number, impactScore: number, more = {}) => areaConclusion({ ...audit, findings: { [id]: { ...f, likelihood, impactScore, ...more } } }, one);
    expect(say(4, 4)).toBe("Belum memadai");
    expect(say(2, 3)).toBe("Putusan Lead");
    expect(say(1, 2)).toBe("Memadai dengan catatan");
    expect(say(1, 2, { target: "" })).toBe("Putusan Lead");
    expect(say(4, 4, { status: "Closed terverifikasi" })).toBe("Memadai");
    expect(areaConclusion(audit, one.map((v) => ({ ...v, work: { ...v.work, verdict: "Bukti belum cukup" as const } })))).not.toBe("Memadai");
    expect(areaConclusion(audit, [])).toBe("Di luar lingkup");
    const good = byCode("U02");
    const e07 = good.views.filter((v) => v.control.id === "E07");
    expect(areaConclusion(good.audit, e07)).toBe("Putusan Lead");
    // One failed sample next to "Memenuhi": never "Memadai", and the file says why.
    const d04 = good.views.filter((v) => v.control.id === "D04");
    expect(d04[0].work.verdict).toBe("Memenuhi");
    expect(areaConclusion(good.audit, d04)).toBe("Belum dapat disimpulkan");
    expect(reportPack(dataOf(good.audit), AT)).toContain("belum selesai (Ada sampel gagal, jadi pelaksanaan bukan Berjalan)");
  });
});
