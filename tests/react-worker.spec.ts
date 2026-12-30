import { expect, test } from "@playwright/test";
import { build } from "vite";
import type { runExample } from "../src/labs/react/engine/client";

test("isolated JSX worker runs, reports errors and recovers after cancellation", async ({
  page,
}) => {
  // Build only for this test. No lab route or test entry ships in dist.
  const bundle = await build({
    configFile: false,
    publicDir: false,
    logLevel: "error",
    build: {
      write: false,
      rolldownOptions: {
        input: "src/labs/react/engine/client.ts",
        preserveEntrySignatures: "strict",
      },
    },
  });
  if (Array.isArray(bundle) || !("output" in bundle))
    throw new Error("Expected one browser build");
  const files = bundle.output;
  const entry = files.find((file) => file.type === "chunk" && file.isEntry);
  if (!entry) throw new Error("Missing worker client");
  await page.route("**/*", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/")
      return route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>Worker test</title>",
      });
    const file = files.find((asset) => "/" + asset.fileName === path);
    if (!file) return route.abort();
    const source = file.type === "chunk" ? file.code : file.source;
    return route.fulfill({
      contentType: "text/javascript",
      body: typeof source === "string" ? source : Buffer.from(source),
    });
  });
  await page.goto("/");
  const results = await page.evaluate(async (url) => {
    const client: { runExample: typeof runExample } = await import(url);
    const source = "const App=()=> <button onClick={()=>2+3}>Try</button>";
    const controller = new AbortController();
    const pending = client.runExample({ source }, controller.signal);
    controller.abort();
    const cancelled = await pending;
    const rejected = await client.runExample({
      source: 'const App=()=> <p>{fetch("no")}</p>',
    });
    const start = performance.now();
    const completed = await client.runExample({ source, click: 0 });
    return {
      cancelled,
      rejected,
      completed,
      elapsedMs: performance.now() - start,
    };
  }, "/" + entry.fileName);
  expect(results.cancelled).toMatchObject({
    ok: false,
    error: { kind: "cancelled" },
  });
  expect(results.rejected).toMatchObject({
    ok: false,
    error: { kind: "unsupported" },
  });
  expect(results.completed).toMatchObject({
    ok: true,
    root: { tag: "button", children: ["Try"] },
    interaction: { value: 5 },
  });
  console.log("Fresh JSX worker round trip (ms)", results.elapsedMs);
});
