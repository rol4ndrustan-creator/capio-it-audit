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

/** Opens every step of the form or the profile, for tests that do not fill them in order. */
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
export const stageLink = (page: Page, name: "Profil Audit" | "Bukti" | "Kontrol" | "Temuan" | "QA dan Rilis") =>
  page.getByRole("navigation", { name: "Tahap audit" }).getByRole(name === "QA dan Rilis" ? "link" : "button", { name });

/** The filters and downloads sit in small menus in the comfortable view. */
export async function openMenu(page: Page, name: "Filter" | "Unduh") {
  const menu = page.locator(".menu.tool", { has: page.locator("summary", { hasText: name }) });
  await menu.locator("summary").click();
  await expect(menu).toHaveAttribute("open", "");
}

/** Opens every session of the checklist. The comfortable view starts with one. */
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

/** Fills the open control form with a passing result. */
export async function fillControl(page: Page) {
  const form = page.locator(".panel-body");
  for (const link of await form.getByPlaceholder("Tempel tautan").all()) {
    if (!(await link.inputValue())) { await link.fill("https://contoh.example/berkas"); await link.blur(); }
  }
  const accept = form.getByRole("button", { name: /^Terima / });
  const rows = await form.locator(".evidence").count();
  await expect(async () => expect((await accept.count()) + (await form.getByText(/^Sudah dicek oleh /).count())).toBe(rows)).toPass();
  for (let n = await accept.count(); n > 0; n--) { await accept.first().click(); await expect(accept).toHaveCount(n - 1); }
  await form.getByRole("button", { name: "Sesuai", exact: true }).click();
  const works = form.getByRole("button", { name: "Berjalan", exact: true });
  await works.click();
  // The sample fields appear once this answer is saved.
  await expect(works).toHaveAttribute("aria-pressed", "true");
  if (await page.getByRole("heading", { name: "Sampel" }).isVisible()) {
    await form.getByLabel("Jumlah populasi").fill("2");
    await form.getByLabel("Diuji", { exact: true }).fill("2");
    await form.getByLabel("Gagal", { exact: true }).fill("0");
    await form.getByLabel("Populasi sudah dipastikan lengkap").click();
    await expect(form.getByLabel("Populasi sudah dipastikan lengkap")).toBeChecked();
    await form.getByLabel("Cara memilih").fill("Semua item");
    await form.getByLabel("ID item").fill("A, B");
  }
  await form.getByLabel("Apa yang diperiksa").fill("daftar API");
  await form.getByLabel("Jumlah", { exact: true }).fill("2 item");
  await form.getByLabel("Hasilnya").fill("sesuai");
  await form.getByLabel("Pengecualian (atau tidak ada)").fill("tidak ada");
  await form.getByRole("button", { name: "Susun Kalimat" }).click();
  await form.getByRole("button", { name: "Memenuhi", exact: true }).click();
}
