import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, fillControl, setRole, test } from "./helpers";

/** The numbers match docs/use-case-test.xlsx. Every case starts from freshly loaded test data. */
test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Muat Data Uji" }).click();
  await expect(page.locator(".item")).toHaveCount(16);
});

const audit = async (page: Page, name: string) => {
  await page.locator(".item", { hasText: name }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(name);
};
const row = (page: Page, id: string) => page.locator(".item").filter({ has: page.getByText(id, { exact: true }) });
const open = async (page: Page, id: string) => {
  await row(page, id).click();
  await expect(page.locator(".panel-head .muted.small").first()).toHaveText(id);
};
const close = (page: Page) => page.getByRole("button", { name: "Tutup", exact: true }).click();
const pick = (page: Page, group: string, name: string) => page.getByRole("group", { name: group, exact: true }).getByRole("button", { name, exact: true }).click();
const send = (page: Page) => page.getByRole("button", { name: "Kirim dan Lanjut" });
const facts = (page: Page) => page.getByRole("textbox", { name: "Fakta" });
const queue = async (page: Page) => {
  await setRole(page, "Lead");
  await page.getByRole("link", { name: /Antrean Lead/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antrean Lead");
};
const documents = (page: Page) => page.getByRole("button", { name: "Bukti", exact: true }).click();
const doc = (page: Page, code: string) => page.locator(".document").filter({ has: page.getByText(code, { exact: true }) });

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
  await expect(page.getByText("Belum ada audit di browser ini.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Belum ada audit di browser ini.")).toBeVisible();
});

test("UC-03 progress in both views", async ({ page }) => {
  await audit(page, "U02");
  await expect(page.locator(".overview")).toContainText("34 dari 65 kontrol selesai");
  await expect(page.locator(".overview")).toContainText("22 disetujui Lead, 12 menunggu Lead");
  await page.getByRole("button", { name: "Ringkas" }).click();
  await expect(page.locator(".tiles button")).toHaveCount(65);
  await expect(page.locator("header")).toContainText("34 dari 65 selesai");
});

test("UC-04 search and filter", async ({ page }) => {
  await audit(page, "U02");
  await page.getByRole("combobox", { name: "Status" }).selectOption("Dikembalikan");
  await expect(page.locator(".item")).toHaveCount(1);
  await expect(row(page, "F03")).toBeVisible();
  await page.getByRole("combobox", { name: "Status" }).selectOption("");
  await page.getByRole("searchbox", { name: "Cari" }).fill("backup");
  await expect(row(page, "E07")).toBeVisible();
  await page.getByRole("searchbox", { name: "Cari" }).fill("tidak ada kontrol ini");
  await expect(page.getByText("Tidak ada kontrol yang cocok.")).toBeVisible();
});

test("UC-05 group by status", async ({ page }) => {
  await audit(page, "U01");
  await page.getByRole("combobox", { name: "Kelompokkan" }).selectOption("status");
  for (const s of ["Belum mulai", "Dikembalikan", "Lengkap", "Menunggu Lead", "Sedang dikerjakan"])
    await expect(page.locator(".group h2", { hasText: s })).toHaveCount(1);
  await page.getByRole("combobox", { name: "Kelompokkan" }).selectOption("sesi");
  await expect(page.locator(".sessions")).toBeVisible();
});

test("UC-06 hide verdicts in a client meeting", async ({ page }) => {
  await audit(page, "U01");
  await expect(row(page, "S01")).toContainText("Tidak memenuhi");
  await page.getByRole("button", { name: "Sembunyikan Putusan" }).click();
  await expect(row(page, "S01")).not.toContainText("Tidak memenuhi");
  await open(page, "S01");
  await expect(page.getByRole("group", { name: "Putusan" })).toHaveCount(0);
});

test("UC-07 an answer in the profile changes the scope", async ({ page }) => {
  await audit(page, "U05");
  await page.getByRole("button", { name: "Profil Audit" }).click();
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
  await expect(page.locator(".sessions")).toBeVisible();
  await expect(page.getByText("Pengujian terkunci.")).toHaveCount(0);
});

test("UC-09 profile mistakes are named and can be fixed", async ({ page }) => {
  await audit(page, "U06");
  await page.getByRole("button", { name: "Profil Audit" }).click();
  const problems = ["Tahap Pra-operasional memakai Uji desain saja.", "Akhir periode tidak boleh sebelum awal periode.", "QA tidak boleh sama dengan Lead atau auditor di audit ini."];
  for (const p of problems) await expect(page.getByText(p)).toBeVisible();
  await pick(page, "Tingkat pengujian", "Uji desain saja");
  await page.getByLabel("Akhir periode audit").fill("2027-06-30");
  await page.getByLabel("QA independen").fill("Dewi Contoh");
  for (const p of problems) await expect(page.getByText(p)).toHaveCount(0);
});

test("UC-10 Capio cannot audit a control it builds", async ({ page }) => {
  await audit(page, "U07");
  await page.getByRole("button", { name: "Profil Audit" }).click();
  await expect(page.getByText("Capio membangun kontrol yang akan diaudit. Lingkup harus diubah.")).toBeVisible();
  await close(page);
  await row(page, "R01").click();
  await expect(page.getByRole("group", { name: "Hasil desain" }).getByRole("button", { name: "Sesuai", exact: true })).toBeDisabled();
});

test("UC-11 a profile change cancels the scope approval", async ({ page }) => {
  await audit(page, "U03");
  await expect(page.locator(".overview")).toContainText("12 dari 12");
  await page.getByRole("button", { name: "Profil Audit" }).click();
  await page.getByLabel("Sistem yang diaudit").fill("Payment gateway dan aplikasi seluler");
  await page.getByLabel("Sistem yang diaudit").blur();
  await close(page);
  await expect(page.getByText("Pengujian terkunci.")).toBeVisible();
});

test("UC-12 two SNAP roles share evidence", async ({ page }) => {
  await audit(page, "U09 Dua Peran, Penyedia");
  await documents(page);
  await doc(page, "BKT-071").getByRole("button", { name: /^Terima / }).click();
  await expect(doc(page, "BKT-071").locator(".badge")).toHaveText("Diterima");
  await page.getByRole("link", { name: "Audit PJP Pengguna Layanan" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pengguna");
  await documents(page);
  await expect(doc(page, "BKT-071").locator(".badge")).toHaveText("Diterima");
});

test("UC-13 an unsafe or broken link is refused", async ({ page }) => {
  await audit(page, "U12");
  await documents(page);
  const d = page.locator(".document").first();
  await d.getByPlaceholder("Tempel tautan").fill("dokumen.pdf");
  await d.getByPlaceholder("Tempel tautan").blur();
  await expect(d.getByText("Tautan harus diawali http:// atau https://")).toBeVisible();
  await d.getByPlaceholder("Tempel tautan").fill("https://contoh.example/dokumen.pdf");
  await expect(d.locator(".badge")).toHaveText("Sedang dicek");
});

test("UC-14 a repair request needs a note", async ({ page }) => {
  await audit(page, "U01");
  await documents(page);
  const d = doc(page, "BKT-042");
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
  const d = page.locator(".document").nth(1);
  await expect(d.getByRole("button", { name: "Dokumen Tidak Ada" })).toHaveCount(0);
  await d.getByPlaceholder("Tempel tautan").fill("https://contoh.example/pernyataan");
  await d.getByRole("button", { name: "Dokumen Tidak Ada" }).click();
  await expect(d.locator(".badge")).toHaveText("Tidak ada (dikonfirmasi klien)");
});

test("UC-16 new evidence cancels an approval", async ({ page }) => {
  await audit(page, "U02");
  await expect(row(page, "A01")).toContainText("Lengkap");
  await documents(page);
  await doc(page, "BKT-001").getByPlaceholder("Tempel tautan").fill("https://contoh.example/BKT-001-baru");
  await expect(doc(page, "BKT-001").locator(".badge")).toHaveText("Sedang dicek");
  await page.getByRole("button", { name: "Kontrol", exact: true }).click();
  await expect(row(page, "A01")).toContainText("Sedang dikerjakan");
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
  await expect(page.locator(".panel-head .muted.small").first()).not.toHaveText(id);
  await close(page);
  await expect(row(page, id)).toContainText("Menunggu Lead");
});

test("UC-18 a control that fails gets a draft finding", async ({ page }) => {
  await openU11(page, "U09");
  await fillControl(page);
  await pick(page, "Hasil pelaksanaan", "Tidak berjalan");
  await pick(page, "Putusan", "Tidak memenuhi");
  await expect(page.getByText("Draf temuan dibuat otomatis")).toBeVisible();
});

test("UC-19 a verdict that contradicts the test cannot be sent", async ({ page }) => {
  await audit(page, "U01");
  await open(page, "S13");
  await expect(page.locator(".panel-foot")).toContainText("putusan yang cocok dengan hasil uji");
  await expect(send(page)).toBeDisabled();
  await pick(page, "Putusan", "Tidak memenuhi");
  await expect(send(page)).toBeEnabled();
});

test("UC-20 'Bukti belum cukup' needs its limitation", async ({ page }) => {
  await openU11(page, "U10");
  await pick(page, "Hasil desain", "Sesuai");
  await pick(page, "Hasil pelaksanaan", "Tidak diuji");
  await facts(page).fill("Saya memeriksa SOP, 1 dokumen, hasilnya tertulis, pengecualian catatan pelaksanaan belum ada.");
  await pick(page, "Putusan", "Bukti belum cukup");
  await expect(page.locator(".panel-foot")).toContainText("Belum ada: batasan.");
  await page.getByLabel(/^Batasan/).fill("Catatan pelaksanaan belum diterima.");
  await expect(send(page)).toBeEnabled();
});

test("UC-21 'Tidak berlaku' needs a reason", async ({ page }) => {
  await openU11(page, "V07");
  await pick(page, "Putusan", "Tidak berlaku");
  await expect(page.locator(".panel-foot")).toContainText("Belum ada: alasan.");
  await page.getByLabel("Alasan tidak berlaku").fill("Alasan fiktif untuk uji.");
  await expect(send(page)).toBeEnabled();
});

test("UC-22 a sample below the minimum", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "D03");
  await expect(page.getByText("minimal 5 item diuji")).toBeVisible();
  await expect(send(page)).toBeDisabled();
  await page.getByLabel("Diuji", { exact: true }).fill("5");
  await expect(page.getByText("Sampel cukup.")).toBeVisible();
  await expect(send(page)).toBeEnabled();
});

test("UC-23 a high-risk control needs a larger sample", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "G01");
  await expect(page.getByText("Minimum 40 item (Berkali-kali sehari, risiko tinggi).")).toBeVisible();
  await expect(send(page)).toBeDisabled();
  await page.getByLabel("Diuji", { exact: true }).fill("40");
  await expect(send(page)).toBeEnabled();
});

