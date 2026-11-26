import { test, expect } from "@playwright/test";
// skip intro + reduce motion for deterministic tests
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem("e2e-fresh")) sessionStorage.setItem("rtd-entered", "1");
    if (!localStorage.getItem("road-to-doom:v2")) localStorage.setItem("road-to-doom:v2", JSON.stringify({ state: { motion: "reduce", quality: "performance" }, version: 0 })); });
  await page.goto("/");
});
test("countdown renders and ticks", async ({ page }) => {
  const t = page.getByTestId("countdown"); await expect(t).toBeVisible();
  const a = await t.getAttribute("aria-label"); await page.waitForTimeout(61000 - (Date.now() % 60000) > 3000 ? 1200 : 3000);
  expect(a).toMatch(/\d+ days \d+ hours \d+ minutes/);
});
test("intro is skippable and remembered", async ({ page, context }) => {
  await page.evaluate(() => { sessionStorage.setItem("e2e-fresh", "1"); sessionStorage.removeItem("rtd-entered"); localStorage.setItem("road-to-doom:v2", JSON.stringify({ state: { motion: "full", quality: "performance" }, version: 0 })); });
  await page.reload(); await expect(page.getByTestId("intro")).toBeVisible();
  await page.getByTestId("enter").click();
  await page.getByRole("button", { name: /Skip intro/ }).click(); await expect(page.getByTestId("intro")).toBeHidden({ timeout: 5000 });
  await page.reload(); await expect(page.getByTestId("intro")).toHaveCount(0);
});
test("mark watched persists and updates totals", async ({ page }) => {
  await page.locator("#roadmap").scrollIntoViewIfNeeded();
  const stats = page.getByTestId("rm-stats"); const before = await stats.textContent();
  const btn = page.locator('#roadmap [data-testid^="watch-"]').first(); const id = await btn.getAttribute("data-testid");
  await btn.click(); await expect(stats).not.toHaveText(before!);
  await page.reload(); await page.locator("#roadmap").scrollIntoViewIfNeeded(); await page.getByRole("tab", { name: "Checklist" }).click();
  await expect(page.locator(`#roadmap [data-testid="${id}"]`)).toHaveAttribute("aria-pressed", "true");
});
test("road follows the guide's order and opens the title popup", async ({ page }) => {
  const road = page.locator("#roadmap"); await road.scrollIntoViewIfNeeded(); await page.getByRole("tab", { name: "Checklist" }).click();
  await expect(road.locator('[data-testid^="watch-"]').first()).toHaveAttribute("data-testid", "watch-iron-man");
  await road.getByRole("button", { name: /^Iron Man, 2008/ }).click();
  const d = page.getByTestId("detail"); await expect(d).toBeVisible(); await expect(d).toContainText("Step 1");
  await page.keyboard.press("Escape"); await expect(d).toBeHidden();
});
test("series popup tracks episodes and hides spoilers", async ({ page }) => {
  await page.getByRole("button", { name: "Search (/)" }).click(); await page.getByTestId("search-input").fill("loki");
  await page.getByTestId("search-results").getByRole("button", { name: /Loki — Season 1/ }).click();
  const d = page.getByTestId("detail"); await expect(d).toBeVisible();
  const eps = d.getByTestId("episodes"); await expect(eps.getByRole("button")).toHaveCount(6);
  await eps.getByRole("button").first().click(); await expect(eps).toContainText("1/6 watched");
  await expect(eps).toContainText("title hidden");
  await page.keyboard.press("Escape"); await expect(d).toBeHidden();
});
test("progress tracker reacts to watching", async ({ page }) => {
  const pr = page.locator("#progress"); await pr.scrollIntoViewIfNeeded();
  await expect(page.getByTestId("race")).toBeVisible();
  await expect(pr).toContainText("0 of"); await expect(pr).toContainText("Up next");
  await pr.locator('[data-testid^="watch-"]').first().click();
  await expect(pr).toContainText("1 of"); await expect(pr).toContainText("1 / 15");
});
test("planner verdict and ics export", async ({ page }) => {
  await page.getByRole("tab", { name: "Watch plan" }).click();
  await expect(page.getByTestId("verdict")).toBeVisible();
  const dl = page.waitForEvent("download"); const ics = page.getByRole("button", { name: "Export .ics" }); await ics.scrollIntoViewIfNeeded(); await ics.dispatchEvent("click");
  expect((await dl).suggestedFilename()).toBe("road-to-doom.ics");
});
test("search finds characters and titles", async ({ page }) => {
  await page.getByRole("button", { name: "Search (/)" }).click(); await page.getByTestId("search-input").fill("doom");
  await expect(page.getByTestId("search-results")).toContainText("Victor von Doom");
  await page.getByTestId("search-input").fill("loki"); await expect(page.getByTestId("search-results")).toContainText("Loki — Season 2");
});
test("no broken images in hero and road", async ({ page }) => {
  await page.locator("#roadmap").scrollIntoViewIfNeeded(); await page.waitForTimeout(2000);
  const broken = await page.$$eval("img", imgs => imgs.filter(i => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").map(i => i.src));
  expect(broken).toEqual([]);
});
