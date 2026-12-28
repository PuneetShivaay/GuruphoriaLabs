import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4175";
export default defineConfig({
  testDir: "tests",
  use: { baseURL, channel: "chrome", colorScheme: "light" },
  webServer: {
    command: "pnpm preview --host 127.0.0.1 --port 4175 --strictPort",
    url: baseURL,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    {
      name: "mobile",
      use: { viewport: { width: 360, height: 800 }, hasTouch: true },
    },
  ],
});
