// The demo's own tests, in a real browser. `pnpm test:demo` builds the site and runs them on port 8576.
import { SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";
import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.TEST_PORT ?? 8576);
// CHROMIUM names a browser that is already installed
const chrome = {
  ...devices["Desktop Chrome"],
  launchOptions: { args: [...SOFTWARE_GL_ARGS], executablePath: process.env.CHROMIUM || undefined },
};

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.demo.ts",
  forbidOnly: true,
  workers: process.env.CI ? 1 : 2,
  timeout: 90_000,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}`, reducedMotion: "reduce", locale: "en-US" },
  webServer: {
    command: `vite preview --port ${port} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
  },
  projects: [
    { name: "desk", use: { ...chrome, viewport: { width: 1280, height: 900 } } },
    {
      name: "phone",
      use: { ...chrome, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
      testIgnore: "*freeze*",
    },
  ],
});
