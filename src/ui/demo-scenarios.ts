import {
  activeControls, addDays, jakartaDate, requestedEvidence, type Action, type Control, type EvidencePatch, type FindingPatch, type Role, type WorkPatch,
} from "@/audit-engine";
import { currentLibrary as library } from "@/library";
import { approveScope, demoProfile } from "./demo";

type Step = [Role, Action];
type Result = Omit<WorkPatch, "sample"> & { sample?: WorkPatch["sample"] };

const CLIENT = "PT Contoh Pay Indonesia";
const link = (code: string) => `https://contoh.example/${code}`;
const facts = (what: string, amount: string, result: string, exception: string) => `Saya memeriksa ${what}, ${amount}, hasilnya ${result}, pengecualian ${exception}.`;

/** Collects the steps of one fictional audit. Everything goes through normal actions, so no state is one the app could not reach. */
class Builder {
  readonly steps: Step[] = [];
  readonly controls: Control[];
  constructor(readonly id: string, private profile: Record<string, string>, private today: string, create = true) {
    if (create) this.steps.push(["Konsultan", { type: "createAudit", auditId: id, profile }]);
    this.controls = activeControls(library, { profile, leadScope: {} });
  }
  add(role: Role, ...actions: Action[]) {
    for (const a of actions) this.steps.push([role, a]);
    return this;
  }
  open(due = 14) {
    this.steps.push(...approveScope(this.id, this.today));
    return this.add("Konsultan", { type: "requestEvidence", auditId: this.id, due: addDays(this.today, due) });
  }
  /** Received; accepted unless the patch says otherwise. */
  evidence(codes: string[], patch: EvidencePatch = { status: "Valid" }) {
    for (const code of codes) this.add("Konsultan", { type: "setEvidence", auditId: this.id, code, patch: { link: link(code), ...patch } });
    return this;
  }
  received(codes: string[]) {
    return this.evidence(codes, {});
  }
  evidenceOf(ids: string[]) {
    return requestedEvidence(this.controls.filter((c) => ids.includes(c.id)));
  }
  work(id: string, patch: Result = {}) {
    const c = this.controls.find((x) => x.id === id)!;
    const min = c.sample_frequency ? library.sampling.table[c.sample_frequency].normal : 0;
    const sample = c.sample_frequency
      ? { population: 240, populationComplete: true, method: "Acak dari daftar lengkap", items: `CTH-001 sampai CTH-${String(min).padStart(3, "0")}`, tested: min, failed: 0, ...patch.sample }
      : undefined;
    const base: WorkPatch = {
      design: "Sesuai", operation: "Berjalan", verdict: "Memenuhi",
      facts: facts(`bukti untuk "${c.title}"`, min ? `${min} item` : `${c.evidence.length} dokumen`, "sesuai", "tidak ada"),
    };
    return this.add("Konsultan", { type: "setWork", auditId: this.id, controlId: id, patch: { ...base, ...patch, ...(sample && { sample }) } });
  }
  send(...ids: string[]) {
    for (const controlId of ids) this.add("Konsultan", { type: "send", auditId: this.id, controlId });
    return this;
  }
  /** The Lead has read the article and the demo validation is set. */
  validated(...ids: string[]) {
    for (const controlId of ids) this.add("Lead", { type: "readArticle", auditId: this.id, controlId }, { type: "validateArticle", auditId: this.id, controlId, demo: true });
    return this;
  }
  approved(...ids: string[]) {
    this.send(...ids).validated(...ids);
    for (const controlId of ids) this.add("Lead", { type: "approve", auditId: this.id, controlId });
    return this;
  }
  /** Every control passes, except the ones named, and all are approved. */
  everything(failed: Record<string, Result> = {}) {
    const ids = this.controls.map((c) => c.id);
    this.evidence(this.evidenceOf(ids));
    for (const id of ids) this.work(id, failed[id]);
    return this.approved(...ids);
  }
  finding(controlId: string, patch: FindingPatch) {
    return this.add("Konsultan", { type: "setFinding", auditId: this.id, controlId, patch });
  }
  sendFinding(controlId: string, patch: FindingPatch = WRITTEN) {
    return this.finding(controlId, patch).add("Konsultan", { type: "sendFinding", auditId: this.id, controlId });
  }
  releaseFinding(controlId: string, patch: FindingPatch = WRITTEN) {
    return this.sendFinding(controlId, patch).add("Lead", { type: "releaseFinding", auditId: this.id, controlId });
  }
}

