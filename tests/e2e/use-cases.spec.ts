import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, fillControl, setRole, stageLink, test, openMenu, openSteps, pickAnswer, openTestData, showAll } from "./helpers";

/** The numbers match docs/use-case-test.xlsx. Every case starts from freshly loaded test data. */
test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await openTestData(page);
  await page.getByRole("button", { name: "Muat Data Uji" }).click();
  await expect(page.locator(".item")).toHaveCount(16);
});

const audit = async (page: Page, name: string) => {
  await page.locator(".item", { hasText: name }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(name);
  await showAll(page);
};
const row = (page: Page, id: string) => page.locator(".item").filter({ has: page.getByText(id, { exact: true }) });
const open = async (page: Page, id: string) => {
  await row(page, id).click();
  await expect(page.locator(".panel-head p span").first()).toHaveText(id);
};
const close = (page: Page) => page.getByRole("button", { name: "Tutup", exact: true }).click();
const pick = (page: Page, group: string, name: string) => page.getByRole("group", { name: group, exact: true }).getByRole("button", { name, exact: true }).click();
const send = (page: Page) => page.getByRole("button", { name: "Kirim ke Lead" });
const facts = (page: Page) => page.getByRole("textbox", { name: "Fakta" });
const queue = async (page: Page) => {
  await setRole(page, "Lead");
  await page.getByRole("link", { name: /Antrean Lead/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antrean Lead");
};
const documents = (page: Page) => stageLink(page, "Dokumen").click();
/** Opens one document in the side panel. */
const openDoc = async (page: Page, code: string) => {
  await row(page, code).click();
  await expect(page.locator(".panel-head p span").first()).toHaveText(code);
  return page.locator(".side");
};

test("UC-01 load the test data", async ({ page }) => {
  for (const n of ["U01", "U06", "U12"]) await expect(page.locator(".item", { hasText: n })).toHaveCount(1);
  await expect(page.locator(".item", { hasText: "U09" })).toHaveCount(2);
});

test("UC-02 delete all data only after confirming", async ({ page }) => {
  await page.getByRole("button", { name: "Hapus Semua Data" }).click();
  await page.getByRole("button", { name: "Batal" }).click();
  await expect(page.locator(".item")).toHaveCount(16);
  await page.getByRole("button", { name: "Hapus Semua Data" }).click();
  await page.getByRole("button", { name: "Hapus 16 Audit" }).click();
  await expect(page.getByRole("heading", { name: "Mulai dari Audit Contoh" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Mulai dari Audit Contoh" })).toBeVisible();
});

test("UC-03 progress is the same in the table and on the board", async ({ page }) => {
  await audit(page, "U02");
  await expect(page.locator(".overview")).toContainText("22 dari 65 disetujui, 12 menunggu Lead");
  await expect(page.locator(".item")).toHaveCount(65);
  await page.getByRole("button", { name: "Papan" }).click();
  await expect(page.locator(".col .item")).toHaveCount(65);
  await expect(page.locator(".overview")).toContainText("22 dari 65 disetujui, 12 menunggu Lead");
  await page.reload();
  await expect(page.locator(".col")).toHaveCount(3);
});

test("UC-04 search and filter", async ({ page }) => {
  await audit(page, "U02");
  await openMenu(page, "Filter");
  await page.getByRole("combobox", { name: "Status" }).selectOption("Dikembalikan");
  await expect(page.locator(".item")).toHaveCount(1);
  await expect(row(page, "F03")).toBeVisible();
  await page.getByRole("combobox", { name: "Status" }).selectOption("");
  await page.getByRole("searchbox", { name: "Cari" }).fill("backup");
  await expect(row(page, "E07")).toBeVisible();
  await page.getByRole("searchbox", { name: "Cari" }).fill("tidak ada kontrol ini");
  await expect(page.getByText("Tidak ada kontrol yang cocok.")).toBeVisible();
});

test("UC-05 the list starts with the work to do", async ({ page }) => {
  await page.locator(".item", { hasText: "U02" }).click();
  await expect(page.locator(".group > h2 button[aria-expanded=true]")).toHaveText(/Kerjakan 9$/);
  await expect(page.locator(".item")).toHaveCount(9);
  await expect(page.locator(".item").first()).toContainText("Dikembalikan");
  await page.getByRole("button", { name: /Menunggu 34$/ }).click();
  await expect(page.locator(".item")).toHaveCount(19);
  await page.getByRole("button", { name: "+ 24 lagi" }).click();
  await expect(page.locator(".item")).toHaveCount(43);
});

test("UC-06 hide verdicts in a client meeting", async ({ page }) => {
  await audit(page, "U01");
  await expect(row(page, "S01")).toContainText("Tidak memenuhi");
  await openMenu(page, "Filter");
  await page.getByRole("button", { name: "Sembunyikan Putusan" }).click();
  await expect(row(page, "S01")).not.toContainText("Tidak memenuhi");
  await open(page, "S01");
  await expect(page.getByLabel(/^Desain: /)).toBeVisible();
  await expect(page.getByLabel(/^Putusan: /)).toHaveCount(0);
});

test("UC-07 an answer in the profile changes the scope", async ({ page }) => {
  await audit(page, "U05");
  await stageLink(page, "Profil Audit").click();
  await openSteps(page);
  await expect(page.getByText("Audit ini punya 28 kontrol")).toBeVisible();
  await pick(page, "Memakai server atau cloud pihak ketiga?", "Ya");
  await expect(page.getByText("Audit ini punya 29 kontrol")).toBeVisible();
});

test("UC-08 the Lead approves the scope", async ({ page }) => {
  await audit(page, "U04");
  await expect(page.getByText("Pengujian terkunci.")).toBeVisible();
  await queue(page);
  await pick(page, "Penugasan diterima?", "Terima");
  const yes = page.getByRole("group", { name: "Lingkup dan kriteria disetujui?" }).getByRole("button", { name: "Ya" });
  await expect(yes).toBeDisabled();
  await page.getByLabel(/Sudah saya periksa/).click();
  await yes.click();
  await page.getByLabel("Tanggal persetujuan").fill("2026-12-28");
  await page.getByLabel(/Tanggal cek ulang regulasi/).fill("2026-12-28");
  await expect(page.getByRole("heading", { name: "Persetujuan Lead" })).toHaveCount(0);
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await expect(page.locator(".overview")).toBeVisible();
  await expect(page.getByText("Pengujian terkunci.")).toHaveCount(0);
});

test("UC-09 profile mistakes are named and can be fixed", async ({ page }) => {
  await audit(page, "U06");
  await stageLink(page, "Profil Audit").click();
  await openSteps(page);
  const problems = ["Tahap Pra-operasional memakai Uji desain saja.", "Akhir periode tidak boleh sebelum awal periode.", "QA tidak boleh sama dengan Lead atau auditor di audit ini."];
  for (const p of problems) await expect(page.getByText(p)).toBeVisible();
  await pick(page, "Tingkat pengujian", "Uji desain saja");
  await page.getByLabel("Akhir periode audit").fill("2027-06-30");
  await page.getByLabel("QA independen").fill("Dewi Contoh");
  for (const p of problems) await expect(page.getByText(p)).toHaveCount(0);
});

test("UC-10 Capio cannot audit a control it builds", async ({ page }) => {
  await audit(page, "U07");
  await stageLink(page, "Profil Audit").click();
  await openSteps(page);
  await expect(page.getByText("Capio membangun kontrol yang akan diaudit. Lingkup harus diubah.")).toBeVisible();
  await close(page);
  await row(page, "R01").click();
  await expect(page.getByLabel(/^Desain: /)).toBeDisabled();
});

test("UC-11 a profile change cancels the scope approval", async ({ page }) => {
  await audit(page, "U03");
  await expect(page.locator(".overview")).toContainText("12 dari 12 disetujui");
  await stageLink(page, "Profil Audit").click();
  await openSteps(page);
  await page.getByLabel("Sistem yang diaudit").fill("Payment gateway dan aplikasi seluler");
  await page.getByLabel("Sistem yang diaudit").blur();
  await close(page);
  await expect(page.getByText("Pengujian terkunci.")).toBeVisible();
});

test("UC-12 two SNAP roles share evidence", async ({ page }) => {
  await audit(page, "U09 Dua Peran, Penyedia");
  await documents(page);
  const d = await openDoc(page, "BKT-071");
  await d.getByRole("button", { name: /^Terima / }).click();
  await expect(row(page, "BKT-071")).toContainText("Diterima");
  await page.getByRole("link", { name: "Audit PJP Pengguna Layanan" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pengguna");
  await documents(page);
  await expect(row(page, "BKT-071")).toContainText("Diterima");
});

test("UC-13 an unsafe or broken link is refused", async ({ page }) => {
  await audit(page, "U12");
  await documents(page);
  await page.locator(".item").first().click();
  const d = page.locator(".side");
  await d.getByPlaceholder("Tempel tautan").fill("dokumen.pdf");
  await d.getByPlaceholder("Tempel tautan").blur();
  await expect(d.getByText("Tautan harus diawali http:// atau https://")).toBeVisible();
  await d.getByPlaceholder("Tempel tautan").fill("https://contoh.example/dokumen.pdf");
  await expect(d.locator(".badge")).toHaveText("Perlu dicek");
  await expect(d.getByText("Tersimpan")).toBeVisible();
});

test("UC-14 a repair request needs a note", async ({ page }) => {
  await audit(page, "U01");
  await documents(page);
  const d = await openDoc(page, "BKT-042");
  await d.getByRole("button", { name: "Minta Perbaikan" }).click();
  await d.getByRole("button", { name: "Simpan" }).click();
  await expect(d.getByText("Tulis apa yang perlu diperbaiki.")).toBeVisible();
  await d.getByLabel("Apa yang perlu diperbaiki?").fill("Lampirkan log bulan Juni.");
  await d.getByRole("button", { name: "Simpan" }).click();
  await expect(d.locator(".badge")).toHaveText("Perlu diperbaiki");
  await expect(d).toContainText("Lampirkan log bulan Juni.");
});

test("UC-15 the client confirms that a document does not exist", async ({ page }) => {
  await audit(page, "U12");
  await documents(page);
  await page.locator(".item").nth(1).click();
  const d = page.locator(".side");
  await expect(d.getByRole("button", { name: "Dokumen Tidak Ada" })).toHaveCount(0);
  await d.getByPlaceholder("Tempel tautan").fill("https://contoh.example/pernyataan");
  await d.getByRole("button", { name: "Dokumen Tidak Ada" }).click();
  await expect(d.locator(".badge")).toHaveText("Tidak ada (dikonfirmasi klien)");
});

test("UC-16 new evidence cancels an approval", async ({ page }) => {
  await audit(page, "U02");
  await expect(row(page, "A01")).toContainText("Disetujui");
  await documents(page);
  const d = await openDoc(page, "BKT-001");
  await d.getByRole("button", { name: /^Ubah tautan / }).click();
  await d.getByPlaceholder("Tempel tautan").fill("https://contoh.example/BKT-001-baru");
  await expect(d.locator(".badge")).toHaveText("Perlu dicek");
  await stageLink(page, "Kontrol").click();
  await expect(row(page, "A01")).toContainText("Belum selesai");
});

/** All documents are accepted in U11. */
const openU11 = async (page: Page, id: string) => {
  await audit(page, "U11");
  await open(page, id);
};

test("UC-17 a control that passes", async ({ page }) => {
  const id = "U05";
  await openU11(page, id);
  await expect(send(page)).toBeDisabled();
  await fillControl(page);
  await expect(page.getByText("Lengkap, siap dikirim.")).toBeVisible();
  await send(page).click();
  await expect(page.locator(".panel-head p span").first()).not.toHaveText(id);
  await close(page);
  await expect(row(page, id)).toContainText("Menunggu Lead");
});

test("UC-18 a control that fails gets a draft finding", async ({ page }) => {
  await openU11(page, "U09");
  await fillControl(page);
  await pickAnswer(page, "Pelaksanaan", "Tidak berjalan");
  await pickAnswer(page, "Putusan", "Tidak memenuhi");
  await expect(page.getByText("Draf temuan dibuat otomatis")).toBeVisible();
});

test("UC-19 a verdict that contradicts the test cannot be sent", async ({ page }) => {
  await audit(page, "U01");
  await open(page, "S13");
  await expect(page.locator(".panel-foot")).toContainText("putusan yang cocok dengan hasil uji");
  await expect(send(page)).toBeDisabled();
  await pickAnswer(page, "Putusan", "Tidak memenuhi");
  await expect(send(page)).toBeEnabled();
});

test("UC-20 'Bukti belum cukup' needs its limitation", async ({ page }) => {
  await openU11(page, "U10");
  await pickAnswer(page, "Desain", "Sesuai");
  await pickAnswer(page, "Pelaksanaan", "Tidak diuji");
  await facts(page).fill("Saya memeriksa SOP, 1 dokumen, hasilnya tertulis, pengecualian catatan pelaksanaan belum ada.");
  await pickAnswer(page, "Putusan", "Bukti belum cukup");
  await expect(page.locator(".panel-foot")).toContainText("Belum ada: batasan.");
  await page.getByLabel(/^Batasan/).fill("Catatan pelaksanaan belum diterima.");
  await expect(send(page)).toBeEnabled();
});

test("UC-21 'Tidak berlaku' needs a reason", async ({ page }) => {
  await openU11(page, "V07");
  await pickAnswer(page, "Putusan", "Tidak berlaku");
  await expect(page.locator(".panel-foot")).toContainText("Belum ada: alasan.");
  await page.getByLabel(/^Alasan: /).fill("Alasan fiktif untuk uji.");
  await expect(send(page)).toBeEnabled();
});

test("UC-22 a sample below the minimum", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "D03");
  await expect(page.getByText("minimal 5 item diuji")).toBeVisible();
  await expect(send(page)).toBeDisabled();
  await page.getByLabel("Dicek", { exact: true }).fill("5");
  await expect(page.getByText("Sampel cukup.")).toBeVisible();
  await expect(send(page)).toBeEnabled();
});

test("UC-23 a high-risk control needs a larger sample", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "G01");
  await expect(page.getByText("Minimal 40 item (Berkali-kali sehari, risiko tinggi).")).toBeVisible();
  await expect(send(page)).toBeDisabled();
  await page.getByLabel("Dicek", { exact: true }).fill("40");
  await expect(send(page)).toBeEnabled();
});

test("UC-24 a population smaller than the minimum", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "D09");
  await expect(page.getByText("Minimal 1 item (Bulanan, risiko normal).")).toBeVisible();
  await expect(send(page)).toBeEnabled();
});

test("UC-25 a failed item means the control is not 'Berjalan'", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "D04");
  await expect(page.locator(".panel-foot")).toContainText("sampel gagal harus 0 jika Berjalan");
  await pickAnswer(page, "Pelaksanaan", "Ada pengecualian");
  await pickAnswer(page, "Putusan", "Tidak memenuhi");
  await expect(send(page)).toBeEnabled();
});

