import type { Page } from "@playwright/test";
import { expect, fillControl, openDemo, pickAnswer, setRole, stageLink, test } from "./helpers";

test("one control from start to finish survives a reload", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  const id = await page.locator(".panel-head p span").first().innerText();
  const title = await page.locator("#panel-title").innerText();
  await fillControl(page);
  await page.getByRole("button", { name: "Kirim ke Lead" }).click();
  await expect(page.locator("#panel-title")).not.toHaveText(title);
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await expect(page.locator(".overview")).toContainText("1 menunggu Lead");

  await setRole(page, "Lead");
  await page.getByRole("link", { name: "Antrean Lead (1)" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antrean Lead");
  await page.locator(".item", { hasText: title }).click();
  await page.getByRole("button", { name: "Pasal Sudah Dibaca" }).click();
  await page.getByRole("button", { name: "Validasi Pasal", exact: true }).click();
  await page.getByRole("button", { name: "Setujui", exact: true }).click();
  await expect(page.getByText("Belum ada kontrol yang dikirim.")).toBeVisible();

  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await expect(page.locator(".overview")).toBeVisible();
  await page.reload();
  const row = page.locator(".item", { hasText: title });
  await expect(row).toContainText("Disetujui");
  await setRole(page, "Konsultan");
  await row.click();
  await expect(page.getByRole("textbox", { name: "Fakta" })).toHaveValue("Saya memeriksa daftar API, 2 item, hasilnya sesuai, pengecualian tidak ada.");
  await page.getByText("Riwayat Perubahan").click();
  await expect(page.locator(".history")).toContainText("Disetujui Lead");
  // A change after approval withdraws it.
  await page.getByRole("textbox", { name: "Fakta" }).fill("Saya memeriksa ulang.");
  await expect(page.locator(".panel-head")).toContainText("Belum selesai");
  expect(id).toMatch(/^[ST]\d\d$/);
});

test("a failed verdict drafts a finding, a conflicting one cannot be sent", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  await fillControl(page);
  const send = page.getByRole("button", { name: "Kirim ke Lead" });
  await expect(send).toBeEnabled();
  await pickAnswer(page, "Putusan", "Tidak memenuhi");
  await expect(page.getByText("Belum ada: putusan yang cocok dengan hasil uji.")).toBeVisible();
  await expect(send).toBeDisabled();
  await pickAnswer(page, "Desain", "Tidak sesuai");
  await expect(page.getByText("Draf temuan dibuat otomatis")).toBeVisible();
  await expect(send).toBeEnabled();
});

test("return, hand-over and questions reach the right person", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  const title = await page.locator("#panel-title").innerText();
  await page.getByRole("button", { name: "Minta Bantuan" }).click();
  await page.getByLabel("Serahkan ke junior, dengan catatan").fill("Tolong cek");
  await page.getByRole("button", { name: "Serahkan", exact: true }).click();
  await expect(page.getByText("Tugas junior.")).toBeVisible();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();

  await setRole(page, "Junior");
  await page.locator(".item", { hasText: title }).click();
  await pickAnswer(page, "Desain", "Sesuai");
  await expect(page.getByRole("button", { name: "Kirim ke Lead" })).toBeDisabled();
  await page.getByRole("button", { name: "Minta Bantuan" }).click();
  await page.getByLabel("Tanya Lead").fill("Bukti mana yang dipakai?");
  await page.getByRole("button", { name: "Kirim Pertanyaan" }).click();
  await expect(page.getByText("Menunggu jawaban Lead.")).toBeVisible();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();

  await setRole(page, "Konsultan");
  await page.locator(".item", { hasText: title }).click();
  await page.getByRole("button", { name: "Batalkan Tugas" }).click();
  await fillControl(page);
  await page.getByRole("button", { name: "Kirim ke Lead" }).click();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();

  await setRole(page, "Lead");
  await page.getByRole("link", { name: /Antrean Lead/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antrean Lead");
  await page.locator(".item", { hasText: "Bukti mana yang dipakai?" }).click();
  await page.getByLabel("Jawaban").fill("Pakai daftar API.");
  await page.getByRole("button", { name: "Kirim Jawaban" }).click();
  await expect(page.getByText("Jawaban Lead:")).toBeVisible();
  await page.getByRole("button", { name: "Kembalikan" }).click();
  await page.getByLabel("Catatan untuk konsultan").fill("Lengkapi fakta");
  await page.getByRole("button", { name: "Kembalikan" }).click();
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await setRole(page, "Konsultan");
  await expect(page.locator(".next")).toContainText("Dikembalikan oleh Lead");
});

test("answers stay when the view changes, and the choice is remembered", async ({ page }) => {
  await openDemo(page, "Contoh BI PJP Tahunan");
  await expect(page.locator(".item")).toHaveCount(65);
  await page.locator(".item").nth(4).click();
  const title = await page.locator("#panel-title").innerText();
  await page.getByRole("textbox", { name: "Fakta" }).fill("Catatan awal");
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.getByRole("button", { name: "Papan" }).click();
  await page.locator(".item", { hasText: title }).click();
  await expect(page.getByRole("textbox", { name: "Fakta" })).toHaveValue("Catatan awal");
  await page.reload();
  await expect(page.locator(".board .item")).toHaveCount(65);
});

test("text typed just before a reload is kept", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  await page.getByRole("textbox", { name: "Fakta" }).fill("Belum sempat disimpan");
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Fakta" })).toHaveValue("Belum sempat disimpan");
});

