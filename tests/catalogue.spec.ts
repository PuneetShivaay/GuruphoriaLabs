import { test, expect } from "@playwright/test";
test("featured trace plays, pauses and opens the original lesson without credit", async ({
  page,
}) => {
  await page.goto("/");
  const demo = page.getByRole("region", { name: "Interactive demo" });
  await page.getByRole("button", { name: "Try Interactive Demo" }).click();
  await expect(demo.locator(".choices button").first()).toBeFocused();
  await expect(demo.locator(".demo-console")).toHaveCount(0);
  for (const name of ["Start", "End", "Promise", "Timer"])
    await demo.getByRole("button", { name, exact: true }).click();
  await demo.getByText("Check prediction").click();
  await demo.getByRole("button", { name: "Pause demo" }).click();
  const next = demo.getByRole("button", { name: "Next step" });
  for (let i = 0; i < 15 && (await next.isEnabled()); i++) await next.click();
  await expect(next).toBeDisabled();
  await expect(demo.locator(".demo-console code")).toHaveText([
    "Start",
    "End",
    "Promise",
    "Timer",
  ]);
  for (const name of ["JavaScript Lab", "React Lab"]) {
    const card = page.getByRole("article").filter({ hasText: name });
    await expect(card.getByRole("progressbar")).toHaveAttribute("value", "0");
  }
  await demo.getByRole("button", { name: "Replay demo" }).click();
  await expect(demo.locator(".demo-console code")).toHaveCount(0);
  await demo.getByRole("link").click();
  await expect(page).toHaveURL(/promises\/resolution$/);
  await expect(
    page.getByRole("heading", { name: "Promise resolution" }),
  ).toBeVisible();
});
test("catalogue previews, tour and durable guided resume", async ({ page }) => {
  await page.goto("/labs");
  await expect(page.getByText(/15 lessons · 77 min/)).toBeVisible();
  const previews = page.getByRole("article").filter({ hasText: "Coming soon" });
  await expect(previews).toHaveCount(1);
  await expect(previews.locator("a,button")).toHaveCount(0);
  await page
    .getByRole("article")
    .filter({ hasText: "JavaScript Lab" })
    .getByText("Start Lab")
    .click();
  await page.getByRole("button", { name: /Quick tour/ }).click();
  await page.getByText("Show quick tour").click();
  await expect(page.getByText(/Choose any topic below/)).toBeVisible();
  await page.getByText("Start first lesson").click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("Step 2 / 10")).toBeVisible();
  await page.locator(".brand").click();
  await page.getByRole("link", { name: "Continue", exact: true }).click();
  await expect(page.getByText("Step 2 / 10")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Play", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText("Step 2 / 10")).toBeVisible();
});

test("unknown lessons and announced labs show a missing page", async ({
  page,
}) => {
  for (const path of ["/labs/react/state/batching", "/labs/ai"]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Return home" }),
    ).toHaveAttribute("href", "/");
  }
});
test("React discovery, topic navigation and cross-lab resume work in the built app", async ({
  page,
}) => {
  await page.goto("/labs");
  const search = page.getByRole("searchbox");
  await search.fill("useEffect");
  await expect(page.locator(".lesson-search a")).toHaveCount(2);
  await search.fill("call stack");
  await expect(page.locator(".lesson-search a").first()).toHaveAttribute(
    "href",
    /^\/labs\/javascript\//,
  );
  await page.locator("footer").getByRole("link", { name: "React Lab" }).click();
  await expect(page.locator(".react-topic a")).toHaveCount(10);
  await expect(page.locator(".overview .primary")).toHaveAttribute(
    "href",
    "/labs/react/fundamentals/jsx",
  );
  await page.getByText("State updates", { exact: true }).click();
  await page.getByRole("link", { name: /State updates & batching/ }).click();
  const slider = page.getByRole("slider");
  await slider.fill("5");
  await expect(page.locator(".react-tools > small")).toHaveText(
    "Saved on this browser",
  );
  await expect(page.locator(".footer-directory")).toHaveCount(0);
  await page.locator(".brand").click();
  await page.locator(".resume .primary").click();
  await expect(slider).toHaveValue("5");
  await page.locator(".react-tools").getByText("My progress").click();
  await expect(page.getByText("Both labs · 0 / 25")).toBeVisible();
  await page.goto("/preview/react/effects/cleanup?teach=guided");
  await expect(page).toHaveURL(
    /\/labs\/react\/effects\/cleanup\?teach=guided$/,
  );
  await expect(
    page.getByRole("button", { name: "Exit Teacher Mode" }),
  ).toBeVisible();
});