test("UC-26 design-only audit", async ({ page }) => {
  await audit(page, "U08");
  await open(page, "X02");
  await expect(page.locator(".panel-foot")).toContainText("pelaksanaan harus Tidak diuji");
  await pickAnswer(page, "Pelaksanaan", "Tidak diuji");
  await expect(send(page)).toBeEnabled();
});

test("UC-27 answers survive a reload", async ({ page }) => {
  await audit(page, "U11");
  await open(page, "V08");
  await facts(page).fill("Teks uji simpan otomatis");
  await facts(page).blur();
  await expect(page.locator(".panel-head")).toContainText("Belum selesai");
  await page.reload();
  await open(page, "V08");
  await expect(facts(page)).toHaveValue("Teks uji simpan otomatis");
});

test("UC-28 a changed answer cancels the approval", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "A03");
  await expect(page.locator(".panel-foot")).toContainText("Disetujui Bima Contoh");
  await facts(page).fill("Fakta baru setelah disetujui.");
  await expect(page.locator(".panel-head")).toContainText("Belum selesai");
});

test("UC-29 mark for later", async ({ page }) => {
  await audit(page, "U01");
  await expect(row(page, "T04")).toContainText("Nanti");
  await open(page, "T04");
  await page.getByRole("button", { name: "Batal Tandai Nanti" }).click();
  await close(page);
  await expect(row(page, "T04")).not.toContainText("Nanti");
});

