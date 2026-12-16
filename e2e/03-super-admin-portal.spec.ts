import { test, expect } from "@playwright/test";

test.describe("Suite 3: Platform Super Admin Control Center", () => {
  test.beforeEach(async ({ page }) => {
    // Inject mock Super Administrator session into localStorage
    await page.goto("/super-admin/login");
    await page.evaluate(() => {
      // Mock valid JWT payload with SuperAdministrator role
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "superadmin@platform.com",
        email: "superadmin@platform.com",
        userId: "1",
        role: "SuperAdministrator",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", mockToken);
      localStorage.setItem("role", "SuperAdministrator");
    });
  });

  test("E2E-SA-01: Super Admin can access dashboard with authorized session", async ({ page }) => {
    await page.goto("/super-admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/super admin|control center|platform|overview/);
  });

  test("E2E-SA-02: Super Admin can access applications queue", async ({ page }) => {
    await page.goto("/super-admin/applications");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/application|store|requests|status/);
  });

  test("E2E-SA-03: Super Admin can access stores directory", async ({ page }) => {
    await page.goto("/super-admin/stores");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/stores|tenants|active/);
  });

  test("E2E-SA-04: Super Admin can access system audit logs", async ({ page }) => {
    await page.goto("/super-admin/audit-logs");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/audit|logs|actions|timestamp/);
  });
});
