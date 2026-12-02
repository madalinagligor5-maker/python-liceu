import { test, expect } from "@playwright/test";

test.describe("Titularizare Informatică", () => {
  test("Pagina cu programa: capitole, FAQPage și linkuri interne valide", async ({ page, request }) => {
    await page.goto("/titularizare-informatica");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Titularizare");
    await expect(page.locator("summary", { hasText: "Limbajul Python" })).toBeVisible();

    const tipuri = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((s) => s.map((x) => JSON.parse(x.textContent || "{}")["@type"]));
    expect(tipuri).toContain("FAQPage");

    const linkuri = await page
      .locator("main a[href^='/curriculum/'], main a[href^='/titularizare-informatica/']")
      .evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href")!))]);
    expect(linkuri.length).toBeGreaterThan(20);
    for (const href of linkuri) expect((await request.get(href)).status(), href).toBe(200);
  });

  test("Lecțiile gratuite se deschid fără cont, cu cod rulabil", async ({ page }) => {
    await page.goto("/titularizare-informatica/capcanele-limbajului-python");
    await expect(page.locator("main").getByText("gratuit", { exact: true })).toBeVisible();
    await expect(page.getByText("Lecția face parte din abonament")).toHaveCount(0);
    expect(await page.getByRole("button", { name: /Rulează/ }).count()).toBeGreaterThan(5);
  });
});

test.describe("Titularizare — lecții cu abonament", () => {
  test("Fără cont: rezumat și ofertă, fără conținutul lecției", async ({ page }) => {
    await page.goto("/titularizare-informatica/algoritmi-pe-grafuri");
    await expect(page.getByText("Lecția face parte din abonament.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Vezi abonamentul" })).toHaveAttribute("href", "/preturi");
    await expect(page.locator("pre")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("def dijkstra");
    const robots = await page.locator('meta[name="robots"]').getAttribute("content");
    expect(robots).toContain("noindex");
  });
});
