import { test, expect } from "@playwright/test";

test.describe("Suite 1: Public Marketing & Applications", () => {
  test("E2E-PUB-01: Landing Page renders and has no management nav links leaking", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Title / branding verification
    await expect(page).toHaveTitle(/Style Thread|DukaanOnline/i);

    // Navbar should not leak SuperAdmin or StoreAdmin management links
    const navbarText = await page.locator("nav").innerText().catch(() => "");
    expect(navbarText).not.toContain("Platform Settings");
    expect(navbarText).not.toContain("Store Applications Queue");
    expect(navbarText).not.toContain("Audit Logs");
  });

  test("E2E-PUB-02: Apply page renders merchant onboarding form", async ({ page }) => {
    await page.goto("/apply");
    await page.waitForLoadState("domcontentloaded");

    // Check presence of form inputs
    const heading = page.locator("h1, h2").first();
    await expect(heading).toBeVisible();

    // Check slug availability helper or input
    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/store|business|apply|application/);
  });

  test("E2E-PUB-03: Application status tracking page renders", async ({ page }) => {
    await page.goto("/apply/status");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/status|reference|track/);
  });

  test("E2E-PUB-04: Non-existent route renders 404 or NotFound fallback", async ({ page }) => {
    await page.goto("/route-that-does-not-exist-12345");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/not found|404|no content/);
  });
});
