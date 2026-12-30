import { expect, test } from "@playwright/test";
import { build } from "vite";
import type { runExample } from "../src/labs/react/engine/client";

test("JSX worker recovers after cancellation and matches React counter commits", async ({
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
        input: {
          client: "src/labs/react/engine/client.ts",
          trusted: "tests/trusted-counter.ts",
        },
        preserveEntrySignatures: "strict",
      },
    },
  });
  if (Array.isArray(bundle) || !("output" in bundle))
    throw new Error("Expected one browser build");
  const files = bundle.output;
  const entry = files.find(
    (file) => file.type === "chunk" && file.isEntry && file.name === "client",
  );
  const oracle = files.find(
    (file) => file.type === "chunk" && file.isEntry && file.name === "trusted",
  );
  if (!entry || !oracle) throw new Error("Missing worker client");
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
  const results = await page.evaluate(
    async ({ url, fixture }) => {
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
      const elapsedMs = performance.now() - start;
      const {
        measureCounter,
        measureEffects,
      }: typeof import("./trusted-counter") = await import(fixture);
      const comparisons = [];
      for (const functional of [false, true]) {
        const update = functional ? "setCount(n=>n+1);" : "setCount(count+1);";
        const source =
          "function App(){const [count,setCount]=useState(0);return <button onClick={()=>{" +
          update.repeat(3) +
          "}}>{count}</button>}";
        const result = await client.runExample({ source, clicks: [0, 0] });
        if (!result.ok) throw new Error(result.error.message);
        comparisons.push({
          native: measureCounter(functional),
          simulated: result.trace
            .filter((event) => event.phase === "commit")
            .map((event) => event.root.children[0]),
        });
      }
      const effects = await client.runExample({
        source:
          "function App(){const [count,set]=useState(0);useEffect(()=>{document.title='setup:'+count;return ()=>{document.title='cleanup:'+count}},[count]);return <button onClick={()=>set(count+1)}>{count}</button>}",
        clicks: [0, 0],
        unmount: true,
      });
      if (!effects.ok) throw new Error(effects.error.message);
      return {
        effects: effects.trace.flatMap((event) =>
          "title" in event ? [event.title] : [],
        ),
        actual: measureEffects(),
        title: document.title,
        comparisons,
        cancelled,
        rejected,
        completed,
        elapsedMs,
      };
    },
    { url: "/" + entry.fileName, fixture: "/" + oracle.fileName },
  );
  expect(results.actual).toEqual([
    "setup:0",
    "cleanup:0",
    "setup:1",
    "cleanup:1",
    "setup:2",
    "cleanup:2",
  ]);
  expect(results.effects).toEqual(results.actual);
  expect(results.title).toBe("Worker test");
  expect(results.comparisons.map((pair) => pair.native)).toEqual([
    ["0", "1", "2"],
    ["0", "3", "6"],
  ]);
  for (const pair of results.comparisons)
    expect(pair.simulated).toEqual(pair.native);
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
