import { test, expect, type Page } from "@playwright/test";
const route = "/labs/javascript/call-stack/basic-execution";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
test.beforeEach(async ({ page }) => {
  await page.goto(route);
  await expect(page.getByText("Step 1 / 10")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "JavaScript editor" }),
  ).toBeVisible();
});
test("full screen preserves the current lesson position", async ({ page }) => {
  await button(page, "Next").click();
  await button(page, "Fullscreen").click();
  await expect(page.locator("article:fullscreen")).toBeVisible();
  await button(page, "Exit fullscreen").click();
  await expect(page.getByText("Step 2 / 10")).toBeVisible();
});
test("autoplay keeps the save indicator steady and resumes the saved step", async ({
  page,
}) => {
  const status = page.locator(".draft-status");
  await page
    .getByRole("combobox", { name: "Playback speed" })
    .selectOption("2");
  await button(page, "Play").click();
  await expect(status).toHaveText("Autosave on");
  const updates = await status.evaluateHandle((element) => {
    const changes: string[] = [];
    new MutationObserver(() => changes.push(element.textContent ?? "")).observe(
      element,
      { childList: true, subtree: true, characterData: true },
    );
    return changes;
  });
  await expect(page.getByText("Step 3 / 10")).toBeVisible({ timeout: 8000 });
  expect(await updates.jsonValue()).toEqual([]);
  await button(page, "Pause").click();
  await expect(status).toHaveText("Draft saved locally");
  const step = await page.getByText(/^Step \d+ \/ 10$/).innerText();
  await page.reload();
  await expect(page.getByText(step, { exact: true })).toBeVisible();
  await expect(button(page, "Play")).toBeVisible();
});
test("a complete autoplay run records progress for this visit", async ({
  page,
}, info) => {
  await page
    .getByRole("combobox", { name: "Playback speed" })
    .selectOption("2");
  await button(page, "Play").click();
  await expect(page.locator(".complete")).toBeVisible({ timeout: 18000 });
  if (info.project.name === "mobile") await button(page, "Menu").click();
  await page.getByRole("link", { name: "My Progress" }).click();
  await expect(page.getByText("Basic execution completed")).toBeVisible();
});
test("navigate, rewind and replay the guided lesson", async ({ page }) => {
  const next = button(page, "Next");
  const previous = button(page, "Previous");
  const active = page.locator(".frame.current");
  const timeline = page.getByRole("slider");
  const log = page.locator(".output");
  await expect(previous).toBeDisabled();
  await expect(page.locator(".up-next")).toContainText("welcome();");
  await next.click();
  await next.click();
  await next.click();
  await expect(active).toContainText("greet()");
  await expect(active).toContainText("Asha");
  await expect(page.locator(".frames .frame")).toHaveCount(3);
  await expect(page.locator(".up-next")).toContainText('return "Hello, "');
  await next.click();
  await expect(active).toContainText("welcome()");
  await expect(page.getByRole("status")).toContainText(
    'returned "Hello, Asha!"',
  );
  await previous.click();
  await expect(active).toContainText("greet()");
  await expect(page.getByRole("status")).toContainText("greet() joins");
  await timeline.press("End");
  await expect(page.locator(".complete")).toBeVisible();
  await expect(log).toContainText("Hello, Asha!");
  await expect(page.locator(".frames")).toContainText("Stack is empty");
  await expect(next).toBeDisabled();
  await previous.click();
  await previous.click();
  await previous.click();
  await expect(log).not.toContainText("Hello, Asha!");
  await expect(page.locator(".up-next")).toContainText("console.log");
  await timeline.press("End");
  await button(page, "Replay").click();
  await button(page, "Pause").click();
  await expect(previous).toBeDisabled();
  await expect(log).not.toContainText("Hello, Asha!");
  await page
    .getByRole("combobox", { name: "Playback speed" })
    .selectOption("2");
  await button(page, "Play").click();
  await expect(page.getByText("Step 2 / 10")).toBeVisible();
  await button(page, "Reset").click();
  await expect(button(page, "Play")).toBeVisible();
  await expect(page.getByText("Step 1 / 10")).toBeVisible();
});
test("edits invalidate stale playback, errors preserve source, and restore requires consent", async ({
  page,
}) => {
  const editor = page.getByRole("textbox", { name: "JavaScript editor" });
  async function replace(code: string) {
    await editor.click();
    await editor.press("ControlOrMeta+a");
    await page.keyboard.insertText(code);
  }
  await replace('fetch("bad")');
  await expect(button(page, "Play")).toBeDisabled();
  await button(page, "Run").click();
  await expect(page.getByRole("alert")).toContainText("Line 1, column 1");
  await expect(editor).toContainText("fetch");
  await replace("console.log(2+5)");
  await button(page, "Run").click();
  await page.getByRole("slider").press("End");
  await expect(page.locator(".output")).toContainText("7");
  await expect(page.locator(".complete")).toHaveCount(0);
  await button(page, "Reset").click();
  await expect(editor).toContainText("2+5");
  page.once("dialog", (dialog) => dialog.dismiss());
  await button(page, "Restore code").click();
  await expect(editor).toContainText("2+5");
  page.once("dialog", (dialog) => dialog.accept());
  await button(page, "Restore code").click();
  await expect(editor).toContainText("Asha");
  await expect(page.getByText("Step 1 / 10")).toBeVisible();
});
test("practice, language and theme changes keep playback consistent", async ({
  page,
}) => {
  await page.getByRole("combobox", { name: "Example" }).selectOption("1");
  await expect(page.locator(".cm-content")).toContainText("total(50)");
  await page.getByRole("slider").press("End");
  await expect(page.locator(".output")).toContainText("120");
  await page
    .getByRole("combobox", { name: "Language" })
    .selectOption("hi-Latn");
  await button(page, "Dark theme lagayein").click();
  await expect(page.getByRole("status")).toContainText("Script khatam hui");
  await expect(page.locator(".output")).toContainText("120");
  await expect(page.locator(".complete")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("keyboard playback announces the step and mode switches reset the timeline", async ({
  page,
}) => {
  const modes = page.getByRole("group", { name: "Learning mode" });
  const timeline = page.getByRole("slider", { name: "Timeline" });
  await timeline.press("ArrowRight");
  await expect(timeline).toHaveAttribute("aria-valuetext", "Step 2 / 10");
  await modes.getByRole("button", { name: "Experiment" }).click();
  await expect(timeline).toHaveAttribute("aria-valuetext", "Step 1 / 10");
  await expect(
    modes.getByRole("button", { name: "Experiment" }),
  ).toHaveAttribute("aria-pressed", "true");
});
