import { test, expect, type Page } from "@playwright/test";
import { createServer, type ViteDevServer } from "vite";
import { previewPath } from "../src/labs/react/lesson/batching";

// Exercise the development-only route without exposing it in a production build.
let server: ViteDevServer;
test.beforeAll(async () => {
  server = await createServer({
    logLevel: "error",
    cacheDir: "node_modules/.vite-react-preview-" + test.info().project.name,
    server: { host: "127.0.0.1", port: 0, hmr: false },
  });
  await server.listen();
});
test.afterAll(async () => {
  await server?.close();
});
async function openLesson(page: Page) {
  await page.goto(new URL(previewPath, server.resolvedUrls!.local[0]!).href);
  await expect(page.getByRole("slider")).toHaveAttribute("max", "10", {
    timeout: 15000,
  });
}
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("snapshot and queue replay independently of the committed counter", async ({
  page,
}) => {
  await openLesson(page);
  const slider = page.getByRole("slider");
  const counter = button(page, "Click counter");
  await expect(counter).toHaveText("0");
  await counter.click();
  await expect(slider).toHaveValue("2");
  await page.locator(".transport .play").click();
  await slider.fill("5");
  await expect(page.locator(".update-stack li")).toHaveCount(3);
  await expect(page.locator(".up-next")).toContainText("setCount(count + 1)");
  await slider.fill("9");
  await expect(counter).toHaveText("0");
  await page.locator(".batch-tree summary").click();
  await expect(page.locator(".batch-tree")).toContainText("count = 1");
  await expect(page.locator(".batch-tree")).toContainText("Committed text · 0");
  await slider.press("End");
  await expect(counter).toHaveText("1");
  await button(page, "Functional").click();
  await expect(slider).toHaveValue("1");
  await slider.press("End");
  await expect(counter).toHaveText("3");
  await counter.click();
  await expect(slider).toHaveAttribute("max", "19");
  await slider.press("End");
  await expect(counter).toHaveText("6");
  await slider.fill("9");
  await expect(counter).toHaveText("0");
  await expect(page.locator(".batch-map")).toContainText("2 → 3");
  await page
    .getByRole("combobox", { name: "Language" })
    .selectOption("hi-Latn");
  await expect(page.locator(".guide")).toContainText("Dobara render");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("prediction hides output on entry and retry, including after switching modes", async ({
  page,
}) => {
  await openLesson(page);
  await button(page, "Predict").click();
  await expect(button(page, "3")).toBeVisible();
  await expect(
    page.locator(".batch-map, .up-next, .batch-preview, .transport"),
  ).toHaveCount(0);
  await button(page, "3").click();
  await expect(page.locator(".batch-feedback")).toContainText("Result: 1");
  await button(page, "Try again").click();
  await button(page, "Learn").click();
  await button(page, "Predict").click();
  await expect(button(page, "1")).toBeVisible();
  await expect(page.locator(".batch-preview")).toHaveCount(0);
  await button(page, "1").click();
  await expect(page.locator(".batch-feedback")).toContainText("Correct!");
});

test("experiment updates the real worker, keeps edits and recovers from errors", async ({
  page,
}) => {
  await openLesson(page);
  await button(page, "Functional").click();
  await button(page, "Experiment").click();
  await button(page, "4").click();
  const slider = page.getByRole("slider");
  await expect(slider).toHaveAttribute("max", "12");
  await slider.press("End");
  await expect(button(page, "Click counter")).toHaveText("4");
  const editor = page.locator(".cm-content");
  await editor.press("Control+End");
  await page.keyboard.insertText(" // unsaved");
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Restore code").click();
  await expect(editor).not.toContainText("unsaved");
  const source = await editor.innerText();
  await editor.press("Control+a");
  await page.keyboard.insertText(source.replaceAll("n + 1", "n + 2"));
  await expect(slider).toBeDisabled();
  await button(page, "Run").click();
  await expect(slider).toBeEnabled();
  await slider.press("End");
  await expect(button(page, "Click counter")).toHaveText("8");
  await editor.press("Control+a");
  await page.keyboard.insertText("function App( {");
  await button(page, "Run").click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(editor).toContainText("function App(");
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Restore code").click();
  await expect(slider).toBeEnabled();
  await expect(editor).toContainText("n + 1");
});
test("production keeps React preview unavailable", async ({ page }) => {
  await page.goto(previewPath);
  await expect(page.locator(".batching")).toHaveCount(0);
  await expect(page.locator("main h1")).toBeVisible();
});

test("effects preview compares cleanup, memo, dependencies and strict replay without browser resources", async ({
  page,
}) => {
  const path = "/preview/react/effects";
  await page.goto(new URL(path, server.resolvedUrls!.local[0]!).href);
  const title = "React Lab · GuruphoriaLabs";
  const slider = page.getByRole("slider");
  const state = page.locator(".effect-state b");
  const status = page.getByRole("status");
  await expect(slider).toHaveAttribute("max", "5", { timeout: 15000 });
  await expect(page).toHaveTitle(title);
  await slider.fill("2");
  await expect(state).toHaveText(["Closed 0", "0"]);
  await expect(status).toContainText("Old deps [0]");
  await slider.fill("3");
  await expect(state).toHaveText(["Count 1", "1"]);
  await slider.press("End");
  await expect(state).toHaveText(["Closed 1", "0"]);
  await slider.press("Home");
  await expect(state).toHaveText(["Count 0", "1"]);
  await page.getByLabel("Dependencies").selectOption("once");
  await expect(slider).toHaveAttribute("max", "4");
  await slider.press("End");
  await expect(state).toHaveText(["Closed 0", "0"]);
  await page.getByLabel("Dependencies").selectOption("always");
  await expect(slider).toHaveAttribute("max", "6");
  await page.getByLabel("React.memo").check();
  await expect(page.locator(".effect-path")).toContainText("memo");
  await page.getByLabel("Strict Mode").check();
  await expect(slider).toHaveAttribute("max", "7");
  await page.getByLabel("Cleanup", { exact: true }).uncheck();
  await expect(slider).toHaveAttribute("max", "4");
  await slider.press("End");
  await expect(status).toContainText("Missing cleanup");
  await expect(state).toHaveText(["Count 1", "3"]);
  await expect(page).toHaveTitle(title);
  await page
    .getByRole("combobox", { name: "Language" })
    .selectOption("hi-Latn");
  await expect(status).toContainText("Cleanup nahi hai");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto(path);
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator(".effects-preview")).toHaveCount(0);
});

test("foundation path separates props from commits and hides predictions", async ({
  page,
}) => {
  await page.goto(
    new URL("/preview/react/fundamentals/jsx", server.resolvedUrls!.local[0]!)
      .href,
  );
  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled({ timeout: 15000 });
  await slider.press("End");
  await expect(page.locator(".batch-preview")).toContainText("Hello, Asha!");
  await page.locator(".batch-note a").click();
  await expect(slider).toBeEnabled();
  await expect(page.locator("h1")).toContainText("Props and component tree");
  await page
    .locator(".batch-navigation")
    .getByRole("button", { name: "Next" })
    .click();
  await expect(page.locator(".render-flow")).toContainText("score = 8");
  await expect(page.locator("output").last()).toHaveText("—");
  await button(page, "Predict").click();
  await button(page, "Mistake").click();
  await expect(page.locator(".render-flow")).toHaveCount(0);
  await button(page, "Riya Score:").click();
  await expect(page.locator(".batch-feedback")).toContainText("Correct!");
  await button(page, "See corrected code").click();
  await expect(slider).toBeEnabled();
  await slider.press("End");
  await expect(page.locator(".batch-preview")).toContainText("Riya Score: 8");
  await expect(page.locator(".path-heading strong")).toHaveText("2 / 10");
});

test("counter and like button replay and preserve edited practice code", async ({
  page,
}) => {
  await page.goto(
    new URL(
      "/preview/react/state-and-events/variables",
      server.resolvedUrls!.local[0]!,
    ).href,
  );
  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled({ timeout: 15000 });
  await slider.press("End");
  await expect(page.locator(".batch-preview")).toContainText(
    "Local 0 / State 2",
  );
  await slider.press("ArrowLeft");
  await expect(page.locator(".batch-preview")).toContainText(
    "Local 0 / State 1",
  );
  await page.locator(".batch-note a").click();
  await expect(page.locator("h1")).toContainText("Events and snapshots");
  await button(page, "Practice").click();
  await button(page, "Experiment").click();
  await expect(slider).toBeEnabled();
  const editor = page.locator(".cm-content");
  const source = await editor.innerText();
  await editor.press("Control+a");
  await page.keyboard.insertText(source.replace("likes + 2", "likes + 3"));
  await button(page, "Learn").click();
  await button(page, "Experiment").click();
  await expect(editor).toContainText("likes + 3");
  await button(page, "Run").click();
  await expect(slider).toBeEnabled();
  await slider.press("End");
  await expect(page.locator(".batch-preview")).toContainText(
    "Likes 7 / Before 4",
  );
  await editor.press("Control+a");
  await page.keyboard.insertText("function App(");
  await button(page, "Run").click();
  await expect(page.getByRole("alert")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Restore code").click();
  await expect(slider).toBeEnabled();
  await slider.press("End");
  await expect(page.locator(".batch-preview")).toContainText(
    "Likes 6 / Before 4",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("mixed batching, cart identity, memo and shared temperature", async ({
  page,
}) => {
  await openLesson(page);
  const slider = page.getByRole("slider");
  async function finish() {
    await expect(slider).toBeEnabled();
    await slider.press("End");
  }
  await button(page, "Mixed").click();
  await finish();
  await expect(button(page, "Click counter")).toHaveText("2");
  await page.locator(".batch-note a").click();
  await expect(page.locator("h1")).toContainText("Objects and arrays");
  await button(page, "Mistake").click();
  await finish();
  await expect(page.locator(".guide")).toContainText("cart reference");
  await button(page, "See corrected code").click();
  await finish();
  await expect(page.locator(".render-flow")).toContainText("cart = B");
  await page.locator(".batch-note a").click();
  await expect(page.locator("h1")).toContainText("Parent and child renders");
  await button(page, "Mistake").click();
  await finish();
  await expect(page.locator(".trace-detail")).toContainText("1 memo skips");
  await page.locator(".batch-note a").click();
  await expect(page.locator("h1")).toContainText("Lifting state");
  await finish();
  const fahrenheit = page.getByLabel("Fahrenheit", { exact: true });
  const celsius = page.getByLabel("Celsius", { exact: true });
  await expect(fahrenheit).toHaveValue("50");
  await fahrenheit.fill("212");
  await expect(celsius).toHaveValue("100");
  await celsius.fill("-40");
  await expect(fahrenheit).toHaveValue("-40");
  await button(page, "Predict").click();
  await expect(fahrenheit).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("effects separate committed UI, virtual title, stale dependencies and timer cleanup", async ({
  page,
}) => {
  await page.goto(
    new URL(
      "/preview/react/effects/dependencies",
      server.resolvedUrls!.local[0]!,
    ).href,
  );
  const slider = page.getByRole("slider");
  const resource = page.locator(".render-flow .batch-column").last();
  async function end() {
    await expect(slider).toBeEnabled({ timeout: 15000 });
    await slider.press("End");
  }
  await end();
  const browserTitle = await page.title();
  await expect(resource).toContainText("Count 1");
  await slider.press("ArrowLeft");
  await expect(page.locator(".batch-preview")).toContainText("Count 1");
  await expect(resource).toContainText("Count 0");
  await button(page, "Predict").click();
  await button(page, "Mistake").click();
  await expect(page.locator(".render-flow")).toHaveCount(0);
  await button(page, "Count 0").click();
  await expect(page.locator(".batch-feedback")).toContainText("Correct!");
  await expect(page.locator(".guide")).toContainText("SKIP");
  expect(await page.title()).toBe(browserTitle);
  await page.locator(".batch-note a").click();
  await expect(page.locator("h1")).toContainText("Cleanup");
  await end();
  await expect(resource).toContainText("Active · 0");
  await expect(page.locator(".batch-preview")).toContainText("Unmounted");
  await slider.press("ArrowLeft");
  await expect(resource).toContainText("#2 · 500 ms");
  await button(page, "Mistake").click();
  await end();
  await expect(resource).toContainText("Active · 2");
  await page
    .getByRole("combobox", { name: "Language" })
    .selectOption("hi-Latn");
  await expect(resource).toContainText("Chalu · 2");
  await expect(page.locator(".guide")).toContainText("Component hatao");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("ten lessons connect through path, topic, prerequisite and JS links", async ({
  page,
}) => {
  await page.goto(
    new URL("/preview/react/fundamentals/jsx", server.resolvedUrls!.local[0]!)
      .href,
  );
  await expect(page.locator(".course-topics")).toBeVisible({ timeout: 15000 });
  for (let id = 1; id <= 10; id++) {
    await expect(page.locator(".trail")).toContainText(
      "Lesson " + String(id).padStart(2, "0"),
    );
    await expect(
      page.locator(".learning-path [aria-current=page]"),
    ).toHaveAttribute("href", new URL(page.url()).pathname);
    if (id < 10) await page.locator(".batch-note a").click();
  }
  await page.locator(".course-topics summary").click();
  await expect(
    page.getByText("Recommended first · Dependencies"),
  ).toHaveAttribute("href", "/preview/react/effects/dependencies");
  await expect(page.getByText("JavaScript · Timers")).toHaveAttribute(
    "href",
    "/labs/javascript/event-loop/zero-delay-timers",
  );
  await page.locator(".course-topics select").selectOption("3");
  await expect(page.locator("h1")).toContainText("Variables and state");
  await expect(page.locator(".course-topics a").last()).toHaveAttribute(
    "href",
    "/labs/javascript/call-stack/basic-execution",
  );
});

test("module scores and interview confidence are independent of lesson completion", async ({
  page,
}) => {
  await page.goto(
    new URL("/preview/react/fundamentals/jsx", server.resolvedUrls!.local[0]!)
      .href,
  );
  const panel = page.locator(".course-review");
  await page
    .locator(".lesson-prompts summary")
    .filter({ hasText: "Interview" })
    .click();
  const rating = button(page, "I can explain this");
  expect(
    await rating.evaluate((element) => {
      const { width, height } = element.getBoundingClientRect();
      return width > height;
    }),
  ).toBe(true);
  await rating.click();
  await expect(panel).toContainText("Interviews ready · 1/10");
  await panel.locator("summary").click();
  for (const sequence of [
    ["Render", "DOM", "Tara", "7+2", "total"],
    ["Commit", "Props", "name", "9", "score"],
  ]) {
    for (const option of sequence)
      await panel.getByRole("button", { name: option, exact: true }).click();
    await expect(panel.locator("ol li")).toHaveCount(5);
    if (sequence[0] === "Render") {
      await expect(panel).toContainText("First 0/5");
      await button(page, "Retake assessment").click();
      await expect(panel.locator("ol")).toHaveCount(0);
    }
  }
  await expect(panel).toContainText("First 0/5 · Latest 5/5");
  await expect(page.locator(".path-heading strong")).toHaveText("0 / 10");
  await page.locator(".batch-note a").click();
  await expect(page.locator("h1")).toContainText("Props and component tree");
  await panel.locator("summary").click();
  await expect(panel).toContainText("First 0/5 · Latest 5/5");
});
test("prediction retries hide prior results and keep the first attempt", async ({
  page,
}) => {
  await page.goto(
    new URL("/preview/react/fundamentals/jsx", server.resolvedUrls!.local[0]!)
      .href,
  );
  await button(page, "Predict").click();
  await button(page, "Practice").click();
  const check = button(page, "Check answer");
  await expect(check).toBeDisabled();
  for (const option of ["App", "Commit", "Welcome"])
    await button(page, option).click();
  await check.click();
  await expect(page.locator(".batch-feedback")).toContainText(
    "First mismatch · Commit → Welcome",
  );
  await button(page, "Replay steps").click();
  await expect(page.locator(".transport .play")).toHaveText("Pause");
  await button(page, "Try again").click();
  await expect(
    page.locator(
      ".render-flow,.transport,.course-review,.batch-feedback,.lesson-prompts",
    ),
  ).toHaveCount(0);
  for (const option of ["App", "Welcome", "Commit"])
    await button(page, option).click();
  await check.click();
  await expect(page.locator(".batch-feedback")).toContainText("Correct!");
  await button(page, "Learn").click();
  await expect(page.locator(".course-review")).toContainText(
    "First try 0/1 · Latest 1/1 · Retries 1",
  );
});
test("typed, multiple and boolean predictions use the practice example", async ({
  page,
}) => {
  await page.goto(
    new URL(
      "/preview/react/state-and-events/variables",
      server.resolvedUrls!.local[0]!,
    ).href,
  );
  for (const id of ["3", "4", "7"]) {
    if (id !== "3") {
      await page.locator(".course-topics summary").click();
      await page.locator(".course-topics select").selectOption(id);
      await expect(page.locator(".trail")).toContainText("Lesson 0" + id);
    }
    await button(page, "Predict").click();
    await button(page, "Practice").click();
    if (id === "3") await page.getByLabel("Your prediction").fill("4");
    if (id === "4") {
      await button(page, "Before 4").click();
      await button(page, "Likes 6").click();
    }
    await button(page, id === "7" ? "True" : "Check answer").click();
    await expect(page.locator(".batch-feedback")).toContainText("Correct!");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

async function replaceReactSource(page: Page, source: string) {
  await page.locator(".cm-content").press("ControlOrMeta+a");
  await page.keyboard.insertText(source);
}
test("manual and debounced experiments compare outputs and recover the last good edit", async ({
  page,
}) => {
  await page.goto(
    new URL("/preview/react/fundamentals/jsx", server.resolvedUrls!.local[0]!)
      .href,
  );
  await button(page, "Experiment").click();
  const editor = page.locator(".cm-content");
  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled();
  const original = await editor.innerText();
  const auto = page.getByRole("checkbox", { name: "Auto-run" });
  await expect(auto).not.toBeChecked();
  await replaceReactSource(page, original.replaceAll("Asha", "Isha"));
  await expect(slider).toBeDisabled();
  await button(page, "Compare with original").click();
  const comparison = page.locator(".experiment-comparison p");
  await expect(comparison.first()).toContainText("Hello, Asha!");
  await expect(comparison.last()).toContainText("Waiting for run");
  await button(page, "Run").click();
  await expect(comparison.last()).toContainText("Hello, Isha!");
  await auto.check();
  await replaceReactSource(page, original.replaceAll("Asha", "Dev"));
  await expect(slider).toBeDisabled();
  await expect(comparison.last()).toContainText("Hello, Dev!");
  await expect(slider).toHaveValue("0");
  await expect(page.locator(".transport .play")).toHaveText("Play");
  await replaceReactSource(
    page,
    "function App() { return <p>{fetch('x')}</p> }",
  );
  await expect(page.getByRole("alert")).toContainText("Line 1");
  await expect(comparison.last()).not.toContainText("Hello, Dev!");
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Recover working code").click();
  await expect(editor).toContainText("Dev");
  await expect(comparison.last()).toContainText("Hello, Dev!");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("named experiments preserve click replay and versions across reloads", async ({
  page,
}) => {
  await openLesson(page);
  await button(page, "Experiment").click();
  await button(page, "Functional").click();
  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled();
  await slider.press("End");
  await button(page, "Click counter").click();
  await expect(slider).toHaveAttribute("max", "19");
  const source = await page.locator(".cm-content").innerText();
  await replaceReactSource(page, source.replaceAll("n + 1", "n + 2"));
  await button(page, "Run").click();
  await expect(slider).toHaveAttribute("max", "19");
  await button(page, "Compare with original").click();
  const outputs = page.locator(".experiment-comparison p");
  await expect(outputs.first()).toContainText(/^6/);
  await expect(outputs.last()).toContainText(/^12/);
  await page.locator(".experiment-library summary").click();
  await page.getByLabel("Experiment name").fill("Two clicks");
  await page.getByLabel("Private note").fill("double steps");
  await button(page, "Save version").click();
  await expect(page.getByText("Version saved locally")).toBeVisible();
  await button(page, "Save version").click();
  await expect(page.locator(".experiment-library li")).toHaveCount(2);
  await page.reload();
  await button(page, "Experiment").click();
  await page.locator(".experiment-library summary").click();
  await expect(page.locator(".experiment-library li")).toHaveCount(0);
  await button(page, "Functional").click();
  await page.locator(".experiment-library summary").click();
  await expect(page.locator(".experiment-library li")).toHaveCount(2);
  await page.getByLabel("Search versions").fill("unrelated");
  await expect(page.locator(".experiment-library li")).toHaveCount(0);
  await page.getByLabel("Search versions").fill("double");
  await button(page, "Load version").first().click();
  await expect(slider).toHaveAttribute("max", "19");
  await slider.press("End");
  await expect(button(page, "Click counter")).toHaveText("12");
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Delete").first().click();
  await expect(page.locator(".experiment-library li")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("adding the experiments table preserves an existing JavaScript guest profile", async ({
  page,
}) => {
  const origin = server.resolvedUrls!.local[0]!;
  const seed = new URL("/seed-v1", origin).href;
  await page.route(seed, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<main>Migration fixture</main>",
    }),
  );
  await page.goto(seed);
  const profile = {
    id: "guest",
    revision: 7,
    history: {
      completed: [],
      drafts: [],
      marks: [],
      saves: [],
      attempts: [],
      tour: false,
    },
  };
  await page.evaluate(
    (row) =>
      new Promise<void>((resolve, reject) => {
        // Dexie multiplies logical versions by ten in native IndexedDB.
        const request = indexedDB.open("GuruphoriaLabs", 10);
        request.onupgradeneeded = () =>
          request.result
            .createObjectStore("profiles", { keyPath: "id" })
            .add(row);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          request.result.close();
          resolve();
        };
      }),
    profile,
  );
  await openLesson(page);
  await button(page, "Experiment").click();
  await page.locator(".experiment-library summary").click();
  await page.getByLabel("Experiment name").fill("Migration");
  await button(page, "Save version").click();
  await expect(page.locator(".experiment-library li")).toHaveCount(1);
  const stored = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open("GuruphoriaLabs");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const read = request.result
            .transaction("profiles")
            .objectStore("profiles")
            .get("guest");
          read.onsuccess = () => {
            request.result.close();
            resolve(read.result);
          };
          read.onerror = () => reject(read.error);
        };
      }),
  );
  expect(stored).toEqual(profile);
});
test("blocked storage keeps the experiment editor usable", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new Error("Blocked");
      },
    }),
  );
  await openLesson(page);
  await button(page, "Experiment").click();
  await page.locator(".experiment-library summary").click();
  await expect(page.locator(".experiment-library")).toContainText(
    "Storage unavailable",
  );
  await expect(page.getByRole("slider")).toBeEnabled();
});

test("React teaching pauses the learner and isolates edits, progress and reveals", async ({
  page,
}) => {
  await openLesson(page);
  await button(page, "Experiment").click();
  await button(page, "Functional").click();
  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled();
  const source = await page.locator(".cm-content").innerText();
  await replaceReactSource(page, source.replaceAll("n + 1", "n + 4"));
  await button(page, "Run").click();
  await expect(slider).toBeEnabled();
  await slider.fill("3");
  await page.locator(".transport .play").click();
  await button(page, "Teacher Mode").click();
  const stage = page.locator(".react-class");
  await expect(stage).toBeVisible();
  await expect(stage.locator(".cm-content")).toContainText("n + 1");
  await expect(
    stage.locator(".batch-map,.guide,.up-next,.experiment-library"),
  ).toHaveCount(0);
  await button(page, "Checkpoint").click();
  await button(page, "Show explanation").click();
  await expect(stage.locator(".guide")).toBeVisible();
  await expect(stage.locator(".batch-map")).toHaveCount(0);
  await button(page, "Reveal all").click();
  await expect(stage.locator(".batch-map")).toBeVisible();
  const editor = stage.locator(".cm-content");
  await editor.press("Control+a");
  await page.keyboard.insertText(source.replaceAll("n + 1", "n + 2"));
  await expect(slider).toBeDisabled();
  await expect(stage.locator(".batch-map,.guide,.up-next")).toHaveCount(0);
  await button(page, "Run").click();
  await expect(slider).toBeEnabled();
  await slider.press("End");
  await button(page, "Reveal all").click();
  await expect(stage.locator(".batch-preview")).toContainText("6");
  await page.getByLabel("Compare example").selectOption("replacement");
  await expect(
    stage.locator(".batch-map,.guide,.class-comparison p"),
  ).toHaveCount(0);
  await button(page, "Show output").click();
  await expect(stage.locator(".class-comparison p")).toContainText("1");
  await page.getByText("Teaching sequence", { exact: false }).click();
  await button(page, "Add current example").click();
  await page.getByLabel("Class lesson").selectOption("10");
  await expect(stage.locator("h1")).toContainText("Cleanup");
  await stage.getByRole("button", { name: /1 · State updates/ }).click();
  await expect(editor).toContainText("n + 2");
  await button(page, "Exit Teacher Mode").click();
  await expect(page.locator(".cm-content")).toContainText("n + 4");
  await expect(page.locator(".transport .play")).toHaveText("Play");
  await expect(slider).toHaveValue("3");
  await expect(page.locator(".path-heading strong")).toHaveText("0 / 10");
});
test("direct classroom links, recording controls, keyboard settings and QR sharing", async ({
  page,
}) => {
  const url = new URL(
    "/preview/react/effects/cleanup?teach=mistake",
    server.resolvedUrls!.local[0]!,
  );
  await page.goto(url.href);
  const stage = page.locator(".react-class");
  await expect(stage.locator("h1")).toContainText("Mistake");
  await expect(page.locator(".learning-path")).toHaveCount(0);
  await expect(page.getByRole("slider")).toBeEnabled();
  await stage.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("slider")).toHaveValue("1");
  await page.keyboard.press("o");
  await expect(stage.locator(".render-flow")).toBeVisible();
  await page.keyboard.press("g");
  await expect(stage.locator(".guide")).toBeVisible();
  await page.getByText("Shortcuts", { exact: true }).click();
  await page.getByLabel("Enable shortcuts").uncheck();
  await stage.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("slider")).toHaveValue("1");
  await page.getByLabel("Display mode").selectOption("recording");
  await page.getByLabel("Text size").selectOption("200");
  await button(page, "Hide controls").click();
  await expect(stage.locator(".teacher-tools,.transport")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await page.getByLabel("Text size").selectOption("100");
  await page.locator(".class-share summary").click();
  await expect(page.locator(".class-share svg")).toBeVisible();
  const source = await stage.locator(".cm-content").innerText();
  await replaceReactSource(page, source.replace("1000", "1200"));
  const link = page.getByLabel("Classroom link");
  expect(await link.inputValue()).not.toContain("#demo=");
  await page.getByLabel("Include edited code").check();
  const shared = await link.inputValue();
  expect(shared).toContain("#demo=");
  await page.goto(shared);
  await expect(stage.locator(".cm-content")).toContainText("1200");
  await expect(page.getByRole("slider")).toBeDisabled();
  await button(page, "Run").click();
  await expect(page.getByRole("slider")).toBeEnabled();
  await button(page, "Exit Teacher Mode").click();
  await expect(page.locator(".learning-path")).toBeVisible();
  await page.goto(url.href + "#demo=invalid");
  await expect(page.getByRole("alert")).toContainText(
    "Invalid classroom example",
  );
});

test("portable teacher files validate the lesson and wait for an explicit run", async ({
  page,
}) => {
  await page.goto(
    new URL(
      "/preview/react/fundamentals/jsx?teach=guided",
      server.resolvedUrls!.local[0]!,
    ).href,
  );
  const share = page.locator(".class-share");
  await share.locator("summary").click();
  const download = page.waitForEvent("download");
  await button(page, "Save teacher file").click();
  const saved = await download;
  expect(saved.suggestedFilename()).toBe("react-1-guided.guruphoria.json");
  await share.locator("input[type=file]").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":2}'),
  });
  await expect(share.getByRole("status")).toContainText(
    "Invalid classroom file",
  );
  await expect(page.locator(".cm-content")).toContainText("Asha");
  await page.getByLabel("Class lesson").selectOption("2");
  await share.locator("summary").click();
  await share.locator("input[type=file]").setInputFiles(await saved.path());
  await expect(page.locator("h1")).toContainText("JSX and rendering");
  await expect(page.getByRole("slider")).toBeDisabled();
  await button(page, "Run").click();
  await expect(page.getByRole("slider")).toBeEnabled();
  await page.getByLabel("Class language").selectOption("hi-Latn");
  await expect(page.locator(".class-question")).toContainText(
    "Welcome par roko",
  );
});
test("React bookmarks and paused steps survive backup, clear and restore", async ({
  page,
}) => {
  await openLesson(page);
  await page.getByRole("slider").fill("5");
  await page.getByRole("button", { name: /Bookmark lesson/ }).click();
  await expect(page.locator(".react-tools > small")).toHaveText(
    "Saved on this browser",
  );
  await page.locator(".react-tools a").first().click();
  await page.reload();
  await expect(page.getByText("Both labs · Preview · 0 / 25")).toBeVisible();
  const download = page.waitForEvent("download");
  await button(page, "Export backup").click();
  const path = await (await download).path();
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Clear all data").click();
  await expect(page.getByText(/Resume · Learn/)).toHaveCount(0);
  await page.getByLabel("Import backup").setInputFiles(path);
  await expect(page.getByText(/Backup preview · v2/)).toBeVisible();
  await button(page, "Merge").click();
  await page.getByText(/Resume · Learn/).click();
  await expect(page.getByRole("slider")).toHaveValue("5");
  await expect(
    page.getByRole("button", { name: /Bookmark lesson/ }),
  ).toHaveAttribute("aria-pressed", "true");
});
test("practice files stay isolated until Save as Mine", async ({ page }) => {
  await openLesson(page);
  await button(page, "Experiment").click();
  await page.locator(".practice-share summary").click();
  const download = page.waitForEvent("download");
  await page.getByText("Download experiment").click();
  const file = await (await download).path();
  await page.getByLabel("Import experiment").setInputFiles(file);
  await expect(page.getByText(/Shared experiment/)).toBeVisible();
  await button(page, "Run").click();
  await expect(page.locator("article pre")).toContainText("Steps");
  await button(page, "Save as Mine").click();
  await expect(page.getByText("Saved to My progress")).toBeVisible();
  await page
    .locator("article")
    .getByRole("link", { name: "My progress", exact: true })
    .click();
  await expect(
    page.locator(".panel").first().getByText("☆ Bookmark"),
  ).toHaveCount(1);
});
test("legacy React versions migrate once and stale tabs preserve the first writer", async ({
  page,
  context,
}) => {
  await openLesson(page);
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("GuruphoriaLabs");
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction("experiments", "readwrite");
          tx.objectStore("experiments").add({
            version: 1,
            id: crypto.randomUUID(),
            scope: "react:5:replacement",
            source: "function App(){return <p>Hello</p>}",
            calls: 3,
            clicks: 1,
            at: 1,
            note: "private",
            name: "Old example",
          });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
        request.onerror = () => reject(request.error);
      }),
  );
  await page.reload();
  await button(page, "Experiment").click();
  await page.locator(".experiment-library summary").click();
  await expect(page.getByText("Old example")).toHaveCount(1);
  const other = await context.newPage();
  await openLesson(other);
  await page.getByRole("button", { name: /Bookmark lesson/ }).click();
  await expect(page.locator(".react-tools > small")).toHaveText(
    "Local autosave",
  );
  await other.getByRole("button", { name: /Bookmark example/ }).click();
  await expect(other.getByText(/another tab changed/)).toBeVisible();
  await other.close();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Bookmark lesson/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", { name: /Bookmark example/ }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.locator(".react-tools a").first().click();
  await expect(page.getByText(/Old example ·/)).toHaveCount(1);
});
test("shared URLs exclude personal data and reject tampered fields", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: (text: string) => {
          window.name = text;
        },
      },
    }),
  );
  await openLesson(page);
  await button(page, "Experiment").click();
  await page.locator(".experiment-library summary").click();
  await page.getByLabel("Private note").fill("secret note");
  await page.locator(".practice-share summary").click();
  await button(page, "Copy experiment link").click();
  const link = await page.evaluate(() => window.name);
  const data = JSON.parse(decodeURIComponent(link.split("#practice=")[1]!));
  expect(Object.keys(data).sort()).toEqual([
    "calls",
    "kind",
    "scope",
    "source",
    "version",
  ]);
  await page.goto(link);
  await expect(button(page, "Save as Mine")).toBeVisible();
  await page.goto(
    link.split("#")[0] +
      "#practice=" +
      encodeURIComponent(JSON.stringify({ ...data, note: "tampered" })),
  );
  await expect(page.getByText(/Invalid React experiment/)).toBeVisible();
  await page
    .getByRole("link", { name: "React Lab", exact: true })
    .last()
    .click();
  await page.locator(".react-tools a").first().click();
  await expect(
    page
      .locator(".panel")
      .first()
      .getByRole("button", { name: /Bookmark/ }),
  ).toHaveCount(0);
});
