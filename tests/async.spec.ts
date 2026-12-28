import { expect, test } from "@playwright/test";
import { simulate } from "../src/labs/javascript/engine/simulate";
import { lessons } from "../src/labs/javascript/lesson/lessons";
const route = "/labs/javascript/async-await/async-functions";
test("await suspends and rewinds the caller and restores the same frame", async ({
  page,
}) => {
  const native = await page.evaluate(async () => {
    const output: string[] = [];
    async function load() {
      output.push("Loading");
      const message = await Promise.resolve("Ready");
      output.push(message);
    }
    const done = load();
    output.push("Caller");
    await done;
    return output;
  });
  const trace = await simulate(lessons["async-await"]!.examples[0]!.source);
  if (!trace.ok) throw new Error(trace.error.message);
  expect(trace.steps.at(-1)?.output.flat()).toEqual(native);
  await page.goto(route);
  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled();
  const jump = (key: string) =>
    slider.fill(String(trace.steps.findIndex((s) => s.event.key === key)));
  await jump("suspend");
  await expect(page.locator(".guide")).toContainText("load pauses at await");
  await expect(page.locator(".queue-board")).toContainText("P2 → load");
  await expect(page.locator(".frame.current")).toContainText("script");
  await jump("resume");
  await expect(page.locator(".frame.current")).toContainText("load()");
  await expect(page.locator(".output pre")).toHaveText([
    "› Loading",
    "› Caller",
  ]);
  await page
    .getByRole("combobox", { name: "Language" })
    .selectOption("hi-Latn");
  await expect(page.locator(".guide")).toContainText("load phir chala");
  await jump("finish");
  await expect(page.locator(".output pre")).toHaveText(
    native.map((x) => "› " + x),
  );
  await expect(page.locator(".complete")).toBeVisible();
  await jump("suspend");
  await expect(page.locator(".output pre")).toHaveText(["› Loading"]);
  await expect(page.locator(".queue-board")).toContainText("P2 → load");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("await a chain delivers a return value before the timer", async ({
  page,
}) => {
  await page.goto(route);
  await page.getByRole("combobox", { name: "Example" }).selectOption("1");
  await expect(page.locator(".cm-content")).toContainText("price + 1");
  await page.getByRole("slider").press("End");
  await expect(page.locator(".output pre")).toHaveText([
    "› Start",
    "› 11",
    "› Timer",
  ]);
  await expect(page.locator(".complete")).toHaveCount(0);
});
