import { test, expect } from "@playwright/test";

test("lesson path, progress and guide follow the active JavaScript lesson", async ({
  page,
}) => {
  await page.goto("/labs/javascript/event-loop/zero-delay-timers");
  const path = page.getByRole("navigation", { name: "Learning path" });
  await expect(path).toBeVisible();
  const toggle = path.getByRole("button");
  if (await toggle.isVisible()) await toggle.click();
  const current = path.locator('[aria-current="page"]');
  await expect(current).toHaveText("Zero-delay timers");
  await expect(current).toBeInViewport();
  await expect(path.getByRole("link")).toHaveCount(15);
  await expect(path.getByRole("progressbar")).toHaveAttribute("value", "0");
  await path.getByRole("link", { name: "Nested calls" }).click();
  await expect(page).toHaveURL(/call-stack\/nested-calls/);
  await expect(current).toHaveText("Nested calls");
  const step = page.getByRole("progressbar", { name: "Step" });
  await expect(step).toHaveAttribute("value", "1");
  await page
    .locator(".transport")
    .getByRole("button", { name: "Next", exact: true })
    .click();
  await expect(step).toHaveAttribute("value", "2");
  await page
    .locator(".transport")
    .getByRole("button", { name: "Previous" })
    .click();
  await expect(step).toHaveAttribute("value", "1");
  await page.getByRole("button", { name: "Predict", exact: true }).click();
  await expect(page.locator(".visual-workspace")).toHaveCount(0);
  await expect(page.locator(".output")).toHaveCount(0);
});
