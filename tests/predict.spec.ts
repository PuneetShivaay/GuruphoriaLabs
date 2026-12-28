import { test, expect } from "@playwright/test";
test("a wrong demo prediction and a lesson retry share first-attempt accuracy", async ({
  page,
}) => {
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await expect(button("Check prediction")).toBeDisabled();
  for (const name of ["Start", "End", "Timer", "Promise"])
    await button(name).click();
  await button("Check prediction").click();
  await expect(page.getByText(/Output 3: you chose Timer/)).toBeVisible();
  await page.getByRole("combobox").selectOption("hi-Latn");
  await expect(page.getByText(/tumne Timer chuna/)).toBeVisible();
  await page.getByRole("combobox").selectOption("en");
  await page.getByText("Open full lesson").click();
  await button("Predict").click();
  await expect(page.locator(".guide,.state-panels,.queue-board")).toHaveCount(
    0,
  );
  await expect(page.getByRole("slider")).toHaveCount(0);
  for (const name of ["Start", "End", "Promise", "Timer"])
    await button(name).click();
  await button("Check prediction").click();
  await expect(page.locator(".prediction-score")).toContainText(
    "0/1 (0%) · Retries · 1/1",
  );
  await expect(page.getByRole("slider")).toBeVisible();
  await button("Try again").click();
  await expect(page.locator(".prediction-score,.output")).toHaveCount(0);
  await expect(button("Check prediction")).toBeDisabled();
});
test("single choice reveals feedback and experiment compares a validated edit", async ({
  page,
}) => {
  await page.goto("/labs/javascript/call-stack/basic-execution");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Predict").click();
  await button("Hello, name!").click();
  await button("Check prediction").click();
  await expect(page.locator(".prediction")).toContainText(
    "Expected Hello, Asha!",
  );
  await button("Experiment").click();
  const editor = page.getByRole("textbox", { name: "JavaScript editor" });
  await editor.click();
  await editor.press("ControlOrMeta+a");
  await page.keyboard.insertText("console.log(6*7)");
  await expect(button("Predict")).toBeDisabled();
  await button("Run").click();
  await page.getByRole("slider").press("End");
  await expect(page.locator(".comparison pre")).toHaveText([
    "Hello, Asha!",
    "42",
  ]);
  await expect(page.locator(".complete")).toHaveCount(0);
  page.once("dialog", (dialog) => dialog.accept());
  await button("Restore code").click();
  await expect(button("Learn")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".comparison")).toHaveCount(0);
});