test("a save cut off by closing the page is finished on the next load, once", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  const facts = page.getByRole("textbox", { name: "Fakta" });
  for (let i = 0; i < 6; i++) {
    await facts.fill(`Isi ke-${i}`);
    if (i % 2) await facts.blur();
    await page.reload();
    await expect(facts).toHaveValue(`Isi ke-${i}`);
  }
  await page.getByText("Riwayat Perubahan").click();
  await expect(page.getByText(/→ Isi ke-5/)).toHaveCount(1);
  expect(await page.evaluate(() => localStorage.getItem("capio-unsaved"))).toBeNull();
});

test("two tabs do not overwrite each other", async ({ page, context }) => {
  await openDemo(page, "Contoh SNAP");
  const other = await context.newPage();
  await other.goto(page.url());
  const [a, b] = ["S01", "S03"].map((id) => (tab: Page) => tab.locator(".item").filter({ has: tab.getByText(id, { exact: true }) }));
  await b(other).click();
  await other.getByRole("textbox", { name: "Fakta" }).fill("Dari tab kedua");
  await other.getByRole("textbox", { name: "Fakta" }).blur();
  await expect(b(page)).toContainText("Belum selesai");
  await a(page).click();
  await page.getByRole("textbox", { name: "Fakta" }).fill("Dari tab pertama");
  await page.getByRole("textbox", { name: "Fakta" }).blur();
  await expect(a(other)).toContainText("Belum selesai");
  await expect(other.getByRole("textbox", { name: "Fakta" })).toHaveValue("Dari tab kedua");
});

test("evidence list: 62 documents, link, repair request", async ({ page }) => {
  await openDemo(page, "Contoh BI PJP Tahunan");
  await stageLink(page, "Dokumen").click();
  await expect(page.locator(".item")).toHaveCount(62);
  await page.locator(".item").last().click();
  const last = page.locator(".side");
  await last.getByPlaceholder("Tempel tautan").fill("javascript:alert(1)");
  await last.getByPlaceholder("Tempel tautan").blur();
  await expect(last.getByText("Tautan harus diawali")).toBeVisible();
  await last.getByPlaceholder("Tempel tautan").fill("https://contoh.example/z");
  await expect(last.locator(".badge")).toHaveText("Perlu dicek");
  await last.getByRole("button", { name: "Minta Perbaikan" }).click();
  await last.getByLabel("Apa yang perlu diperbaiki?").fill("Halaman 2 tidak terbaca");
  await last.getByRole("button", { name: "Simpan" }).click();
  await expect(last.locator(".badge")).toHaveText("Perlu diperbaiki");
});

test("the junior test script can be completed as written", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await expect(page.locator(".next")).toContainText("Dokumen sudah masuk, siap dicek");
  const form = page.locator(".panel-body");
  const cases = [
    { id: "S01", documents: 1, operation: "Ada pengecualian", verdict: "Tidak memenuhi" },
    { id: "S05", documents: 1, operation: "Tidak diuji", verdict: "Bukti belum cukup" },
    { id: "S12", documents: 2, operation: "Berjalan", verdict: "Memenuhi" },
  ];
  for (const c of cases) {
    await page.locator(".item").filter({ has: page.getByText(c.id, { exact: true }) }).click();
    for (let n = 1; n <= c.documents; n++) {
      await form.getByRole("button", { name: /^Terima / }).first().click();
      await expect(form.getByText(/^Dicek /)).toHaveCount(n);
    }
    await pickAnswer(page, "Desain", "Sesuai");
    await pickAnswer(page, "Pelaksanaan", c.operation);
    if (c.id === "S12") {
      await form.getByLabel("Total data").fill("240");
      await form.getByLabel("Dicek", { exact: true }).fill("15");
      await form.getByLabel("Gagal", { exact: true }).fill("0");
      await form.getByLabel("Daftar dari klien sudah lengkap").click();
      await form.getByLabel("Cara memilih sampel").fill("Jarak tetap 16");
      await form.getByLabel("Nomor yang dicek").fill("AK-001 sampai AK-225");
    }
    await form.getByRole("textbox", { name: "Fakta" }).fill("Fakta dari lembar bahan uji.");
    await pickAnswer(page, "Putusan", c.verdict);
    if (c.id === "S05") await form.getByLabel(/^Batasan/).fill("Catatan pelaksanaan CR-07 belum diterima.");
    await page.getByRole("button", { name: "Kirim ke Lead" }).click();
    await page.getByRole("button", { name: "Tutup", exact: true }).click();
  }
  await expect(page.locator(".overview")).toContainText("0 dari 19 disetujui, 3 menunggu Lead");
});

test("an audit started on library 0.5 still opens and saves, with its own texts", async ({ page }) => {
  await openDemo(page, "Contoh BI PJP Tahunan");
  await expect(page.locator(".item", { hasText: "D08" })).toContainText("Batas jaringan");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("capio-audit");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("state", "readwrite");
      const cursor = tx.objectStore("state").openCursor();
      cursor.onsuccess = () => {
        const c = cursor.result;
        if (!c) return;
        if (String(c.key).startsWith("audits/")) c.update({ ...c.value, libraryVersion: "0.5" });
        c.continue();
      };
      tx.oncomplete = () => { open.result.close(); resolve(); };
    };
  }));
  await page.reload();
  const row = page.locator(".item", { hasText: "D08" });
  await expect(row).toContainText("Perimeter jaringan");
  await row.click();
  await pickAnswer(page, "Desain", "Sesuai");
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await expect(row).toContainText("Belum selesai");
});
