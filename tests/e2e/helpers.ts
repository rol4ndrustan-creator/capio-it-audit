import { test as base, expect, type Page } from "@playwright/test";

/** Every test fails on a console error or an uncaught exception. */
export const test = base.extend<{ noErrors: void }>({
  noErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await use();
    expect(errors).toEqual([]);
  }, { auto: true }],
});
export { expect };

export async function openDemo(page: Page, name: "Contoh SNAP" | "Contoh BI PJP Tahunan") {
  await page.goto("./");
  await page.getByRole("button", { name }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PT Contoh Pay Indonesia");
  await showAll(page);
}

/** Opens every section of the profile, for tests that do not fill them in order. */
export async function openSteps(page: Page) {
  const closed = page.locator(".step-head[aria-expanded=false]");
  await page.locator(".step").first().waitFor();
  // An answer can add a section a moment later, so look again until none is closed.
  await expect(async () => {
    while (await closed.count()) await closed.first().click({ timeout: 1000 });
    await expect(closed).toHaveCount(0, { timeout: 200 });
  }).toPass({ timeout: 8000 });
}

/** The steps at the top of an audit. Their names also hold the current count. */
export const stageLink = (page: Page, name: "Profil Audit" | "Dokumen" | "Kontrol" | "Temuan" | "QA dan Rilis") =>
  page.getByRole("navigation", { name: "Tahap audit" }).getByRole(name === "QA dan Rilis" ? "link" : "button", { name });

/** The filters and downloads sit in small menus. */
export async function openMenu(page: Page, name: "Filter" | "Unduh") {
  const menu = page.locator(".menu.tool", { has: page.locator("summary", { hasText: name }) });
  await menu.locator("summary").click();
  await expect(menu).toHaveAttribute("open", "");
}

/** Opens every part of the list. It starts with the work to do. */
export async function showAll(page: Page) {
  const button = page.getByRole("button", { name: "Buka Semua" });
  if (await button.isVisible()) await button.click();
}

export async function openTestData(page: Page) {
  await page.getByText("Data untuk Uji Coba", { exact: true }).click();
}

export async function setRole(page: Page, role: "Konsultan" | "Junior" | "Lead" | "QA" | "Penandatangan" | "Klien" | "Admin") {
  await page.locator(".menu:not(.tool) summary").click();
  await page.getByLabel("Peran untuk demo").selectOption(role);
  await expect(page.locator(".menu:not(.tool) summary")).toContainText(role);
  // Switching to or from the client loads another screen, whose menu is already closed.
  await page.locator(".menu:not(.tool)").evaluate((menu: HTMLDetailsElement) => { menu.open = false; });
}

/** Answers one of the three questions of the control form. */
export const pickAnswer = (page: Page, question: "Desain" | "Pelaksanaan" | "Putusan", value: string) => page.locator(".side").getByLabel(new RegExp(`^${question}: `)).selectOption(value);

/** Fills the open control form with a passing result. */
export async function fillControl(page: Page) {
  const form = page.locator(".side .panel-body");
  // Counting does not wait, so the panel has to be there first.
  await form.locator(".evidence").first().waitFor();
  for (const link of await form.getByPlaceholder("Tempel tautan").all()) {
    if (!(await link.inputValue())) { await link.fill("https://contoh.example/berkas"); await link.blur(); }
  }
  const accept = form.getByRole("button", { name: /^Terima / });
  const rows = await form.locator(".evidence").count();
  await expect(async () => expect((await accept.count()) + (await form.getByText(/^Dicek /).count())).toBe(rows)).toPass();
  for (let n = await accept.count(); n > 0; n--) { await accept.first().click(); await expect(accept).toHaveCount(n - 1); }
  await pickAnswer(page, "Desain", "Sesuai");
  await pickAnswer(page, "Pelaksanaan", "Berjalan");
  // The sample fields appear once this answer is saved.
  await expect(form.getByLabel(/^Pelaksanaan: /)).toHaveValue("Berjalan");
  if (await page.getByRole("heading", { name: /^Sampel/ }).isVisible()) {
    await form.getByLabel("Total data").fill("2");
    await form.getByLabel("Dicek", { exact: true }).fill("2");
    await form.getByLabel("Gagal", { exact: true }).fill("0");
    await form.getByLabel("Daftar dari klien sudah lengkap").click();
    await expect(form.getByLabel("Daftar dari klien sudah lengkap")).toBeChecked();
    await form.getByLabel("Cara memilih sampel").fill("Semua item");
    await form.getByLabel("Nomor yang dicek").fill("A, B");
  }
  await form.getByText("Bantu Susun Kalimat").click();
  await form.getByLabel("Apa yang dicek?").fill("daftar API");
  await form.getByLabel("Berapa banyak?").fill("2 item");
  await form.getByLabel("Apa hasilnya?").fill("sesuai");
  await form.getByLabel("Pengecualian, atau tulis tidak ada").fill("tidak ada");
  await form.getByRole("button", { name: "Susun Kalimat" }).click();
  await pickAnswer(page, "Putusan", "Memenuhi");
}