test("UC-24 a population smaller than the minimum", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "D09");
  await expect(page.getByText("Minimum 1 item (Bulanan, risiko normal).")).toBeVisible();
  await expect(send(page)).toBeEnabled();
});

test("UC-25 a failed item means the control is not 'Berjalan'", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "D04");
  await expect(page.locator(".panel-foot")).toContainText("sampel gagal harus 0 jika Berjalan");
  await pick(page, "Hasil pelaksanaan", "Ada pengecualian");
  await pick(page, "Putusan", "Tidak memenuhi");
  await expect(send(page)).toBeEnabled();
});

test("UC-26 design-only audit", async ({ page }) => {
  await audit(page, "U08");
  await open(page, "X02");
  await expect(page.locator(".panel-foot")).toContainText("pelaksanaan harus Tidak diuji");
  await pick(page, "Hasil pelaksanaan", "Tidak diuji");
  await expect(send(page)).toBeEnabled();
});

test("UC-27 answers survive a reload", async ({ page }) => {
  await audit(page, "U11");
  await open(page, "V08");
  await facts(page).fill("Teks uji simpan otomatis");
  await facts(page).blur();
  await expect(page.locator(".panel-head")).toContainText("Sedang dikerjakan");
  await page.reload();
  await open(page, "V08");
  await expect(facts(page)).toHaveValue("Teks uji simpan otomatis");
});

