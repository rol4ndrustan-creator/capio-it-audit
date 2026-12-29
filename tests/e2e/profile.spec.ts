import raw from "../../data/audit-library.json";
import { expect, openSteps, setRole, test } from "./helpers";

const label = new Map(raw.profile_questions.map((q) => [q.key, q]));

for (const g of raw.golden_tests)
  test(`profile gives the right scope: ${g.name}`, async ({ page }) => {
    await page.goto("./");
    await page.getByRole("button", { name: "Audit Baru" }).click();
  await openSteps(page);
    for (const q of raw.profile_questions) {
      const value = (g.profile as Record<string, string | undefined>)[q.key];
      if (!value || label.get(q.key)!.answered_by === "lead") continue;
      await openSteps(page);
      if (q.options!.length > 4) await page.getByRole("combobox", { name: q.question, exact: true }).selectOption(value);
      else await page.getByRole("group", { name: q.question, exact: true }).getByRole("button", { name: value, exact: true }).click();
    }
    await expect(page.getByText(`Audit ini punya ${g.active_controls.length} kontrol dan ${g.requested_evidence_count} dokumen.`)).toBeVisible();
  });

test("scope approval needs the known gaps to be checked, and testing stays locked until then", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Audit Baru" }).click();
  await openSteps(page);
  await page.getByRole("combobox", { name: "Jenis audit", exact: true }).selectOption("SNAP saja");
  await setRole(page, "Lead");
  const scope = page.getByRole("group", { name: "Lingkup dan kriteria disetujui?" }).getByRole("button", { name: "Ya" });
  await expect(scope).toBeDisabled();
  await expect(page.getByText("Pedoman Rekomendasi ASPI v1.1.0")).toBeVisible();
  await page.getByLabel(/Sudah saya periksa/).click();
  await expect(scope).toBeEnabled();
  await page.getByRole("link", { name: "Buka Daftar Periksa" }).click();
  await expect(page.getByText("Pengujian terkunci.")).toBeVisible();
});
