import { describe, expect, it } from "vitest";
import { activeControls, applyAction, controlViews, EMPTY_WORKSPACE, findingStep, positiveConclusion, profileProblems, readyForQa, type Workspace } from "@/audit-engine";
import { TEAM } from "@/ui/demo";
import { scenarioSteps } from "@/ui/demo-scenarios";
import { AT, library } from "./helpers";

let n = 0;
let ws: Workspace = EMPTY_WORKSPACE;
for (const [role, action] of scenarioSteps(() => `id${++n}`, new Date(AT))) {
  try { ws = applyAction(library, ws, action, { name: TEAM[role], role }, AT).workspace; } catch (e) { throw new Error(`${JSON.stringify(action)}: ${(e as Error).message}`); }
}
const find = (code: string) => Object.values(ws.audits).find((a) => a.profile.nama.startsWith(code))!;
const ctx = (code: string) => ({ library, evidence: ws.evidence[find(code).engagementId] ?? {}, validations: ws.validations });
const views = (code: string) => controlViews(ctx(code), find(code), activeControls(library, find(code)));
const status = (code: string, id: string) => views(code).find((v) => v.control.id === id)!.status;
const tally = (code: string) => views(code).reduce<Record<string, number>>((t, v) => ({ ...t, [v.group]: (t[v.group] ?? 0) + 1 }), {});

