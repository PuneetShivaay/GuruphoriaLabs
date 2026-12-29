import { test, expect, type Page } from "@playwright/test";
const basic = "/labs/javascript/call-stack/basic-execution";
const promise =
  "/labs/javascript/promises/resolution?teach=promise-before-timer";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const editor = (page: Page) =>
  page.getByRole("textbox", { name: "JavaScript editor" });
test("class playback never reveals hidden rows or guidance on seek, restart or example changes", async ({
  page,
}) => {
  await page.goto(promise);
  const rows = page.locator(".classroom .output pre");
  const slider = page.getByRole("slider");
  await expect(slider).toBeEnabled();
  await page.locator(".classroom").focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("1");
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("0");
  await page.keyboard.press("Space");
  await expect(button(page, "Pause")).toBeVisible();
  await page.keyboard.press("Space");
  await slider.press("End");
  await expect(rows).toHaveCount(0);
  await expect(page.locator(".guide")).toHaveCount(0);
  await button(page, "Reveal next line").click();
  await expect(rows).toHaveText(["› Start"]);
  await page.keyboard.press("o");
  await expect(rows).toHaveText(["› Start", "› End"]);
  await page.keyboard.press("g");
  await expect(page.locator(".guide")).toBeVisible();
  await expect(rows).toHaveCount(2);
  await button(page, "Hide answers").click();
  await page.keyboard.press("r");
  await expect(slider).toHaveValue("0");
  await slider.press("End");
  await expect(rows).toHaveCount(0);
  await button(page, "Show output").click();
  await expect(rows).toHaveCount(4);
  await expect(page.locator(".guide")).toHaveCount(0);
  await page.getByRole("combobox", { name: "Example" }).selectOption("1");
  await slider.press("End");
  await expect(rows).toHaveCount(0);
  await button(page, "Show explanation").click();
  await button(page, "Fullscreen").click();
  await page
    .getByRole("combobox", { name: "Class topic" })
    .selectOption("async-await");
  await expect(
    page.getByRole("heading", { name: "Async functions" }),
  ).toBeVisible();
  await expect(page.locator(".guide")).toHaveCount(0);
  await expect(button(page, "Show output")).toBeVisible();
  await expect(page.locator(".teacher-stage:fullscreen")).toBeVisible();
  await button(page, "Exit fullscreen").click();
});
test("a teacher demonstration restores an edited learner trace paused without credit or attempts", async ({
  page,
}) => {
  await page.goto(basic);
  await editor(page).click();
  await editor(page).press("ControlOrMeta+a");
  await page.keyboard.insertText('console.log("private draft");console.log(9)');
  await button(page, "Run").click();
  await button(page, "Pause").click();
  await button(page, "Next").click();
  const timeline = page.getByRole("slider");
  const position = await timeline.inputValue();
  await button(page, "Teacher Mode").click();
  await expect(editor(page)).not.toContainText("private draft");
  await button(page, "Predict").click();
  await button(page, "Hello, name!").click();
  await button(page, "Check prediction").click();
  await expect(page.locator(".classroom .prediction")).toContainText(
    "Feedback hidden",
  );
  await expect(page.getByText(/Expected Hello/)).toHaveCount(0);
  await button(page, "Show explanation").click();
  await expect(page.getByText(/Expected Hello/)).toBeVisible();
  await timeline.press("End");
  await page.getByRole("combobox", { name: "Text size" }).selectOption("150");
  await expect(page.locator(".classroom .cm-scroller")).toHaveCSS(
    "font-size",
    "24px",
  );
  await button(page, "Fullscreen").click();
  await expect(page.locator(".teacher-stage:fullscreen")).toBeVisible();
  await button(page, "Exit fullscreen").click();
  await page
    .getByRole("combobox", { name: "Class language" })
    .selectOption("hi-Latn");
  await expect(page.locator(".classroom .prediction")).toContainText("tumne");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await button(page, "Teacher Mode se niklo").click();
  await expect(editor(page)).toContainText("private draft");
  await expect(timeline).toHaveValue(position);
  await expect(button(page, "Play")).toBeVisible();
  await expect(page.locator(".complete")).toHaveCount(0);
  if (await button(page, "Menu").isVisible())
    await button(page, "Menu").click();
  await page.getByText("My Progress").click();
  await expect(page.getByText("No lessons completed yet")).toBeVisible();
  await expect(page.locator(".prediction-score")).toHaveCount(0);
});
test("teacher saves only selected source and links only the original", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(promise.replace("promise-before-timer", "chain"));
  await expect(editor(page)).toContainText("n * 2");
  await button(page, "Experiment").click();
  await editor(page).click();
  await editor(page).press("ControlOrMeta+a");
  await page.keyboard.insertText('console.log("demo")');
  await editor(page).press("End");
  await editor(page).press("r");
  await expect(editor(page)).toContainText('")r');
  await editor(page).press("Backspace");
  const pending = page.waitForEvent("download");
  await button(page, "Save code").click();
  const saved = await pending;
  expect(saved.suggestedFilename()).toBe("promises-chain.txt");
  expect(
    await (
      await saved.createReadStream()
    )
      .toArray()
      .then((parts) => Buffer.concat(parts).toString()),
  ).toBe('console.log("demo")');
  await button(page, "Copy original link").click();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(url).search).toBe("?teach=chain&lang=en");
  await page.goto(url);
  await expect(editor(page)).toContainText("n * 2");
  await expect(button(page, "Show output")).toBeVisible();
});
