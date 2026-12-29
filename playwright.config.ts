import { defineConfig } from "@playwright/test";
const remote = process.env.RELEASE_URL;
if (
  remote &&
  (!remote.startsWith("https://") ||
    new URL(remote).origin !== remote ||
    !process.env.RELEASE_SHA?.match(/^[a-f0-9]{40}$/))
)
  throw new Error("Supply an HTTPS origin and full RELEASE_SHA");
const baseURL = remote ?? "http://127.0.0.1:4175";
const channel = process.env.LAB_BROWSER ?? "chrome";
export default defineConfig({
  testDir: "tests",
  ...(remote ? { testMatch: "release.spec.ts" } : {}),
  use: {
    baseURL,
    ...(channel === "firefox"
      ? { browserName: "firefox" as const }
      : { channel }),
    colorScheme: "light",
  },
  ...(remote
    ? {}
    : {
        webServer: {
          command: "pnpm preview --host 127.0.0.1 --port 4175 --strictPort",
          url: baseURL,
        },
      }),
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    {
      name: "mobile",
      use: { viewport: { width: 360, height: 800 }, hasTouch: true },
    },
  ],
});