test("UC-30 a junior sees every control and starts with their own task", async ({ page }) => {
  await audit(page, "U01");
  await expect(page.locator(".item").first()).toBeVisible();
  const total = await page.locator(".item").count();
  await setRole(page, "Junior");
  await expect(page.locator(".item")).toHaveCount(total);
  await expect(page.locator(".next")).toContainText("Diserahkan kepada Anda");
  await expect(page.locator(".item").first()).toContainText("Tugas Anda");
  await openMenu(page, "Filter");
  await page.getByLabel("Status", { exact: true }).selectOption("junior");
  await expect(page.locator(".item")).toHaveCount(2);
  await open(page, "S06");
  await expect(page.getByText("Cocokkan tanggal surat rekomendasi")).toBeVisible();
});

test("UC-31 a junior finishes a control and sends it to the Lead", async ({ page }) => {
  await audit(page, "U01");
  await setRole(page, "Junior");
  await open(page, "S06");
  await pickAnswer(page, "Desain", "Sesuai");
  await pickAnswer(page, "Pelaksanaan", "Berjalan");
  await facts(page).fill("Saya memeriksa surat rekomendasi, 1 surat, hasilnya lebih dulu dari tanggal terhubung, pengecualian tidak ada.");
  await pickAnswer(page, "Putusan", "Memenuhi");
  await send(page).click();
  await close(page);
  await expect(row(page, "S06")).toContainText("Menunggu Lead");
});

