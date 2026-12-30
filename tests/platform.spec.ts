import { test, expect } from "@playwright/test";
test("footer links preserve the lab tab and adapt to the workspace", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByText("Lucknow, Uttar Pradesh, India")).toBeVisible();
  const external = page.locator(
    "header a[href^='https:'],footer a[href^='https:']",
  );
  await expect(external).toHaveCount(17);
  for (const link of await external.all()) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  }
  await footer.getByRole("link", { name: "JavaScript Lab" }).click();
  await expect(page).toHaveURL(/\/labs\/javascript$/);
  await page.goto("/labs/javascript/call-stack/basic-execution");
  await expect(footer.locator(".footer-directory")).toHaveCount(0);
  await expect(footer).toContainText("Developed by");
  await page.getByRole("button", { name: "Teacher Mode", exact: true }).click();
  await expect(footer).toBeHidden();
});
test("keyboard and responsive navigation reach a reloadable lesson", async ({
  page,
}, info) => {
  await page.goto("/");
  // Wait for the React shell before sending the first real keyboard event.
  const skip = page.getByText("Skip to content");
  await expect(skip).toBeAttached();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  if (info.project.name === "mobile") {
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.tap();
    await expect(page.getByRole("navigation")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("navigation").getByRole("link", { name: "Explore Labs" }),
    ).toBeFocused();
  }
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Explore Labs" })
    .press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page
    .getByRole("main")
    .getByRole("link", { name: /JavaScript Lab/ })
    .click();
  await page.getByRole("link", { name: /Event Loop/ }).click();
  await page.getByRole("link", { name: /Zero-delay timers/ }).click();
  await expect(page).toHaveURL(/event-loop\/zero-delay-timers$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Zero-delay timers" }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("link", { name: /Zero-delay timers/ }),
  ).toBeVisible();
});
test("theme and Hinglish persist across routes and reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.getByRole("combobox").selectOption("hi-Latn");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Experiment karo.",
  );
  for (const path of [
    "/",
    "/labs",
    "/labs/javascript",
    "/labs/javascript/call-stack/basic-execution",
    "/progress",
    "/missing",
  ]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "hi-Latn");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByText("Home par jaayein").click();
  await page.getByRole("button", { name: "Light theme lagayein" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("storage failure keeps the current session usable", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    }),
  );
  await page.goto("/progress");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.getByText("No lessons completed yet")).toBeVisible();
});

test("a dark device starts in light mode and clearing preferences restores light", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/labs/javascript/call-stack/basic-execution");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.goto("/progress");
  await expect(root).toHaveAttribute("data-theme", "dark");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Clear all data" }).click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "light");
});
