import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("core pages meet automated WCAG A and AA checks without page overflow", async ({
  page,
}, info) => {
  test.setTimeout(90000);
  const mobile = info.project.name === "mobile";
  if (mobile) {
    await page.goto("/");
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await page.getByRole("combobox").selectOption("hi-Latn");
  }
  for (const path of [
    "/",
    "/labs",
    "/labs/javascript",
    "/labs/javascript/event-loop",
    "/labs/javascript/async-await/combined",
    "/progress",
  ]) {
    await page.goto(path);
    await page.locator("h1").first().waitFor();
    if (path.endsWith("combined")) await page.locator(".cm-content").waitFor();
    await page.evaluate(() => document.fonts.ready);
    expect
      .soft(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        path,
      )
      .toBe(0);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect
      .soft(
        violations.map((v) => [
          v.id,
          v.nodes[0]?.target,
          v.nodes[0]?.failureSummary,
        ]),
        path,
      )
      .toEqual([]);
  }
});
