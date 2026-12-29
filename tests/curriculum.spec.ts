import { test, expect, type Page } from "@playwright/test";
const lesson = "/labs/javascript/call-stack/nested-calls";
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const editor = (p: Page) =>
  p.getByRole("textbox", { name: "JavaScript editor" });
async function edit(p: Page, source: string) {
  await editor(p).click();
  await editor(p).press("ControlOrMeta+a");
  await p.keyboard.insertText(source);
  await expect(editor(p)).toContainText(source);
}
test("topic, typed retry, path and classroom reach individual lessons", async ({
  page,
}) => {
  await page.goto("/labs/javascript/call-stack");
  await page.getByRole("link", { name: /Nested calls/ }).click();
  await expect(page).toHaveURL(lesson);
  await button(page, "Predict").click();
  await button(page, "Type answer").click();
  await expect(page.locator(".choices")).toHaveCount(0);
  for (const [i, value] of ["Outer", "wrong", "Back"].entries())
    await page.getByLabel("Output " + (i + 1)).fill(value);
  await button(page, "Check prediction").click();
  await expect(page.getByText(/Output 2: you chose wrong/)).toBeVisible();
  await expect(page.getByText("Draft saved locally")).toBeVisible();
  await page.reload();
  await button(page, "Try again").click();
  for (const [i, value] of ["Outer", "Inner", "Back"].entries())
    await page.getByLabel("Output " + (i + 1)).fill(value);
  await button(page, "Check prediction").click();
  await expect(page.locator(".prediction-score")).toContainText(
    "Retries · 1/1",
  );
  await page.getByRole("link", { name: /Next lesson/ }).click();
  await expect(
    page.getByRole("heading", { name: "Return order" }),
  ).toBeVisible();
  await button(page, "Teacher Mode").click();
  await page.getByLabel("Class topic").selectOption("combined");
  await expect(
    page.getByRole("heading", { name: "Putting it all together" }),
  ).toBeVisible();
});
test("edited links reproduce in a fresh browser and preserve a recipient draft", async ({
  page,
  browser,
}) => {
  await page.goto(lesson);
  await edit(page, "console.log(42);");
  await button(page, "Run").click();
  await page.getByText("Share", { exact: true }).click();
  await button(page, "Copy edited link").click();
  const url = await page.locator(".lesson-path input").inputValue();
  const other = await browser.newPage();
  try {
    await other.goto(url);
    await expect(editor(other)).toContainText("42");
    await other.getByRole("slider").press("End");
    await expect(other.locator(".output")).toContainText("42");
  } finally {
    await other.close();
  }
  await edit(page, "console.log(99);");
  await expect(page.getByText("Draft saved locally")).toBeVisible();
  await page.goto(url);
  await expect(editor(page)).toContainText("42");
  const unsupported = encodeURIComponent(
    JSON.stringify({
      v: 1,
      example: "nested-calls",
      source: 'window.alert("no")',
    }),
  );
  await page.goto(lesson + "#share=" + unsupported);
  await expect(editor(page)).toContainText("window.alert");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.goto(lesson + "#share=%ZZ");
  await expect(page.getByRole("alert")).toContainText("Invalid shared link");
  await page.getByText("Return to your lesson").click();
  await expect(editor(page)).toContainText("99");
});
