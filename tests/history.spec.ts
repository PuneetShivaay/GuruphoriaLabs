import { test, expect, type Page } from "@playwright/test";
const basic = "/labs/javascript/call-stack/basic-execution";
test("a stale tab cannot overwrite a newer guest draft", async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  await page.goto(basic);
  await ready(page);
  await other.goto(basic);
  await ready(other);
  await edit(other, "console.log(81)");
  await ready(other);
  await btn(page, "Next").click();
  await expect(page.getByRole("alert")).toContainText("another tab");
  await page.reload();
  await expect(editor(page)).toContainText("81");
});
test("incompatible traces retain source and wait for a manual restart", async ({
  page,
}) => {
  await page.goto(basic);
  await edit(page, "console.log(36)");
  await ready(page);
  await page.goto("/progress");
  const data = JSON.parse((await exportFile(page)).toString());
  data.history.drafts[0].engine = 99;
  await upload(page, Buffer.from(JSON.stringify(data)));
  consent(page);
  await btn(page, "Replace").click();
  await page
    .getByRole("link", { name: "Basic execution", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "different lesson or engine",
  );
  await expect(editor(page)).toContainText("36");
  await expect(btn(page, "Play")).toBeDisabled();
  await btn(page, "Run").click();
  await page.getByRole("slider").press("End");
  await expect(page.locator(".output")).toContainText("36");
  await expect(page.getByRole("alert")).toHaveCount(0);
});
const btn = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const editor = (page: Page) =>
  page.getByRole("textbox", { name: "JavaScript editor" });
async function edit(page: Page, source: string) {
  await editor(page).click();
  await editor(page).press("ControlOrMeta+a");
  await page.keyboard.insertText(source);
  await expect(editor(page)).toContainText(source);
}
async function ready(page: Page) {
  await expect(page.getByText("Draft saved locally")).toBeVisible();
}
async function exportFile(page: Page) {
  const wait = page.waitForEvent("download");
  await btn(page, "Export backup").click();
  const stream = await (await wait).createReadStream();
  return Buffer.concat(await stream.toArray());
}
async function upload(page: Page, buffer: Buffer) {
  await page.locator('input[type="file"]').setInputFiles({
    name: "guest.json",
    mimeType: "application/json",
    buffer,
  });
}
function consent(page: Page, accept = true) {
  page.once("dialog", (dialog) =>
    accept ? dialog.accept() : dialog.dismiss(),
  );
}
test("edited optional trace, speed, mode, bookmarks and independent saves survive reload and teaching", async ({
  page,
}) => {
  await page.goto(basic);
  await page.getByRole("combobox", { name: "Example" }).selectOption("1");
  await edit(page, "console.log(21*2);console.log(3)");
  await page
    .getByRole("combobox", { name: "Playback speed" })
    .selectOption("2");
  await btn(page, "Run").click();
  await btn(page, "Pause").click();
  const slider = page.getByRole("slider");
  await slider.fill("2");
  await btn(page, "Bookmark example").click();
  await btn(page, "Bookmark lesson").click();
  await btn(page, "Save experiment").click();
  await page.getByLabel("Experiment name").fill("Twice");
  await btn(page, "Save").click();
  await expect(page.getByText("Experiment saved")).toBeVisible();
  await page.reload();
  await expect(editor(page)).toContainText("21*2");
  await expect(slider).toHaveValue("2");
  await expect(btn(page, "Experiment")).toHaveAttribute("aria-pressed", "true");
  await expect(btn(page, "Play")).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Playback speed" }),
  ).toHaveValue("2");
  await btn(page, "Teacher Mode").click();
  await page.getByRole("slider").press("End");
  await btn(page, "Exit Teacher Mode").click();
  await ready(page);
  await page.reload();
  await expect(slider).toHaveValue("2");
  await edit(page, "console.log(123)");
  await ready(page);
  await page.goto("/progress");
  await expect(page.getByText("No lessons completed yet")).toBeVisible();
  await expect(btn(page, "Unbookmark example")).toBeVisible();
  await btn(page, "Rename").click();
  await page.getByLabel("Experiment name").fill("Double");
  await btn(page, "Save").click();
  consent(page);
  await btn(page, "Double").click();
  await expect(editor(page)).toContainText("21*2");
  await ready(page);
  await page.goto("/progress");
  consent(page);
  await btn(page, "Reset all progress").click();
  await expect(btn(page, "Double")).toBeVisible();
  await expect(btn(page, "Unbookmark lesson")).toBeVisible();
  consent(page);
  await btn(page, "Delete").click();
  await expect(btn(page, "Double")).toHaveCount(0);
});
test("validated backup preview, merge, cancelled replacement and clear restore history and scores", async ({
  page,
}) => {
  await page.goto(basic);
  await btn(page, "Predict").click();
  await btn(page, "Hello, name!").click();
  await btn(page, "Check prediction").click();
  await page.getByRole("slider").press("End");
  await expect(page.locator(".complete")).toBeVisible();
  await ready(page);
  await page.reload();
  await expect(page.locator(".prediction-score")).toContainText("0/1");
  await btn(page, "Try again").click();
  await btn(page, "Hello, Asha!").click();
  await btn(page, "Check prediction").click();
  await ready(page);
  await page.goto("/progress");
  await expect(page.locator(".prediction-score")).toContainText(
    "0/1 (0%) · Retries · 1/1",
  );
  const file = await exportFile(page);
  await upload(page, Buffer.from('{"format":42}'));
  await expect(page.getByRole("status")).toContainText("Invalid");
  await expect(page.getByText("Basic execution completed")).toBeVisible();
  await upload(page, file);
  await expect(page.getByText(/Backup preview/)).toBeVisible();
  await btn(page, "Merge").click();
  await expect(page.locator(".prediction-score")).toContainText(
    "Retries · 1/1",
  );
  consent(page, false);
  await btn(page, "Reset JavaScript Lab").click();
  await expect(page.getByText("Basic execution completed")).toBeVisible();
  consent(page);
  await btn(page, "Clear all data").click();
  await expect(page.getByText("No lessons completed yet")).toBeVisible();
  await upload(page, file);
  await expect(page.getByText(/Backup preview/)).toBeVisible();
  consent(page, false);
  await btn(page, "Replace").click();
  await expect(page.getByText("No lessons completed yet")).toBeVisible();
  consent(page);
  await btn(page, "Replace").click();
  await expect(page.getByText("Basic execution completed")).toBeVisible();
  await page.reload();
  await expect(page.locator(".prediction-score")).toContainText(
    "Retries · 1/1",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("blocked IndexedDB warns and keeps the lesson usable in memory", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new Error("blocked");
      },
    }),
  );
  await page.goto(basic);
  await expect(page.getByRole("alert")).toContainText("memory only");
  await btn(page, "Next").click();
  await expect(page.getByText("Step 2 / 10")).toBeVisible();
});