test("UC-32 the Lead divides the work, and a task can be cancelled", async ({ page }) => {
  await audit(page, "U02");
  await setRole(page, "Lead");
  await open(page, "D10");
  await page.getByRole("button", { name: "Batalkan Tugas" }).click();
  await page.getByText("Bagi Tugas", { exact: true }).click();
  await page.getByLabel("Serahkan ke junior, dengan catatan").fill("Pakai log bulan Agustus.");
  await page.getByRole("button", { name: "Serahkan", exact: true }).click();
  await expect(page.getByText("Pakai log bulan Agustus.").first()).toBeVisible();
  await close(page);
  await expect(row(page, "D10")).toContainText("Dikerjakan junior");
});

test("UC-33 the Lead answers a question", async ({ page }) => {
  await audit(page, "U01");
  await queue(page);
  await page.locator(".item", { hasText: "lingkungan uji boleh dipakai" }).click();
  await page.getByLabel("Jawaban").fill("Boleh, jika konfigurasinya sama dengan produksi.");
  await page.getByRole("button", { name: "Kirim Jawaban" }).click();
  await close(page);
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await setRole(page, "Konsultan");
  await open(page, "T02");
  await expect(page.getByText("Boleh, jika konfigurasinya sama dengan produksi.").first()).toBeVisible();
});

test("UC-34 no approval before the article is read and validated", async ({ page }) => {
  await audit(page, "U01");
  await queue(page);
  await row(page, "S01").click();
  const approve = page.getByRole("button", { name: "Setujui", exact: true });
  await expect(approve).toHaveCount(0);
  await page.getByRole("button", { name: "Pasal Sudah Dibaca" }).click();
  await expect(approve).toHaveCount(0);
  await page.getByRole("button", { name: "Validasi Pasal", exact: true }).click();
  await approve.click();
  await expect(page.locator("#panel-title")).not.toContainText("Semua Open API");
  await close(page);
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await expect(row(page, "S01")).toContainText("Disetujui");
});

test("UC-35 returning a control needs a note", async ({ page }) => {
  await audit(page, "U01");
  await queue(page);
  await row(page, "S19").click();
  await page.getByRole("button", { name: "Kembalikan", exact: true }).click();
  await page.getByRole("button", { name: "Kembalikan", exact: true }).click();
  await expect(page.getByText("Tulis catatan untuk konsultan.")).toHaveCount(1);
  await page.getByLabel("Catatan untuk konsultan").fill("Jelaskan alasannya lebih rinci.");
  await page.getByRole("button", { name: "Kembalikan", exact: true }).click();
  await expect(row(page, "S19")).toHaveCount(0);
});

test("UC-36 a returned control comes first and can be sent again", async ({ page }) => {
  await audit(page, "U01");
  await page.getByRole("button", { name: "Lanjutkan S03" }).click();
  await expect(page.getByText("Tulis nama API yang diuji di Developer Site.")).toBeVisible();
  await facts(page).fill("Saya memeriksa API-01 dan API-03 di Developer Site, 2 API, hasilnya sesuai, pengecualian tidak ada.");
  await facts(page).blur();
  await send(page).click();
  await close(page);
  await expect(row(page, "S03")).toContainText("Menunggu Lead");
});

test("UC-37 marking a control as high risk withdraws it", async ({ page }) => {
  await audit(page, "U02");
  await queue(page);
  await row(page, "D05").click();
  await page.getByText("Risiko dan Lingkup").click();
  await page.getByLabel("Alasan risiko tinggi").fill("Banyak akun istimewa baru.");
  await page.getByRole("button", { name: "Tandai Risiko Tinggi" }).click();
  await expect(row(page, "D05")).toHaveCount(0);
  await close(page);
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await setRole(page, "Konsultan");
  await open(page, "D05");
  await expect(page.getByText("Minimal 3 item (Bulanan, risiko tinggi).")).toBeVisible();
});

test("UC-38 the Lead changes the scope with a reason", async ({ page }) => {
  await audit(page, "U10");
  await expect(page.locator(".item")).toHaveCount(34);
  await expect(row(page, "R01")).toHaveCount(0);
  await expect(row(page, "R04")).toHaveCount(1);
  await queue(page);
  await expect(page.getByText("R01 dikeluarkan: Sudah diperiksa di audit lain")).toBeVisible();
  await page.locator("p.row", { hasText: "R01" }).getByRole("button", { name: "Ikuti Aturan Lagi" }).click();
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await expect(page.locator(".item")).toHaveCount(35);
});

test("UC-39 each role has its own buttons", async ({ page }) => {
  await audit(page, "U01");
  await open(page, "S12");
  await expect(page.getByRole("button", { name: "Setujui", exact: true })).toHaveCount(0);
  await close(page);
  await expect(page.getByRole("link", { name: /Antrean Lead/ })).toHaveCount(0);
  await setRole(page, "Lead");
  await open(page, "S12");
  await expect(page.getByRole("button", { name: "Setujui", exact: true })).toBeVisible();
  await expect(facts(page)).toBeDisabled();
});

test("UC-40 the history shows who changed what", async ({ page }) => {
  await audit(page, "U01");
  await open(page, "S03");
  await page.getByText("Riwayat Perubahan").click();
  await expect(page.locator(".history")).toContainText("Bima Contoh (Lead)");
  await expect(page.locator(".history")).toContainText("Dikembalikan Lead: Tulis nama API");
});

test("UC-41 on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await audit(page, "U02");
  await open(page, "D03");
  await page.getByLabel("Dicek", { exact: true }).fill("5");
  await expect(send(page)).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Back closes the details and keeps the list.
  await page.goBack();
  await expect(page.locator(".side")).toHaveCount(0);
  await expect(row(page, "D03")).toBeVisible();
});

test("UC-42 two tabs stay in step", async ({ page, context }) => {
  await audit(page, "U11");
  const other = await context.newPage();
  await other.goto(page.url());
  await open(other, "V17");
  await pickAnswer(other, "Desain", "Sesuai");
  await expect(row(page, "V17")).toContainText("Belum selesai");
});

