import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openDemo, pickAnswer, setRole, stageLink, test, openTestData } from "./helpers";

async function accessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
}
const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

for (const width of [1440, 768, 390, 375])
  test(`checklist and control at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./");
    await fits(page);
    await accessible(page);
    await openDemo(page, "Contoh SNAP");
    await fits(page);
    await accessible(page);
    await page.locator(".item").first().click();
    await accessible(page);
    await pickAnswer(page, "Pelaksanaan", "Berjalan");
    await expect(page.getByLabel("Total data").or(page.getByLabel(/^Pelaksanaan: /)).first()).toBeVisible();
    await fits(page);
    expect(await page.locator(".side .panel-body").evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
    await accessible(page);
  });

test("board, documents, profile and Lead queue are accessible", async ({ page }) => {
  await openDemo(page, "Contoh BI PJP Tahunan");
  await stageLink(page, "Dokumen").click();
  await accessible(page);
  await page.locator(".item").first().click();
  await accessible(page);
  await stageLink(page, "Profil Audit").click();
  await accessible(page);
  await page.keyboard.press("Escape");
  await stageLink(page, "Kontrol").click();
  await page.getByRole("button", { name: "Papan" }).click();
  await accessible(page);
  await setRole(page, "Lead");
  await page.getByRole("link", { name: /Antrean Lead/ }).click();
  await accessible(page);
});

for (const width of [1440, 390])
  test(`findings, release, portal and calendar at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./");
    await openTestData(page);
    await page.getByRole("button", { name: "Muat Data Uji" }).click();
    await page.locator(".item", { hasText: "U13" }).click();
    await stageLink(page, "Temuan").click();
    const id = new URL(page.url()).searchParams.get("id");
    await fits(page);
    await accessible(page);
    await page.locator(".item").first().click();
    await accessible(page);
    await page.goto(`./audit/rilis?id=${id}`);
    await expect(page.getByRole("heading", { name: "Tiga Keputusan" })).toBeVisible();
    await fits(page);
    await accessible(page);
    await setRole(page, "Klien");
    await expect(page.getByText(/^Portal Klien · /)).toBeVisible();
    await fits(page);
    await accessible(page);
    await page.locator(".item").first().click();
    await fits(page);
    await accessible(page);
    await page.getByRole("button", { name: "Tutup", exact: true }).click();
    await setRole(page, "Admin");
    await page.goto("./kalender");
    await expect(page.locator(".document")).toHaveCount(16);
    await fits(page);
    await accessible(page);
  });

test("keyboard: open, move and close a control", async ({ page }) => {
  await openDemo(page, "Contoh SNAP");
  const first = page.locator(".item").first();
  await first.focus();
  await page.keyboard.press("Enter");
  const title = await page.locator("#panel-title").innerText();
  await page.keyboard.press("Alt+ArrowDown");
  await expect(page.locator("#panel-title")).not.toHaveText(title);
  await page.keyboard.press("Escape");
  await expect(page.locator(".side")).toHaveCount(0);
  await expect(first).toBeFocused();
});
