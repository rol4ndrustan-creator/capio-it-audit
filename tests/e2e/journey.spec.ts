import { expect, fillControl, openDemo, openSteps, setRole, stageLink, test } from "./helpers";

test("one control from start to finish survives a reload", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  const id = await page.locator(".panel-head .muted.small").first().innerText();
  const title = await page.locator("#panel-title").innerText();
  await fillControl(page);
  await page.getByRole("button", { name: "Kirim dan Lanjut" }).click();
  await expect(page.locator("#panel-title")).not.toHaveText(title);
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await expect(page.locator(".overview h2")).toContainText("1 dari");

  await setRole(page, "Lead");
  await page.getByRole("link", { name: "Antrean Lead (1)" }).click();
  await page.locator(".item", { hasText: title }).click();
  await page.getByRole("button", { name: "Pasal Sudah Dibaca" }).click();
  await page.getByRole("button", { name: "Validasi Pasal", exact: true }).click();
  await page.getByRole("button", { name: "Setujui", exact: true }).click();
  await expect(page.getByText("Belum ada kontrol yang dikirim.")).toBeVisible();

  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await expect(page.locator(".overview")).toBeVisible();
  await page.reload();
  const row = page.locator(".item", { hasText: title });
  await expect(row).toContainText("Lengkap");
  await setRole(page, "Konsultan");
  await row.click();
  await expect(page.getByRole("textbox", { name: "Fakta" })).toHaveValue("Saya memeriksa daftar API, 2 item, hasilnya sesuai, pengecualian tidak ada.");
  await page.getByText("Riwayat Perubahan").click();
  await expect(page.locator(".history")).toContainText("Disetujui Lead");
  // A change after approval withdraws it.
  await page.getByRole("textbox", { name: "Fakta" }).fill("Saya memeriksa ulang.");
  await expect(page.locator(".panel-head")).toContainText("Sedang dikerjakan");
  expect(id).toMatch(/^[ST]\d\d$/);
});

test("a failed verdict drafts a finding, a conflicting one cannot be sent", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  await fillControl(page);
  const send = page.getByRole("button", { name: "Kirim dan Lanjut" });
  await expect(send).toBeEnabled();
  await page.getByRole("button", { name: "Tidak memenuhi", exact: true }).click();
  await expect(page.getByText("Belum ada: putusan yang cocok dengan hasil uji.")).toBeVisible();
  await expect(send).toBeDisabled();
  await page.getByRole("button", { name: "Tidak sesuai", exact: true }).click();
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
  await openSteps(page);
  await page.getByRole("button", { name: "Sesuai", exact: true }).click();
  await expect(page.getByRole("button", { name: "Kirim dan Lanjut" })).toBeDisabled();
  await page.getByRole("button", { name: "Minta Bantuan" }).click();
  await page.getByLabel("Tanya Lead").fill("Bukti mana yang dipakai?");
  await page.getByRole("button", { name: "Kirim Pertanyaan" }).click();
  await expect(page.getByText("Menunggu jawaban Lead.")).toBeVisible();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();

  await setRole(page, "Konsultan");
  await page.locator(".item", { hasText: title }).click();
  await page.getByRole("button", { name: "Batalkan Tugas" }).click();
  await fillControl2(page);
  await page.getByRole("button", { name: "Kirim dan Lanjut" }).click();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();

  await setRole(page, "Lead");
  await page.getByRole("link", { name: /Antrean Lead/ }).click();
  await page.locator(".item", { hasText: "Bukti mana yang dipakai?" }).click();
  await page.getByLabel("Jawaban").fill("Pakai daftar API.");
  await page.getByRole("button", { name: "Kirim Jawaban" }).click();
  await expect(page.getByText("Jawaban Lead:")).toBeVisible();
  await page.getByRole("button", { name: "Kembalikan" }).click();
  await page.getByLabel("Catatan untuk konsultan").fill("Lengkapi fakta");
  await page.getByRole("button", { name: "Kembalikan" }).click();
  await page.getByRole("link", { name: "Daftar Periksa" }).click();
  await setRole(page, "Konsultan");
  await expect(page.locator(".overview")).toContainText("Dikembalikan oleh Lead");
});

/** The design was already answered by the junior. */
async function fillControl2(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Sesuai", exact: true }).click();
  await fillControl(page);
}

test("answers stay when the view changes, and the choice is remembered", async ({ page }) => {
  await openDemo(page, "Contoh BI PJP Tahunan");
  await expect(page.locator(".item")).toHaveCount(65);
  await page.locator(".item").nth(4).click();
  const title = await page.locator("#panel-title").innerText();
  await openSteps(page);
  await page.getByRole("textbox", { name: "Fakta" }).fill("Catatan awal");
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await page.getByRole("button", { name: "Ringkas" }).click();
  await page.locator(".item", { hasText: title }).click();
  await expect(page.getByRole("textbox", { name: "Fakta" })).toHaveValue("Catatan awal");
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  await page.reload();
  await expect(page.locator(".compact .item")).toHaveCount(65);
  await expect(page.locator(".tiles button")).toHaveCount(65);
});