test("UC-43 export the checklist to Excel", async ({ page }) => {
  await audit(page, "U02");
  await openMenu(page, "Unduh");
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Ekspor Excel" }).click()]);
  expect(file.suggestedFilename()).toMatch(/^Kertas Kerja U02 .*\.xlsx$/);
  const bytes = await readFile(await file.path());
  expect(bytes.subarray(0, 2).toString()).toBe("PK");
  if (process.env.EXPORT_COPY) await file.saveAs(process.env.EXPORT_COPY);
});

test("UC-44 the app explains what each role can do", async ({ page }) => {
  await audit(page, "U02");
  for (const [role, line] of [["Konsultan", "Tidak bisa menyetujui."], ["Junior", "Tidak bisa mengisi profil atau menyetujui."], ["Lead", "Tidak bisa mengubah jawaban."]] as const) {
    await setRole(page, role);
    await page.locator(".menu:not(.tool) summary").click();
    await expect(page.locator(".menu:not(.tool) .menu-body")).toContainText(line);
    await page.locator(".menu:not(.tool) summary").click();
  }
  await open(page, "A03");
  await expect(page.getByText("Anda melihat sebagai Lead.")).toBeVisible();
});

test("UC-45 high risk is offered only where a sample is needed", async ({ page }) => {
  await audit(page, "U02");
  await setRole(page, "Lead");
  await open(page, "D07");
  await page.getByText("Lingkup", { exact: true }).click();
  await expect(page.getByLabel("Alasan di luar lingkup")).toBeVisible();
  await expect(page.getByLabel("Alasan risiko tinggi")).toHaveCount(0);
  await close(page);
  await open(page, "D05");
  await page.getByText("Risiko dan Lingkup").click();
  await expect(page.getByLabel("Alasan risiko tinggi")).toBeVisible();
});

test("UC-46 terms and documents are explained in the control", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "D10");
  const terms = page.locator("details", { hasText: "Arti Istilah" });
  await terms.locator("summary").click();
  await expect(terms.locator("dt").first()).toBeVisible();
  await expect(terms).toContainText("Draf, belum dicek Lead");
  const doc = page.locator(".evidence").first();
  await doc.getByText("Penjelasan dan Contoh").click();
  await expect(doc.getByText("Isi yang dicari:")).toBeVisible();
  await expect(doc.getByText("Contoh fiktif:")).toBeVisible();
});

test("UC-47 the Lead writes a note on the gaps", async ({ page }) => {
  await audit(page, "U02");
  await setRole(page, "Lead");
  await stageLink(page, "Profil Audit").click();
  await openSteps(page);
  const field = page.getByLabel("Catatan Lead (opsional)");
  await field.fill("Klien tidak memerlukan cakupan tambahan.");
  await field.blur();
  await page.reload();
  await stageLink(page, "Profil Audit").click();
  await openSteps(page);
  await expect(page.getByLabel("Catatan Lead (opsional)")).toHaveValue("Klien tidak memerlukan cakupan tambahan.");
  await expect(page.getByText("Sudah saya periksa (")).toBeVisible();
});

const findings = async (page: Page, name: string) => {
  await audit(page, name);
  await stageLink(page, "Temuan").click();
};
const release = async (page: Page, name: string) => {
  await audit(page, name);
  await stageLink(page, "QA dan Rilis").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("QA dan Rilis");
};
const stage = (page: Page, name: string) => page.locator(".item").filter({ has: page.getByText(name, { exact: true }) });

test("UC-48 write a finding and send it to the Lead", async ({ page }) => {
  await findings(page, "U13");
  await expect(page.locator(".item")).toHaveCount(7);
  await stage(page, "Draf").first().click();
  const sendButton = page.getByRole("button", { name: "Kirim ke Lead" });
  await expect(sendButton).toBeDisabled();
  await page.getByRole("button", { name: "Penyebab Belum Diketahui" }).click();
  await page.getByLabel("Dampak: apa akibatnya bagi klien?").fill("Kesalahan terlambat diketahui");
  await page.getByLabel("Rekomendasi: apa yang perlu dilakukan?").fill("Tunjuk penanggung jawab");
  await pick(page, "Kemungkinan", "3");
  await pick(page, "Dampak", "3");
  await expect(page.getByText("Hasil: 3 × 3 = 9")).toBeVisible();
  await expect(page.locator(".panel-head").getByText("Tinggi", { exact: true })).toBeVisible();
  await page.getByLabel(/^Alasan: /).fill("Terjadi dua kali");
  await sendButton.click();
  await expect(page.locator(".panel-head").getByText("Menunggu Lead")).toBeVisible();
});

test("UC-49 the Lead returns a finding, then releases one", async ({ page }) => {
  await audit(page, "U13");
  await queue(page);
  await page.locator("section", { hasText: "Temuan Menunggu Rilis (1)" }).locator(".item").click();
  await page.getByRole("button", { name: "Kembalikan" }).click();
  await page.getByRole("button", { name: "Kembalikan" }).click();
  await expect(page.getByText("Tulis catatan untuk konsultan.")).toBeVisible();
  await page.getByRole("button", { name: "Batal" }).click();
  await page.getByRole("button", { name: "Rilis ke Klien" }).click();
  await expect(page.locator(".panel-head").getByText("Dirilis")).toBeVisible();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await expect(page.getByText(/Temuan Menunggu Rilis/)).toHaveCount(0);
});

test("UC-50 the Lead verifies a repair and closes the finding", async ({ page }) => {
  await audit(page, "U13");
  await queue(page);
  await page.locator("section", { hasText: "Perbaikan Perlu Diverifikasi (1)" }).locator(".item").click();
  await page.getByRole("button", { name: "Tutup Temuan" }).click();
  await expect(page.locator(".panel-head").getByText("Ditutup", { exact: true })).toBeVisible();
});

test("UC-51 changing a released finding takes it back from the client", async ({ page }) => {
  await findings(page, "U13");
  await stage(page, "Menunggu tanggapan").first().click();
  await page.getByLabel("Rekomendasi: apa yang perlu dilakukan?").fill("Rekomendasi baru");
  await expect(page.locator(".panel-head").getByText("Draf")).toBeVisible();
});

