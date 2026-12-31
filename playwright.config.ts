import { defineConfig, devices } from "@playwright/test";

// A port nothing else in this repo uses, so `next dev` on 3000 can keep running.
const port = Number(process.env.E2E_PORT ?? 4517);
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  expect: {
    toHaveScreenshot: { animations: "disabled", caret: "hide" },
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // The mixer runs FFmpeg in the browser, and Safari's engine lacks APIs Chrome has.
    { name: "webkit", use: { ...devices["iPhone 15"] }, testMatch: /audio-mixer/ },
  ],
  webServer: {
    command: `npm run build && npm start -- -p ${port}`,
    url: baseURL,
    // Each worktree serves its own build: reusing a server already on the port would test another checkout.
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
