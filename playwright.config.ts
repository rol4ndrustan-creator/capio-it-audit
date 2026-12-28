import { defineConfig } from "@playwright/test";

const PORT = 3100;
/** Runs against the production build: run "npm run build" first. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: true,
  timeout: 30_000,
  workers: 3,
  expect: { timeout: 5_000 },
  use: { actionTimeout: 5_000, baseURL: `http://localhost:${PORT}`, viewport: { width: 1440, height: 900 } },
  webServer: { command: "npm start", port: PORT, env: { PORT: String(PORT), HOSTNAME: "localhost" }, reuseExistingServer: false },
});