test("UC-52 QA, approvals and release in order", async ({ page }) => {
  await release(page, "U14");
  await setRole(page, "Lead");
  await page.getByRole("button", { name: "Setujui sebagai Bima Contoh" }).click();
  await expect(page.getByText("Tulis putusan Lead atas kesimpulan dulu.")).toBeVisible();
  await pick(page, "Kesimpulan positif", "Ya");
  await page.getByLabel("Alasan putusan").fill("Dampaknya kecil");
  await page.getByRole("button", { name: "Simpan Putusan" }).click();
  await expect(page.getByText(/memutuskan Ya/)).toBeVisible();
  await page.getByRole("button", { name: "Setujui sebagai Bima Contoh" }).click();
  await setRole(page, "QA");
  for (let n = 5; n <= 14; n++) {
    const check = page.getByRole("group", { name: `Pemeriksaan ${n}`, exact: true });
    await check.getByRole("button", { name: "Lulus", exact: true }).click();
    await expect(check.locator(".badge")).toHaveText("Lulus");
  }
  await page.getByRole("button", { name: "Setujui sebagai Dewi Contoh" }).click();
  await setRole(page, "Penandatangan");
  await page.getByRole("button", { name: "Setujui sebagai Hadi Contoh" }).click();
  await setRole(page, "Lead");
  await page.getByRole("button", { name: "Tandai Laporan Terbit" }).click();
  await expect(page.getByRole("heading", { name: "Laporan Sudah Terbit" })).toBeVisible();
});

test("UC-53 a check that did not pass needs a reason", async ({ page }) => {
  await release(page, "U14");
  await setRole(page, "QA");
  const check = page.getByRole("group", { name: "Pemeriksaan 5", exact: true });
  await check.getByRole("button", { name: "Tidak lulus" }).click();
  await check.getByRole("button", { name: "Simpan" }).click();
  await expect(check.getByText("Tulis alasannya.")).toBeVisible();
  await check.getByLabel("Alasan").fill("Hanya 3 kontrol ditelusuri");
  await check.getByRole("button", { name: "Simpan" }).click();
  await expect(check.locator(".badge")).toHaveText("Tidak lulus");
});

test("UC-54 a change after the QA checks asks QA to look again", async ({ page }) => {
  await audit(page, "U14");
  await page.locator(".item").first().click();
  await facts(page).fill("Fakta diubah setelah QA");
  await facts(page).blur();
  await expect(page.locator(".panel-head").getByText("Belum selesai")).toBeVisible();
  await close(page);
  await stageLink(page, "QA dan Rilis").click();
  await expect(page.getByText("Cek ulang", { exact: true })).toHaveCount(4);
  await expect(page.getByText(/1 dari \d+ kontrol belum Lengkap/)).toBeVisible();
});

