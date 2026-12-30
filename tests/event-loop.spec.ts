import { test, expect } from "@playwright/test";
import { simulate } from "../src/labs/javascript/engine/simulate";
import {
  timerSource,
  promiseSource,
} from "../src/labs/javascript/lesson/lessons";
const timers = "/labs/javascript/event-loop/zero-delay-timers";
const promises = "/labs/javascript/promises/resolution";
for (const withPromise of [false, true]) {
  test(`native Chrome matches the ${withPromise ? "Promise" : "timer"} trace`, async ({
    page,
  }) => {
    const native: string[] = [];
    page.on("console", (message) => native.push(message.text()));
    // This fixed test fixture is independent of editor input.
    await page.evaluate(
      (flag) =>
        new Promise<void>((done) => {
          console.log("Start");
          setTimeout(() => {
            console.log("Timer");
            done();
          }, 0);
          if (flag) Promise.resolve().then(() => console.log("Promise"));
          console.log("End");
        }),
      withPromise,
    );
    const result = await simulate(withPromise ? promiseSource : timerSource);
    if (!result.ok) throw new Error(result.error.message);
    const steps = result.steps;
    expect(steps.at(-1)?.output.flat()).toEqual(native);
    await page.goto(withPromise ? promises : timers);
    const timeline = page.getByRole("slider");
    await expect(timeline).toBeEnabled();
    const checkpoint = steps.findIndex((s) => s.event.key === "scriptEnd");
    const seek = async (index: number) => timeline.fill(String(index));
    await seek(checkpoint);
    const board = page.locator(".queue-board");
    await expect(board).toContainText("T1 callback");
    if (withPromise) await expect(board).toContainText("P1 → P2");
    const before = await board.innerText();
    await page
      .getByRole("combobox", { name: "Playback speed" })
      .selectOption("2");
    await seek(steps.length - 1);
    await expect(page.locator(".output pre")).toHaveText(
      native.map((s) => "› " + s),
    );
    expect(
      await page
        .locator(".output")
        .evaluate((el) => el.scrollHeight <= el.clientHeight),
    ).toBe(true);
    await expect(board).not.toContainText("T1 callback");
    await seek(checkpoint);
    expect(await board.innerText()).toBe(before);
    await expect(page.locator(".output pre")).toHaveText(["› Start", "› End"]);
    await page
      .getByRole("combobox", { name: "Language" })
      .selectOption("hi-Latn");
    await expect(page.getByRole("status")).toContainText("microtasks");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}
test("replaying with a different playback speed preserves the console order", async ({
  page,
}) => {
  await page.goto(promises);
  const timeline = page.getByRole("slider");
  await timeline.press("End");
  const expected = await page.locator(".output pre").allTextContents();
  await page.clock.install();
  for (const speed of ["1", "2"]) {
    await page
      .getByRole("combobox", { name: "Playback speed" })
      .selectOption(speed);
    await page.getByRole("button", { name: "Replay", exact: true }).click();
    const last = Number(await timeline.getAttribute("max"));
    for (let index = 1; index <= last; index++) {
      await page.clock.fastForward(2200 / Number(speed) + 10);
      await expect(timeline).toHaveValue(String(index));
    }
    await expect(page.locator(".output pre")).toHaveText(expected);
  }
});
test("chained handlers display their resolved values", async ({ page }) => {
  await page.goto(promises);
  await page.getByRole("combobox", { name: "Example" }).selectOption("1");
  await page.getByRole("slider").press("End");
  await expect(page.locator(".output pre")).toHaveText(["› Start", "› 8"]);
  await expect(page.locator(".queue-board")).toContainText(
    "P3 · fulfilled · 8",
  );
});
test("virtual timer deadlines rewind without real-time waits", async ({
  page,
}) => {
  await page.goto(timers);
  await page.getByRole("combobox", { name: "Example" }).selectOption("2");
  const timeline = page.getByRole("slider");
  await timeline.press("End");
  await expect(page.locator(".clock")).toContainText("500 ms");
  await expect(page.locator(".output pre")).toHaveText([
    "› Start",
    "› Early",
    "› Late",
  ]);
  await timeline.press("Home");
  await expect(page.locator(".clock")).toContainText("0 ms");
});

test("runtime shows each dispatch from the trace and masks predictions", async ({
  page,
}) => {
  const result = await simulate(promiseSource);
  if (!result.ok) throw new Error(result.error.message);
  await page.goto(timers);
  await page.getByRole("button", { name: "+ Promise", exact: true }).click();
  const timeline = page.getByRole("slider");
  await expect(timeline).toHaveAttribute(
    "max",
    String(result.steps.length - 1),
  );
  const runtime = page.locator(".runtime");
  const timersPanel = await runtime
    .locator('[data-lane="Web APIs"]')
    .boundingBox();
  const promisesPanel = await runtime
    .locator('[data-lane="Promises"]')
    .boundingBox();
  expect(timersPanel!.x + timersPanel!.width).toBeLessThan(promisesPanel!.x);
  for (const key of [
    "timer",
    "queued",
    "pending",
    "microtask",
    "task",
  ] as const) {
    const index = result.steps.findIndex((step) => step.event.key === key);
    await timeline.fill(String(index));
    await expect(runtime.locator("[data-transfer]")).toHaveAttribute(
      "data-transfer",
      key,
    );
    if (key === "microtask") {
      await expect(runtime.locator('[data-lane="Task queue"]')).toContainText(
        "T1 callback",
      );
      await expect(runtime.locator('[data-lane="Microtasks"]')).toContainText(
        "Empty",
      );
    }
  }
  await timeline.press("End");
  await expect(runtime.locator(".output pre")).toHaveText([
    "› Start",
    "› End",
    "› Promise",
    "› Timer",
  ]);
  await page.getByRole("button", { name: "Timer only" }).click();
  await expect(timeline).toHaveAttribute("max", "15");
  await page.getByRole("button", { name: "Predict", exact: true }).click();
  await expect(runtime).toHaveCount(0);
});

test("delay presets update the experiment trace and preserve custom edits", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(timers);
  await page.getByRole("button", { name: "Experiment", exact: true }).click();
  await page.getByRole("button", { name: "500 ms" }).click();
  await expect(page.locator(".cm-content")).toContainText("500");
  const timeline = page.getByRole("slider");
  await expect(timeline).toBeEnabled();
  await timeline.press("End");
  await expect(page.locator(".clock")).toContainText("500 ms");
  await expect(page.locator(".output pre")).toHaveText([
    "› Start",
    "› End",
    "› Timer",
  ]);
  await timeline.fill("4");
  await expect(page.locator(".flow-token")).toHaveCount(1);
  await expect(page.locator(".flow-token")).toBeHidden();
  await page.locator(".cm-content").press("Control+End");
  await page.keyboard.insertText(" // custom");
  await expect(page.locator(".delay-bar")).toHaveCount(0);
  await expect(page.locator(".cm-content")).toContainText("// custom");
});
