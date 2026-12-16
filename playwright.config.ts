import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3376";

export default defineConfig({
  testDir: "./tests",
  timeout: 45000,
  workers: 2,
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL, reducedMotion: "reduce", screenshot: "only-on-failure",
    launchOptions: { executablePath: process.env.VH_CHROMIUM }
  },
  webServer: [
    { command: "node tests/receiver.mjs", url: "http://127.0.0.1:3377" },
    {
      command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3376",
      url: baseURL,
      env: { VISTA_HUB_LEAD_WEBHOOK_URL: "http://127.0.0.1:3377", VISTA_HUB_LEAD_TOKEN: "test-only" }
    }
  ]
});
