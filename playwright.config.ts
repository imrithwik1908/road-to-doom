import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "e2e", timeout: 45000, use: { baseURL: "http://localhost:5299" },
  webServer: { command: "npx vite --port 5299", port: 5299, reuseExistingServer: true },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }, { name: "mobile", use: { ...devices["Pixel 7"] } }],
});
