import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { published } from "../src/features/catalogue/catalogue";

const revision =
  process.env.RELEASE_SHA ??
  process.env.COMMIT_REF ??
  execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
test("release entry serves the expected revision without loading lesson code", async ({
  page,
}) => {
  const scripts: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") scripts.push(r.url());
  });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("meta[name=release-revision]")).toHaveAttribute(
    "content",
    revision,
  );
  await expect(page.locator(".demo-card")).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(
    scripts.filter((url) => /\/(Editor|simulate|ProgressPage)-/.test(url)),
  ).toEqual([]);
});
test("all 15 public deep links reload and finish with the authored console lines", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(150000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const lesson of published) {
    await test.step(lesson.url, async () => {
      const response = await page.goto(lesson.url);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(new URL(lesson.url, baseURL).href);
      await expect(page.locator("meta[name=release-revision]")).toHaveAttribute(
        "content",
        revision,
      );
      await expect(page.locator("h1")).toHaveText(lesson.title.en);
      await page.reload();
      await expect(page.locator(".cm-content")).toBeVisible();
      const slider = page.getByRole("slider");
      await expect(slider).toBeEnabled();
      await slider.press("End");
      const guided = lesson.content.examples.find((e) => e.required)!;
      await expect(page.locator(".output pre")).toHaveText(
        guided.expected.map((row) => "› " + row.join(" ")),
      );
      await expect(page.locator(".complete")).toBeVisible();
      await expect(page.getByText("Draft saved locally")).toBeVisible();
    });
  }
  expect(errors).toEqual([]);
});
