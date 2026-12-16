import { test, expect } from "@playwright/test";

test.describe("Suite 2: Authentication & Session Lifecycles", () => {
  test("E2E-AUTH-01: Super Admin login page renders dedicated portal", async ({ page }) => {
    await page.goto("/super-admin/login");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/super admin|platform/);
    await expect(page.locator("input[type='email'], input[name='email']")).toBeVisible();
    await expect(page.locator("input[type='password']")).toBeVisible();
  });

  test("E2E-AUTH-02: Store Admin login page renders dedicated merchant portal", async ({ page }) => {
    await page.goto("/admin/login");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/store admin|merchant|admin/);
    await expect(page.locator("input[type='email'], input[name='email']")).toBeVisible();
    await expect(page.locator("input[type='password']")).toBeVisible();
  });

  test("E2E-AUTH-03: Protected Super Admin route redirects unauthenticated users to /super-admin/login", async ({ page }) => {
    await page.goto("/super-admin/dashboard");
    await page.waitForURL(/\/super-admin\/login/, { timeout: 10000 });
    expect(page.url()).toContain("/super-admin/login");
  });

  test("E2E-AUTH-04: Protected Store Admin route redirects unauthenticated users to /admin/login", async ({ page }) => {
    await page.goto("/admin/dashboard");
    await page.waitForURL(/\/admin\/login/, { timeout: 10000 });
    expect(page.url()).toContain("/admin/login");
  });

  test("E2E-AUTH-05: Direct access to customer account requires authentication", async ({ page }) => {
    await page.goto("/store/style-thread/profile");
    await page.waitForURL(/\/store\/style-thread\/signin/, { timeout: 10000 });
    expect(page.url()).toContain("/store/style-thread/signin");
  });

  test("E2E-AUTH-06: Customer with mismatched store session handles cross-tenant session without infinite loop", async ({ page }) => {
    // Generate a valid mock token scoped to 'urban-threads'
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64");
    const payload = Buffer.from(
      JSON.stringify({
        sub: "test@example.com",
        userId: "99",
        role: "StoreCustomer",
        tenant_slug: "urban-threads",
        exp: Math.floor(Date.now() / 1000) + 3600
      })
    ).toString("base64");
    const fakeToken = `${header}.${payload}.fakeSignature`;

    await page.addInitScript(({ token }) => {
      localStorage.setItem("token", token);
      localStorage.setItem("auth", token);
      localStorage.setItem("stylethread_tenant_slug", "urban-threads");
    }, { token: fakeToken });

    let customerAddressRequests = 0;
    await page.route("**/api/CustomerAddresses", async (route) => {
      customerAddressRequests++;
      await route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          message: "Cross-tenant access forbidden: Your active session is scoped to store 'urban-threads', but you attempted to access store 'style-thread'."
        })
      });
    });

    await page.route("**/api/Auth/me", async (route) => {
      await route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          message: "Cross-tenant access forbidden: Your active session is scoped to store 'urban-threads', but you attempted to access store 'style-thread'."
        })
      });
    });

    await page.goto("/store/style-threads/profile");
    await page.waitForTimeout(1500);

    // Verify it halted immediately and did NOT loop hitting the endpoint repeatedly
    expect(customerAddressRequests).toBeLessThanOrEqual(1);
    await expect(page.locator("text=Active Store Mismatch")).toBeVisible();
    await expect(page.locator("text=Go to urban-threads Profile")).toBeVisible();
  });
});