test("UC-55 an issued audit is locked until the Lead reopens it", async ({ page }) => {
  await audit(page, "U15");
  await expect(page.getByText("Laporan sudah terbit.")).toBeVisible();
  await page.locator(".item").first().click();
  await expect(facts(page)).toBeDisabled();
  await close(page);
  await setRole(page, "Lead");
  await stageLink(page, "QA dan Rilis").click();
  await page.getByText("Buka Kembali Audit").click();
  await page.getByLabel("Alasan membuka kembali").fill("Koreksi nama klien");
  await page.getByRole("button", { name: "Buka Kembali", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Laporan Sudah Terbit" })).toHaveCount(0);
});

const portal = async (page: Page, name: string) => {
  await audit(page, name);
  await setRole(page, "Klien");
  await expect(page.getByText(/^Portal Klien · /)).toBeVisible();
};
const needs = async (page: Page) => Number(/\d+/.exec(await page.locator(".group > h2", { hasText: "Kirim" }).innerText())![0]);

test("UC-56 the client sends a link", async ({ page }) => {
  await portal(page, "U10");
  const before = await needs(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Kirim \d+ dokumen sampai /);
  await page.locator(".item").filter({ hasNotText: "Perbaiki" }).first().click();
  const panel = page.locator(".side");
  const title = await panel.getByRole("heading").innerText();
  await panel.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(panel.getByText("Tempel tautannya dulu.")).toBeVisible();
  await panel.getByLabel("Tautan file").fill("bukan tautan");
  await panel.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(panel.getByText("Tautan harus diawali http:// atau https://")).toBeVisible();
  await panel.getByLabel("Tautan file").fill("https://contoh.example/dari-klien");
  await panel.getByRole("button", { name: "Kirim", exact: true }).click();
  // The next document opens by itself.
  await expect(panel.getByRole("heading")).not.toHaveText(title);
  expect(await needs(page)).toBe(before - 1);
});

test("UC-57 the client repairs a document", async ({ page }) => {
  await portal(page, "U10");
  const repair = page.locator(".item", { hasText: "Perbaiki" });
  await expect(repair).toHaveCount(1);
  await expect(page.locator(".item").first()).toContainText("Perbaiki");
  await repair.click();
  await expect(page.locator(".side").getByText("Halaman 2 terpotong.")).toBeVisible();
  await page.getByLabel("Tautan file").fill("https://contoh.example/lengkap");
  await page.locator(".side").getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(repair).toHaveCount(0);
});

test("UC-58 a document that does not exist needs a reason and a letter, and the consultant confirms", async ({ page }) => {
  await portal(page, "U10");
  await page.locator(".item").filter({ hasNotText: "Perbaiki" }).first().click();
  const panel = page.locator(".side");
  await panel.getByRole("button", { name: "Dokumen Tidak Ada" }).click();
  await panel.getByLabel("Tautan surat pernyataan yang sudah ditandatangani").fill("https://contoh.example/surat");
  await panel.getByRole("button", { name: "Kirim", exact: true }).click();
  await expect(panel.getByText("Tulis penjelasan singkat.")).toBeVisible();
  await setRole(page, "Konsultan");
  await page.goto(page.url().replace(/&buka=[^&]*/, ""));
  await documents(page);
  const said = page.locator(".item", { hasText: "Klien: tidak ada" });
  await expect(said).toHaveCount(1);
  await said.click();
  await expect(panel.getByText("Klien menyatakan dokumen ini tidak ada")).toBeVisible();
  await panel.getByRole("button", { name: "Dokumen Tidak Ada" }).click();
  await expect(panel.locator(".badge").first()).toHaveText("Tidak ada (dikonfirmasi klien)");
});

test("UC-59 the client answers a released finding and sees nothing internal", async ({ page }) => {
  await portal(page, "U13");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Jawab 1 temuan");
  await page.getByRole("button", { name: /Temuan yang Sudah Dijawab 3$/ }).click();
  const hidden = async () => { for (const text of ["Tidak memenuhi", "Memenuhi sebagian", "Alasan skor", "Pernah terjadi satu kali", "Tulis siapa yang seharusnya memeriksa", "XP"]) await expect(page.locator("body")).not.toContainText(text); };
  await expect(page.locator(".item")).toHaveCount(4);
  for (const item of await page.locator(".item").all()) { await item.click(); await hidden(); }
  await page.locator(".item", { hasText: "Perlu dijawab" }).click();
  const panel = page.locator(".side");
  await panel.getByRole("button", { name: "Kirim Tanggapan" }).click();
  await expect(panel.getByText("Tulis tanggapan Anda.")).toBeVisible();
  await panel.getByLabel("Apa tanggapan Anda?").fill("Kami setuju");
  await panel.getByLabel("Siapa yang memperbaiki?").fill("Tono Contoh");
  await panel.getByLabel("Kapan selesai?").fill("2027-03-01");
  await panel.getByRole("button", { name: "Kirim Tanggapan" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Semua sudah Anda kirim");
});

test("UC-60 the client cannot open internal pages", async ({ page }) => {
  await portal(page, "U13");
  const id = new URL(page.url()).searchParams.get("id");
  for (const path of ["audit/lead", "audit/rilis", "audit/profil"]) {
    await page.goto(`./${path}?id=${id}`);
    await expect(page.getByText(/^Portal Klien · /)).toBeVisible();
  }
  await page.goto("./kalender");
  await expect(page.getByText("Halaman ini untuk tim audit.")).toBeVisible();
});

test("UC-61 the client reads an explanation only after the Lead approves it", async ({ page }) => {
  await portal(page, "U12");
  await page.locator(".item").first().click();
  const panel = page.locator(".side");
  await expect(panel.getByText("Penjelasan belum tersedia.")).toBeVisible();
  const code = await panel.getByRole("heading").innerText();
  await setRole(page, "Lead");
  await page.getByRole("link", { name: /Antrean Lead/ }).click();
  await page.getByText(/^Periksa \d+ Penjelasan$/).click();
  await page.locator(".document", { hasText: code }).getByRole("button", { name: /^Setujui teks/ }).click();
  await setRole(page, "Klien");
  await page.locator(".item").first().click();
  await expect(panel.getByText("Isi yang dicari:")).toBeVisible();
  await expect(panel.getByText("Penjelasan belum tersedia.")).toHaveCount(0);
});

const calendar = async (page: Page, role: "Admin" | "Konsultan" = "Konsultan") => {
  await setRole(page, role);
  await page.getByRole("link", { name: "Kalender dan Insiden" }).click();
  await expect(page.locator(".document")).toHaveCount(16);
};

test("UC-62 incident deadlines, on time and late", async ({ page }) => {
  await calendar(page);
  await page.getByLabel("Jenis audit").selectOption("BI PJP tahunan");
  await page.getByLabel("Waktu kejadian (WIB)").fill("2026-12-28T10:00");
  await page.getByLabel("Waktu diketahui (WIB)").fill("2026-12-28T11:00");
  await expect(page.getByText("28 Des 2026, 12:00 WIB")).toBeVisible();
  await expect(page.getByText("Kirim laporan paling lambat 31 Des 2026")).toBeVisible();
  const reported = page.getByLabel("Waktu laporan dikirim (opsional)");
  for (const [time, verdict] of [["2026-12-30T09:00", "Tepat waktu"], ["2026-12-31T11:00", "Hari batas: tanya Lead"], ["2027-01-01T09:00", "Terlambat"]]) {
    await reported.fill(time);
    await expect(page.getByText(verdict, { exact: true })).toBeVisible();
  }
});

test("UC-63 an unsupported type says ask the Lead, and impossible times are refused", async ({ page }) => {
  await calendar(page);
  await page.getByLabel("Jenis audit").selectOption("Audit umum");
  await page.getByLabel("Waktu kejadian (WIB)").fill("2026-12-28T10:00");
  await page.getByLabel("Waktu diketahui (WIB)").fill("2026-12-28T11:00");
  await expect(page.getByText("Belum didukung. Tanya Lead")).toBeVisible();
  await page.getByLabel("Waktu diketahui (WIB)").fill("2026-12-28T09:00");
  await expect(page.getByText("Waktu diketahui tidak boleh sebelum waktu kejadian.")).toBeVisible();
});

test("UC-64 a holiday from the Admin moves a deadline", async ({ page }) => {
  await calendar(page, "Admin");
  const year = Number(/\d{4}/.exec(await page.getByRole("heading", { name: /^Kalender Laporan/ }).innerText())![0]);
  for (let y = year; y < 2027; y++) await page.getByRole("button", { name: "Tahun berikutnya" }).click();
  await expect(page.getByText("Libur resmi 2027 belum diisi.")).toBeVisible();
  // 30 November 2027 is a Tuesday, so the deadline moves to Wednesday.
  const duty = page.locator(".document", { hasText: "RBSP tahun berikutnya" });
  await expect(duty).toContainText("30 Nov 2027");
  await page.getByLabel("Tanggal").fill("2027-11-30");
  await page.getByLabel("Nama libur").fill("Libur Contoh");
  await page.getByRole("button", { name: "Tambah Libur" }).click();
  await expect(duty).toContainText("1 Des 2027");
  await page.reload();
  for (let y = year; y < 2027; y++) await page.getByRole("button", { name: "Tahun berikutnya" }).click();
  await expect(page.getByText("30 Nov 2027: Libur Contoh")).toBeVisible();
  await page.getByRole("button", { name: "Hapus Libur Contoh" }).click();
  await expect(duty).toContainText("30 Nov 2027");
});

test("UC-65 a BI PJP report shows its delivery deadline", async ({ page }) => {
  await release(page, "U15");
  await expect(page.getByText(/^Batas penyampaian laporan:/)).toBeVisible();
});

test("UC-66 the stages lead from the profile to the report", async ({ page }) => {
  await audit(page, "U13");
  await expect(stageLink(page, "Kontrol")).toHaveAttribute("data-state", "done");
  await expect(stageLink(page, "Temuan")).toHaveAttribute("data-state", "current");
  await page.getByRole("button", { name: /^Tulis Temuan / }).click();
  await expect(page.getByRole("heading", { name: "Isi Temuan" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await stageLink(page, "QA dan Rilis").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("QA dan Rilis");
});

test("UC-67 download the report material for an AI", async ({ page }) => {
  await audit(page, "U15");
  await openMenu(page, "Unduh");
  await page.getByRole("button", { name: "Bahan Laporan" }).click();
  await expect(page.getByText("Pakai hanya AI yang diizinkan Capio dan klien.")).toBeVisible();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Unduh Bahan Laporan" }).click()]);
  expect(file.suggestedFilename()).toMatch(/^Bahan Laporan \d{4}-\d\d-\d\d\.md$/);
  const text = await readFile(await file.path(), "utf8");
  expect(text).toContain("## 1. Petunjuk untuk AI");
  expect(text).toContain("- Hasil audit: FINAL");
  expect(text).toContain("- Nama badan hukum: [NAMA KLIEN]");
  expect(text).not.toContain("U15");
  await page.getByText("Arti Kode di Laporan").click();
  await expect(page.getByText(/^\[NAMA KLIEN\]: U15/)).toBeVisible();
});

test("UC-68 the list shows where every audit stands", async ({ page }) => {
  await expect(page.locator(".item", { hasText: "U15" })).toContainText("Laporan terbit");
  await expect(page.locator(".item", { hasText: "U13" })).toContainText(/Temuan: \d+ dari \d+ dirilis/);
  await expect(page.locator(".item", { hasText: "U02" })).toContainText(/(Dokumen|Kontrol): \d+ dari \d+/);
});

test("UC-69 a first visit offers one clear start", async ({ page }) => {
  await page.getByRole("button", { name: "Hapus Semua Data" }).click();
  await page.getByRole("button", { name: "Hapus 16 Audit" }).click();
  await pick(page, "Anda bekerja sebagai", "Junior");
  await expect(page.locator(".menu:not(.tool) summary")).toContainText("Junior");
  await expect(page.locator(".btn.primary")).toHaveCount(1);
  await page.getByRole("button", { name: "Contoh SNAP" }).click();
  await expect(page.locator(".group h2 button[aria-expanded=true]")).toHaveCount(1);
  await expect(page.locator(".btn.primary")).toHaveCount(1);
  await page.getByRole("button", { name: "Buka Semua" }).click();
  await expect(page.locator(".group h2 button[aria-expanded=false]")).toHaveCount(0);
});

test("UC-70 a control opens beside the list and says what is missing", async ({ page }) => {
  await page.getByRole("button", { name: "Contoh SNAP" }).click();
  await page.getByRole("button", { name: "Lanjutkan S01" }).click();
  await expect(page.locator(".item[aria-current]")).toContainText("S01");
  const foot = page.locator(".panel-foot");
  await expect(foot).toContainText(/^Belum ada: dokumen diterima, desain/);
  await page.locator(".side").getByRole("button", { name: /^Terima / }).click();
  await expect(foot).toContainText(/^Belum ada: desain/);
  await expect(page.locator(".side").getByText("Memenuhi jika", { exact: true })).toBeVisible();
  // Another row replaces the details. The list stays where it is.
  await row(page, "S03").click();
  await expect(page.locator(".panel-head p span").first()).toHaveText("S03");
  await page.reload();
  await expect(page.locator(".panel-head p span").first()).toHaveText("S03");
  await page.keyboard.press("Escape");
  await expect(page.locator(".side")).toHaveCount(0);
});

test("UC-71 the report material follows the Capio template", async ({ page }) => {
  await audit(page, "U02");
  await openMenu(page, "Unduh");
  await page.getByRole("button", { name: "Bahan Laporan" }).click();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Unduh Bahan Laporan" }).click()]);
  const text = await readFile(await file.path(), "utf8");
  for (const part of ["BAB I PENDAHULUAN", "BAB V KESIMPULAN", "#### 4.2 Tata Kelola dan Manajemen Risiko", "#### 4.13 Penetration Test dan Tindak Lanjut", "4.16 Temuan dan Butir Pemeriksaan"]) expect(text).toContain(part);
});

test("UC-72 documents are asked for one session at a time", async ({ page }) => {
  await audit(page, "U04");
  await queue(page);
  await pick(page, "Penugasan diterima?", "Terima");
  await page.getByLabel(/Sudah saya periksa/).click();
  await page.getByRole("group", { name: "Lingkup dan kriteria disetujui?" }).getByRole("button", { name: "Ya" }).click();
  await page.getByLabel("Tanggal persetujuan").fill("2026-12-28");
  await page.getByLabel(/Tanggal cek ulang regulasi/).fill("2026-12-28");
  await expect(page.getByRole("heading", { name: "Persetujuan Lead" })).toHaveCount(0);
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await setRole(page, "Konsultan");
  await documents(page);
  const session = page.getByLabel("Minta dokumen");
  const first = await session.locator("option:checked").innerText();
  await page.getByLabel("Batas", { exact: true }).fill("2027-01-10");
  await page.getByRole("button", { name: /^Catat \d+ Permintaan$/ }).click();
  await expect(page.getByText(/permintaan dicatat, batas 10 Jan 2027/)).toBeVisible();
  // The next session is ready, a week later.
  await expect(session.locator("option:checked")).not.toHaveText(first);
  await expect(page.getByLabel("Batas", { exact: true })).toHaveValue("2027-01-17");
  await setRole(page, "Klien");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/ dokumen sampai Minggu, 10 Jan$/);
});