test("text typed just before a reload is kept", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  await openSteps(page);
  await page.getByRole("textbox", { name: "Fakta" }).fill("Belum sempat disimpan");
  await page.reload();
  await page.locator(".item").first().click();
  await expect(page.getByRole("textbox", { name: "Fakta" })).toHaveValue("Belum sempat disimpan");
});

test("a save cut off by closing the page is finished on the next load, once", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await page.locator(".item").first().click();
  await openSteps(page);
  const facts = page.getByRole("textbox", { name: "Fakta" });
  for (let i = 0; i < 6; i++) {
    await facts.fill(`Isi ke-${i}`);
    if (i % 2) await facts.blur();
    await page.reload();
    await page.locator(".item").first().click();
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
  await other.locator(".item").nth(1).click();
  await openSteps(other);
  await other.getByRole("textbox", { name: "Fakta" }).fill("Dari tab kedua");
  await other.getByRole("textbox", { name: "Fakta" }).blur();
  await expect(page.locator(".item").nth(1)).toContainText("Sedang dikerjakan");
  await page.locator(".item").first().click();
  await openSteps(page);
  await page.getByRole("textbox", { name: "Fakta" }).fill("Dari tab pertama");
  await page.getByRole("textbox", { name: "Fakta" }).blur();
  await expect(other.locator(".item").first()).toContainText("Sedang dikerjakan");
  await expect(other.getByRole("textbox", { name: "Fakta" })).toHaveValue("Dari tab kedua");
});

test("evidence list: 62 documents, link, repair request", async ({ page }) => {
  await openDemo(page, "Contoh BI PJP Tahunan");
  await stageLink(page, "Bukti").click();
  await expect(page.locator(".document")).toHaveCount(62);
  const last = page.locator(".document").last();
  await last.getByPlaceholder("Tempel tautan").fill("javascript:alert(1)");
  await last.getByPlaceholder("Tempel tautan").blur();
  await expect(last.getByText("Tautan harus diawali")).toBeVisible();
  await last.getByPlaceholder("Tempel tautan").fill("https://contoh.example/z");
  await expect(last.locator(".badge")).toHaveText("Sedang dicek");
  await last.getByRole("button", { name: "Minta Perbaikan" }).click();
  await last.getByLabel("Apa yang perlu diperbaiki?").fill("Halaman 2 tidak terbaca");
  await last.getByRole("button", { name: "Simpan" }).click();
  await expect(last.locator(".badge")).toHaveText("Perlu diperbaiki");
});

test("the junior test script can be completed as written", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  await expect(page.locator(".next")).toContainText("Bukti sudah masuk, siap dicek");
  const form = page.locator(".panel-body");
  const pick = (group: string, name: string) => form.getByRole("group", { name: group, exact: true }).getByRole("button", { name, exact: true }).click();
  const cases = [
    { id: "S01", documents: 1, operation: "Ada pengecualian", verdict: "Tidak memenuhi" },
    { id: "S05", documents: 1, operation: "Tidak diuji", verdict: "Bukti belum cukup" },
    { id: "S12", documents: 2, operation: "Berjalan", verdict: "Memenuhi" },
  ];
  for (const c of cases) {
    await page.locator(".item").filter({ has: page.getByText(c.id, { exact: true }) }).click();
    for (let n = 1; n <= c.documents; n++) {
      await form.getByRole("button", { name: /^Terima / }).first().click();
      await expect(form.getByText(/^Sudah dicek oleh /)).toHaveCount(n);
    }
    await pick("Hasil desain", "Sesuai");
    await pick("Hasil pelaksanaan", c.operation);
    if (c.id === "S12") {
      await form.getByLabel("Jumlah populasi").fill("240");
      await form.getByLabel("Diuji", { exact: true }).fill("15");
      await form.getByLabel("Gagal", { exact: true }).fill("0");
      await form.getByLabel("Populasi sudah dipastikan lengkap").click();
      await form.getByLabel("Cara memilih").fill("Jarak tetap 16");
      await form.getByLabel("ID item").fill("AK-001 sampai AK-225");
    }
    await form.getByRole("textbox", { name: "Fakta" }).fill("Fakta dari lembar bahan uji.");
    await pick("Putusan", c.verdict);
    if (c.id === "S05") await form.getByLabel(/^Batasan/).fill("Catatan pelaksanaan CR-07 belum diterima.");
    await page.getByRole("button", { name: "Kirim dan Lanjut" }).click();
    await page.getByRole("button", { name: "Tutup", exact: true }).click();
  }
  await expect(page.locator(".overview h2")).toContainText("3 dari 19");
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
  await openSteps(page);
  await page.getByRole("group", { name: "Hasil desain" }).getByRole("button", { name: "Sesuai", exact: true }).click();
  await page.getByRole("button", { name: "Tutup", exact: true }).click();
  await expect(row).toContainText("Sedang dikerjakan");
});