describe("test data", () => {
  it("has 16 audits, all fictional and all types of library profile it promises", () => {
    expect(Object.values(ws.audits).map((a) => a.profile.nama.slice(0, 3)).sort()).toEqual(["U01", "U02", "U03", "U04", "U05", "U06", "U07", "U08", "U09", "U09", "U10", "U11", "U12", "U13", "U14", "U15"]);
    expect(Object.values(ws.audits).every((a) => a.profile.nama.includes("PT Contoh Pay Indonesia"))).toBe(true);
    expect(new Set(Object.values(ws.audits).map((a) => a.profile.jenis)).size).toBe(library.profile_questions.find((q) => q.key === "jenis")!.options!.length);
  });
  it("covers every status, verdict and evidence status", () => {
    const all = Object.keys(tally("U01"));
    expect(all.sort()).toEqual(["Belum mulai", "Dikembalikan", "Lengkap", "Menunggu Lead", "Sedang dikerjakan"]);
    expect(new Set(views("U01").map((v) => v.work.verdict).filter(Boolean)).size).toBe(5);
    expect(new Set(Object.values(ctx("U01").evidence).map((e) => e.status)).size).toBe(5);
  });
  it("reports the counts used in the test sheet", () => {
    expect({ U01: tally("U01"), U02: tally("U02"), U03: tally("U03") }).toMatchInlineSnapshot(`
      {
        "U01": {
          "Belum mulai": 7,
          "Dikembalikan": 1,
          "Lengkap": 3,
          "Menunggu Lead": 4,
          "Sedang dikerjakan": 4,
        },
        "U02": {
          "Belum mulai": 26,
          "Dikembalikan": 1,
          "Lengkap": 22,
          "Menunggu Lead": 12,
          "Sedang dikerjakan": 4,
        },
        "U03": {
          "Lengkap": 12,
        },
      }
    `);
    expect(Object.fromEntries(["S01", "S03", "S05", "S12", "S13", "S14", "S19", "T07", "T08", "T09"].map((id) => [id, status("U01", id).message]))).toMatchInlineSnapshot(`
      {
        "S01": "Lead: baca pasal",
        "S03": "Dikembalikan: Tulis nama API yang diuji di Developer Site.",
        "S05": "Lead: validasi pasal",
        "S12": "Lead: setujui atau kembalikan",
        "S13": "Putusan bertentangan dengan hasil uji",
        "S14": "Pilih hasil pelaksanaan",
        "S19": "Lead: baca pasal",
        "T07": "Siap dikirim ke Lead",
        "T08": "Pilih hasil desain",
        "T09": "Siap dikirim ke Lead",
      }
    `);
    expect(Object.fromEntries(["D03", "D04", "D05", "D09", "D10", "E07", "F03", "G01"].map((id) => [id, status("U02", id).message]))).toMatchInlineSnapshot(`
      {
        "D03": "Sampel belum cukup: minimal 5 item diuji",
        "D04": "Ada sampel gagal, jadi pelaksanaan bukan Berjalan",
        "D05": "Lead: baca pasal",
        "D09": "Siap dikirim ke Lead",
        "D10": "Pilih hasil desain",
        "E07": "Lead: baca pasal",
        "F03": "Dikembalikan: Tulis nomor kelima tiket yang diuji.",
        "G01": "Sampel belum cukup: minimal 40 item diuji",
      }
    `);
    expect(views("U08").slice(0, 3).map((v) => `${v.control.id} ${v.status.message}`)).toMatchInlineSnapshot(`
      [
        "X01 Lead: baca pasal",
        "X02 Uji desain saja: pilih Tidak diuji pada pelaksanaan",
        "X03 Pilih hasil desain",
      ]
    `);
    expect(Object.fromEntries(["U04", "U05", "U06", "U07"].map((c) => [c, [views(c).length, ...profileProblems(library, find(c)).filter((p) => p.field !== "terima" && !p.field.startsWith("tgl")).map((p) => p.message)]]))).toMatchInlineSnapshot(`
      {
        "U04": [
          38,
          "Isi: Lingkup dan kriteria disetujui?",
        ],
        "U05": [
          28,
          "Isi: Nomor dan tanggal surat izin",
          "Isi: Sistem yang diaudit",
          "Isi: Di luar lingkup",
          "Isi: Memakai server atau cloud pihak ketiga?",
          "Isi: Tahap operasi",
          "Isi: Tingkat pengujian",
          "Isi: Awal periode audit",
          "Isi: Akhir periode audit",
          "Isi: Batas penerimaan bukti",
          "Isi: Lead Auditor",
          "Isi: Auditor 1",
          "Isi: QA independen",
          "Isi: Penandatangan laporan",
          "Isi: Capio memberi jasa lain dalam 24 bulan?",
          "Isi: Rincian jasa dan pengamanannya",
          "Isi: Capio membangun kontrol yang akan diaudit?",
          "Isi: Lingkup dan kriteria disetujui?",
        ],
        "U06": [
          35,
          "Isi: Lingkup dan kriteria disetujui?",
          "Tahap Pra-operasional memakai Uji desain saja.",
          "Akhir periode tidak boleh sebelum awal periode.",
          "QA tidak boleh sama dengan Lead atau auditor di audit ini.",
        ],
        "U07": [
          41,
          "Isi: Lingkup dan kriteria disetujui?",
          "Capio membangun kontrol yang akan diaudit. Lingkup harus diubah.",
        ],
      }
    `);
    expect(Object.fromEntries(["U08", "U09", "U10", "U11", "U12"].map((c) => [c, views(c).length]))).toMatchInlineSnapshot(`
      {
        "U08": 35,
        "U09": 28,
        "U10": 34,
        "U11": 37,
        "U12": 93,
      }
    `);
    expect(find("U10").leadScope).toMatchInlineSnapshot(`
      {
        "R01": {
          "decision": "out",
          "reason": "Sudah diperiksa di audit lain (contoh fiktif).",
        },
        "R04": {
          "decision": "in",
          "reason": "Diminta klien (contoh fiktif).",
        },
      }
    `);
  });
  it("only the finished audit is ready for QA", () => {
    expect(readyForQa(ctx("U03"), find("U03")).answer).toBe("Ya");
    expect(positiveConclusion(ctx("U03"), find("U03")).answer).toBe("Ya");
    for (const c of ["U01", "U02", "U04", "U08"]) expect(readyForQa(ctx(c), find(c)).answer).toBe("Tidak");
  });
  it("has findings in every stage, an audit ready for QA, and an issued report", () => {
    const f = Object.values(find("U13").findings);
    expect(f.map(findingStep)).toEqual(["Draf", "Dikembalikan", "Menunggu Lead", "Dirilis", "Dirilis", "Dirilis", "Dirilis"]);
    expect(f.slice(3).map((x) => x.status)).toEqual(["Open", "In Progress", "In Progress", "Closed terverifikasi"]);
    expect(readyForQa(ctx("U14"), find("U14")).answer).toBe("Ya");
    expect(positiveConclusion(ctx("U14"), find("U14")).answer).toBe("Putusan Lead");
    expect(Object.keys(find("U14").qa)).toHaveLength(4);
    expect(find("U15").release.issued?.conclusion).toBe("Tidak");
  });
  it("marks seeded article validations as demo", () => {
    expect(Object.values(ws.validations).every((v) => v.demo)).toBe(true);
  });
});