const WRITTEN: FindingPatch = {
  cause: "Belum ada orang yang ditunjuk untuk memeriksa hasilnya setiap bulan.", impact: "Kesalahan bisa terlambat diketahui.",
  recommendation: "Tunjuk penanggung jawab dan catat hasil pemeriksaan bulanan.", likelihood: 2, impactScore: 3, scoreReason: "Pernah terjadi satu kali pada periode audit, dampaknya terbatas (contoh fiktif).",
};
const FAILED: Result = { operation: "Ada pengecualian", verdict: "Tidak memenuhi", facts: facts("catatan pelaksanaan", "4 catatan", "3 sesuai", "catatan CTH-04 tidak lengkap") };
const PARTLY: Result = { ...FAILED, verdict: "Memenuhi sebagian" };

/** Sixteen fictional audits for the use case tests in docs/use-case-test.xlsx. */
export function scenarioSteps(newId: () => string, now = new Date()): Step[] {
  const today = jakartaDate(now);
  const start = (code: string, name: string, golden: string, profile: Record<string, string> = {}) =>
    new Builder(newId(), { ...demoProfile(golden, today), nama: `${code} ${name} (${CLIENT})`, ...profile }, today);
  const all: Builder[] = [];

  // U01: a SNAP audit where every control is in a different state.
  const u1 = start("U01", "Semua Status", "snap").open();
  u1.evidence(["BKT-060", "BKT-061", "BKT-062", "BKT-063", "BKT-064", "BKT-067", "BKT-069", "BKT-071", "BKT-072", "BKT-073", "BKT-074", "BKT-050", "BKT-009"])
    .evidence(["BKT-041"], { status: "Tidak ada (dikonfirmasi klien)" })
    .evidence(["BKT-070"], { status: "Perlu klarifikasi", note: "Halaman tanda tangan tidak terbaca. Kirim pindaian baru." })
    .received(["BKT-042"])
    .work("S01", { operation: "Ada pengecualian", verdict: "Tidak memenuhi", facts: facts("daftar Open API Pembayaran", "4 API", "3 API memakai SNAP", "API-02 masih memakai format lama") }).send("S01")
    .work("S03").send("S03")
    .add("Lead", { type: "return", auditId: u1.id, controlId: "S03", note: "Tulis nama API yang diuji di Developer Site." })
    .work("S04").approved("S04")
    .work("S05", { operation: "Tidak diuji", verdict: "Bukti belum cukup", reason: "Catatan pelaksanaan CR-07 belum diterima.", facts: facts("SOP Open API", "8 aspek", "semua aspek tertulis", "pelaksanaan belum bisa ditelusuri") })
    .send("S05").add("Lead", { type: "readArticle", auditId: u1.id, controlId: "S05" })
    .add("Konsultan", { type: "handOver", auditId: u1.id, controlId: "S06", note: "Cocokkan tanggal surat rekomendasi dengan tanggal mitra terhubung." })
    .work("S12").send("S12").validated("S12")
    .work("S13", { operation: "Tidak berjalan", facts: facts("catatan pencabutan persetujuan", "3 permintaan", "2 diproses terlambat", "PC-02 dan PC-03") })
    .work("S14", { operation: "", verdict: "", facts: "" })
    .add("Konsultan", { type: "setWork", auditId: u1.id, controlId: "S19", patch: { verdict: "Tidak berlaku", reason: "Alasan fiktif untuk menguji alur Tidak berlaku." } }).send("S19")
    .work("T01").approved("T01")
    .add("Konsultan", { type: "ask", auditId: u1.id, controlId: "T02", text: "Apakah konfigurasi di lingkungan uji boleh dipakai sebagai bukti?" })
    .add("Konsultan", { type: "ask", auditId: u1.id, controlId: "T03", text: "Berapa permintaan yang perlu dicoba?" })
    .add("Lead", { type: "answer", auditId: u1.id, controlId: "T03", text: "Coba satu yang benar dan satu yang salah, lalu catat hasilnya." })
    .add("Konsultan", { type: "setLater", auditId: u1.id, controlId: "T04", later: true })
    .work("T05", { operation: "Ada pengecualian", verdict: "Memenuhi sebagian", facts: facts("catatan pengiriman kunci", "3 mitra", "2 sesuai", "Mitra C menerima kunci lewat email") }).approved("T05")
    .add("Konsultan", { type: "handOver", auditId: u1.id, controlId: "T07", note: "Isi hasil uji dari berkas fraud." })
    .add("Junior", { type: "setWork", auditId: u1.id, controlId: "T07", patch: { design: "Sesuai", operation: "Berjalan", verdict: "Memenuhi", facts: facts("aturan deteksi fraud", "5 aturan", "semua aktif", "tidak ada") } })
    .work("T09");
  all.push(u1);

  // U02: a large audit halfway through. Session 1 done, 2 with the Lead, 3 in progress, 4 not started.
  const u2 = start("U02", "BI Tahunan Berjalan", "tahunan").open();
  const ids = (session: number) => u2.controls.filter((c) => c.session === session).map((c) => c.id);
  const special = ["A02", "B08", "D12", "I04", "E07", "F03"];
  const done = [...ids(1), ...ids(2)];
  u2.evidence(u2.evidenceOf([...done, "D03", "D04", "D05", "D08", "D09", "D10", "G01", "H01"]))
    .add("Lead", { type: "setHighRisk", auditId: u2.id, controlId: "G01", on: true, reason: "Volume transaksi naik tajam pada periode audit." });
  for (const id of done.filter((x) => !special.includes(x))) u2.work(id);
  u2.work("A02", { operation: "Tidak berjalan", verdict: "Tidak memenuhi", facts: facts("akta dan tanda terima laporan", "2 perubahan pengurus", "1 dilaporkan", "perubahan kedua tidak punya tanda terima") })
    .work("B08", { operation: "Ada pengecualian", verdict: "Memenuhi sebagian", facts: facts("daftar temuan lama", "10 temuan", "8 sudah ditutup dengan bukti", "TM-04 dan TM-09") })
    .work("D12", { operation: "Tidak diuji", verdict: "Bukti belum cukup", reason: "Daftar hadir pihak ketiga belum diterima.", facts: facts("program budaya keamanan", "1 program", "tertulis lengkap", "kehadiran belum bisa dicek") })
    .add("Konsultan", { type: "setWork", auditId: u2.id, controlId: "I04", patch: { verdict: "Tidak berlaku", reason: "Alasan fiktif untuk menguji alur Tidak berlaku." } })
    .work("E07", { operation: "Ada pengecualian", verdict: "Tidak memenuhi", sample: { failed: 2 }, facts: facts("log backup harian", "15 hari", "13 berhasil", "CTH-004 dan CTH-011 gagal tanpa tindak lanjut") })
    .work("F03", { facts: facts("tiket perubahan", "5 tiket", "disetujui sebelum produksi", "tidak ada") });
  u2.approved(...ids(1)).send(...ids(2))
    .add("Lead", { type: "return", auditId: u2.id, controlId: "F03", note: "Tulis nomor kelima tiket yang diuji." })
    .work("D03", { sample: { tested: 3 }, facts: facts("daftar akses", "3 pengguna", "sesuai peran", "tidak ada") })
    .work("D04", { sample: { failed: 1 }, facts: facts("daftar karyawan keluar", "2 orang", "1 aksesnya dicabut tepat waktu", "akses CTH-002 masih aktif") })
    .work("D05").send("D05")
    .work("D08").send("D08")
    .work("D09", { sample: { population: 1, tested: 1, items: "CTH-001" }, facts: facts("laporan pemindaian", "1 laporan", "semua celah penting sudah ditutup", "tidak ada") })
    .add("Konsultan", { type: "handOver", auditId: u2.id, controlId: "D10", note: "Ambil 15 hari secara acak dari log pemantauan." })
    .work("G01", { facts: facts("transaksi", "25 transaksi", "utuh dan tercatat", "tidak ada") });
  all.push(u2);

  // U03: everything approved.
  const u3 = start("U03", "Semua Disetujui", "umum").open();
  const u3ids = u3.controls.map((c) => c.id);
  u3.evidence(u3.evidenceOf(u3ids));
  for (const id of u3ids) u3.work(id);
  all.push(u3.approved(...u3ids));

  // U04 to U07: the profile and the scope approval.
  all.push(start("U04", "Menunggu Persetujuan Lead", "kliring"));
  const half = Object.fromEntries(Object.entries(demoProfile("emas", today)).filter(([k]) => ["kontrak", "jenis", "addS"].includes(k)));
  all.push(new Builder(newId(), { ...half, nama: `U05 Profil Belum Lengkap (${CLIENT})` }, today));
  const u6 = demoProfile("perubahan", today);
  all.push(start("U06", "Profil Bermasalah", "perubahan", { tahap: "Pra-operasional", awal: "2026-12-31", akhir: "2026-01-01", qa: u6.lead }));
  all.push(start("U07", "Capio Membangun Kontrol", "bpr_digital", { bangun: "Ya" }));

  // U08: before launch, so only the design is tested.
  const u8 = start("U08", "Uji Desain Saja", "perubahan", { tahap: "Pra-operasional", tingkat: "Uji desain saja" }).open();
  const [first, second, third] = u8.controls.map((c) => c.id);
  u8.evidence(u8.evidenceOf([first, second, third]))
    .work(first, { operation: "Tidak diuji" }).send(first)
    .work(second);
  all.push(u8);

  // U09: one client with two SNAP roles. Evidence is shared.
  const u9 = start("U09", "Dua Peran, Penyedia", "snap", { peran: "Penyedia Layanan" });
  const copyId = newId();
  const u9b = new Builder(copyId, { ...demoProfile("snap", today), peran: "PJP Pengguna Layanan" }, today, false);
  u9.open().add("Konsultan", { type: "copyForRole", auditId: u9.id, newId: copyId })
    .add("Konsultan", { type: "setProfile", auditId: copyId, key: "nama", value: `U09 Dua Peran, Pengguna (${CLIENT})` }, { type: "setProfile", auditId: copyId, key: "peran", value: "PJP Pengguna Layanan" });
  u9b.open();
  u9.steps.push(...u9b.steps);
  all.push(u9.evidence(["BKT-060", "BKT-063"]).received(["BKT-071"]));

  // U10: the Lead changed the scope by hand.
  const u10 = start("U10", "Lingkup Diubah Lead", "bpr_kecil").open();
  const extra = library.controls.find((c) => c.group === u10.controls[0].group && !u10.controls.includes(c)) ?? library.controls.find((c) => !u10.controls.includes(c))!;
  u10.add("Lead", { type: "setLeadScope", auditId: u10.id, controlId: u10.controls[0].id, decision: "out", reason: "Sudah diperiksa di audit lain (contoh fiktif)." },
    { type: "setLeadScope", auditId: u10.id, controlId: extra.id, decision: "in", reason: "Diminta klien (contoh fiktif)." });
  // The client has sent one link, says one document does not exist, and must repair one.
  const [sent, none, broken] = requestedEvidence(u10.controls.slice(1));
  u10.add("Klien", { type: "clientEvidence", auditId: u10.id, code: sent, link: link(sent) },
    { type: "clientEvidence", auditId: u10.id, code: none, link: link("surat-pernyataan"), absent: "Dokumen ini belum pernah kami buat (contoh fiktif)." })
    .evidence([broken], { status: "Perlu klarifikasi", note: "Halaman 2 terpotong. Kirim file yang lengkap." })
    .add("Lead", { type: "approveText", auditId: u10.id, codes: [sent, none, broken], demo: true });
  all.push(u10);

  // U11: all documents accepted, nothing tested yet.
  const u11 = start("U11", "Semua Bukti Diterima", "bank_audit").open();
  all.push(u11.evidence(requestedEvidence(u11.controls)));

  // U12: the largest scope, before any work.
  all.push(start("U12", "Lingkup Terbesar", "tahunan_snap").open());

  // U13: one finding in every stage.
  const u13 = start("U13", "Semua Tahap Temuan", "umum").open();
  const [a, b, c, d, e, f, g] = u13.controls.map((x) => x.id);
  u13.everything({ [a]: FAILED, [b]: FAILED, [c]: PARTLY, [d]: FAILED, [e]: PARTLY, [f]: FAILED, [g]: PARTLY })
    .sendFinding(b).add("Lead", { type: "returnFinding", auditId: u13.id, controlId: b, note: "Tulis siapa yang seharusnya memeriksa." })
    .sendFinding(c)
    .releaseFinding(d, { ...WRITTEN, likelihood: 3, impactScore: 4 })
    .releaseFinding(e, { ...WRITTEN, likelihood: 1, impactScore: 2 }).finding(e, { clientResponse: "Kami setuju dan sedang menyusun jadwal pemeriksaan.", pic: "Tono Contoh", target: addDays(today, 45), status: "In Progress" })
    .releaseFinding(f, { ...WRITTEN, likelihood: 2, impactScore: 4 }).finding(f, { clientResponse: "Kami setuju. Catatan sudah dilengkapi.", pic: "Tono Contoh", target: addDays(today, 7), status: "In Progress", repairEvidence: link("perbaikan-1") })
    .releaseFinding(g).finding(g, { clientResponse: "Kami setuju. Sudah diperbaiki.", pic: "Tono Contoh", target: today, status: "In Progress", repairEvidence: link("perbaikan-2") })
    .add("Lead", { type: "closeFinding", auditId: u13.id, controlId: g });
  all.push(u13);

  // U14: ready for QA. One finding leaves the conclusion to the Lead, and four checks are done.
  const answered: FindingPatch = { clientResponse: "Kami setuju dan akan memperbaikinya.", pic: "Tono Contoh", target: addDays(today, 30) };
  const u14 = start("U14", "Siap untuk QA", "umum").open();
  const partly = u14.controls.find((x) => x.label !== "Wajib")!.id;
  u14.everything({ [partly]: FAILED }).releaseFinding(partly).finding(partly, answered);
  for (const { no } of library.qa_checks.slice(0, 4)) u14.add("QA", { type: "setQa", auditId: u14.id, no, result: "Lulus", reason: "" });
  all.push(u14);

  // U15: a BI PJP audit whose report is out.
  const u15 = start("U15", "Laporan Sudah Terbit", "perubahan").open();
  const minor = u15.controls.find((x) => x.label !== "Wajib")!.id;
  u15.everything({ [minor]: PARTLY }).releaseFinding(minor).finding(minor, answered);
  for (const { no } of library.qa_checks) u15.add("QA", { type: "setQa", auditId: u15.id, no, result: "Lulus", reason: "" });
  u15.add("Lead", { type: "sign", auditId: u15.id, as: "lead" }).add("QA", { type: "sign", auditId: u15.id, as: "qa" }).add("Penandatangan", { type: "sign", auditId: u15.id, as: "signatory" })
    .add("Lead", { type: "issueReport", auditId: u15.id });
  all.push(u15);

  return all.flatMap((b) => b.steps);
}