test("UC-28 a changed answer cancels the approval", async ({ page }) => {
  await audit(page, "U02");
  await open(page, "A03");
  await expect(page.locator(".panel-foot")).toContainText("Disetujui Bima Contoh");
  await facts(page).fill("Fakta baru setelah disetujui.");
  await expect(page.locator(".panel-head")).toContainText("Sedang dikerjakan");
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
  await expect(page.locator(".overview")).toContainText("Diserahkan kepada Anda");
  await page.getByLabel("Status", { exact: true }).selectOption("junior");
  await expect(page.locator(".item")).toHaveCount(2);
  await open(page, "S06");
  await expect(page.getByText("Cocokkan tanggal surat rekomendasi")).toBeVisible();
});

test("UC-31 a junior finishes a control and sends it to the Lead", async ({ page }) => {
  await audit(page, "U01");
  await setRole(page, "Junior");
  await open(page, "S06");
  await pick(page, "Hasil desain", "Sesuai");
  await pick(page, "Hasil pelaksanaan", "Berjalan");
  await facts(page).fill("Saya memeriksa surat rekomendasi, 1 surat, hasilnya lebih dulu dari tanggal terhubung, pengecualian tidak ada.");
  await pick(page, "Putusan", "Memenuhi");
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
  await expect(row(page, "D10")).toContainText("Junior");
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
  await expect(row(page, "S01")).toContainText("Lengkap");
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
  await expect(page.getByText("Minimum 3 item (Bulanan, risiko tinggi).")).toBeVisible();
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
  await expect(page.getByRole("button", { name: "Ringkas" })).toHaveCount(0);
  await open(page, "D03");
  await page.getByLabel("Diuji", { exact: true }).fill("5");
  await expect(send(page)).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("UC-42 two tabs stay in step", async ({ page, context }) => {
  await audit(page, "U11");
  const other = await context.newPage();
  await other.goto(page.url());
  await open(other, "V17");
  await pick(other, "Hasil desain", "Sesuai");
  await expect(row(page, "V17")).toContainText("Sedang dikerjakan");
});

test("UC-43 export the checklist to Excel", async ({ page }) => {
  await audit(page, "U02");
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Ekspor Excel" }).click()]);
  expect(file.suggestedFilename()).toMatch(/^Daftar Periksa U02 .*\.xlsx$/);
  const bytes = await readFile(await file.path());
  expect(bytes.subarray(0, 2).toString()).toBe("PK");
  if (process.env.EXPORT_COPY) await file.saveAs(process.env.EXPORT_COPY);
});

test("UC-44 the app explains what each role can do", async ({ page }) => {
  await audit(page, "U02");
  for (const [role, line] of [["Konsultan", "Tidak bisa menyetujui."], ["Junior", "Tidak bisa mengisi profil atau menyetujui."], ["Lead", "Tidak bisa mengubah jawaban."]] as const) {
    await setRole(page, role);
    await page.locator(".menu summary").click();
    await expect(page.locator(".menu-body")).toContainText(line);
    await page.locator(".menu summary").click();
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
  await page.getByRole("button", { name: "Profil Audit" }).click();
  const field = page.getByLabel("Catatan Lead (opsional)");
  await field.fill("Klien tidak memerlukan cakupan tambahan.");
  await field.blur();
  await page.reload();
  await page.getByRole("button", { name: "Profil Audit" }).click();
  await expect(page.getByLabel("Catatan Lead (opsional)")).toHaveValue("Klien tidak memerlukan cakupan tambahan.");
  await expect(page.getByText("Sudah saya periksa (")).toBeVisible();
});

const findings = async (page: Page, name: string) => {
  await audit(page, name);
  await page.getByRole("button", { name: /^Temuan \(/ }).click();
};
const release = async (page: Page, name: string) => {
  await audit(page, name);
  await page.getByRole("link", { name: "QA dan Rilis" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("QA dan Rilis");
};
const stage = (page: Page, name: string) => page.locator(".item").filter({ has: page.getByText(name, { exact: true }) });

test("UC-48 write a finding and send it to the Lead", async ({ page }) => {
  await findings(page, "U13");
  await expect(page.locator(".item")).toHaveCount(7);
  await stage(page, "Draf").click();
  const sendButton = page.getByRole("button", { name: "Kirim ke Lead" });
  await expect(sendButton).toBeDisabled();
  await page.getByRole("button", { name: "Penyebab Belum Diketahui" }).click();
  await page.getByLabel("Dampak: apa akibatnya bagi klien?").fill("Kesalahan terlambat diketahui");
  await page.getByLabel("Rekomendasi: apa yang perlu dilakukan?").fill("Tunjuk penanggung jawab");
  await pick(page, "Kemungkinan", "3");
  await pick(page, "Dampak", "3");
  await expect(page.getByText("Hasil: 3 × 3 = 9")).toBeVisible();
  await expect(page.locator(".panel-head").getByText("High")).toBeVisible();
  await page.getByLabel("Alasan skor").fill("Terjadi dua kali");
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
  await expect(page.locator(".panel-head").getByText("Closed terverifikasi")).toBeVisible();
});

test("UC-51 changing a released finding takes it back from the client", async ({ page }) => {
  await findings(page, "U13");
  await stage(page, "Open").filter({ has: page.getByText("Dirilis", { exact: true }) }).click();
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
  await expect(page.locator(".panel-head").getByText("Sedang dikerjakan")).toBeVisible();
  await close(page);
  await page.getByRole("link", { name: "QA dan Rilis" }).click();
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
  await page.getByRole("link", { name: "QA dan Rilis" }).click();
  await page.getByText("Buka Kembali Audit").click();
  await page.getByLabel("Alasan membuka kembali").fill("Koreksi nama klien");
  await page.getByRole("button", { name: "Buka Kembali", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Laporan Sudah Terbit" })).toHaveCount(0);
});
