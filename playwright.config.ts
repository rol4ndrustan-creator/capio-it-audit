import { defineConfig } from "@playwright/test";

const PORT = 3100;
/** Set to test a site that already runs, such as the public demo. Must end with a slash. */
const site = process.env.SITE_URL;
/** Without SITE_URL this runs the production build: run "npm run build" first. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: true,
  timeout: 30_000,
  workers: 3,
  expect: { timeout: 5_000 },
  use: { actionTimeout: 5_000, baseURL: site ?? `http://localhost:${PORT}/`, viewport: { width: 1440, height: 900 } },
  webServer: site ? undefined : { command: "npm start", port: PORT, env: { PORT: String(PORT), HOSTNAME: "localhost" }, reuseExistingServer: false },
});
