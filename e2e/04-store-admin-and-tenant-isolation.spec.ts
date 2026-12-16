import { test, expect } from "@playwright/test";

test.describe("Suite 4: Store Administrator & Tenant Isolation", () => {
  test.beforeEach(async ({ page }) => {
    // Inject mock StoreAdmin session for tenant StyleThread (style-thread) via initScript (zero network overhead)
    await page.addInitScript(() => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "admin@stylethread.com",
        email: "admin@stylethread.com",
        userId: "1",
        role: "Administrator",
        tenant_role: "StoreAdmin",
        tenant_slug: "style-thread",
        tenant_id: "1",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", mockToken);
      localStorage.setItem("auth", mockToken);
      localStorage.setItem("role", "Administrator");
      localStorage.setItem("stylethread_tenant_role", "StoreAdmin");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });
  });

  test("E2E-STA-01: Store Admin can access admin dashboard", async ({ page }) => {
    await page.goto("/admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/dashboard|admin|overview|sales|orders/);
  });

  test("E2E-STA-02: Store Admin can access products management", async ({ page }) => {
    await page.goto("/admin/products");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/product|inventory|sku|price/);
  });

  test("E2E-STA-03: Store Admin can access categories management", async ({ page }) => {
    await page.goto("/admin/categories");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/categor/);
  });

  test("E2E-STA-04: Tenant Isolation Guard: Store Admin cannot access Super Admin control center", async ({ page }) => {
    await page.goto("/super-admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    // Must be blocked by NoContentFound / 403 or redirect
    const bodyText = await page.innerText("body");
    const isBlocked =
      bodyText.toLowerCase().includes("not found") ||
      bodyText.toLowerCase().includes("no content") ||
      bodyText.toLowerCase().includes("access denied") ||
      page.url().includes("/login");

    expect(isBlocked).toBe(true);
  });

  test("E2E-STA-05: Seller shares storefront UI and sees Seller Controls on navbar", async ({ page }) => {
    // Inject mock Seller session
    await page.addInitScript(() => {
      const sellerToken = "header." + btoa(JSON.stringify({
        sub: "seller@stylethread.com",
        email: "seller@stylethread.com",
        userId: "12",
        role: "Seller",
        tenant_role: "StoreSeller",
        tenant_slug: "style-thread",
        tenant_id: "1",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", sellerToken);
      localStorage.setItem("auth", sellerToken);
      localStorage.setItem("role", "Seller");
      localStorage.setItem("stylethread_tenant_role", "StoreSeller");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });

    await page.goto("/store/style-thread");
    await page.waitForLoadState("domcontentloaded");

    // Verify Seller Controls badge is visible in navbar on all viewports
    await expect(page.locator(".seller-badge-btn")).toBeVisible();

    // Verify top header navigation does NOT contain redundant seller tabs (preventing header clutter)
    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 992) {
      const navText = await page.locator(".desktop-nav").innerText();
      expect(navText).not.toContain("Manage Products");
      expect(navText).not.toContain("Inventory");
      expect(navText).not.toContain("Analytics");
    }

    // Verify seller can open Seller Controls and access all 5 internal dashboard tabs
    await page.locator(".seller-badge-btn").click();
    await page.waitForLoadState("domcontentloaded");
    const quickNav = page.locator(".seller-quick-nav");
    await expect(quickNav).toBeVisible();
    await expect(quickNav).toContainText("Dashboard Overview");
    await expect(quickNav).toContainText("Manage Products");
    await expect(quickNav).toContainText("Manage Orders");
    await expect(quickNav).toContainText("Inventory Health");
    await expect(quickNav).toContainText("Store Analytics");
  });

  test("E2E-STA-06: Seller can access Product Management in storefront seller portal", async ({ page }) => {
    // Inject mock Seller session
    await page.addInitScript(() => {
      const sellerToken = "header." + btoa(JSON.stringify({
        sub: "seller@stylethread.com",
        email: "seller@stylethread.com",
        userId: "12",
        role: "Seller",
        tenant_role: "StoreSeller",
        tenant_slug: "style-thread",
        tenant_id: "1",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", sellerToken);
      localStorage.setItem("auth", sellerToken);
      localStorage.setItem("role", "Seller");
      localStorage.setItem("stylethread_tenant_role", "StoreSeller");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });

    await page.goto("/store/style-thread/seller/products");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/product|manage products|inventory|sku|price/);
  });

  test("E2E-STA-07: Seller is strictly restricted from Store Admin Portal and Settings", async ({ page }) => {
    // Inject mock Seller session
    await page.addInitScript(() => {
      const sellerToken = "header." + btoa(JSON.stringify({
        sub: "seller@stylethread.com",
        email: "seller@stylethread.com",
        userId: "12",
        role: "Seller",
        tenant_role: "StoreSeller",
        tenant_slug: "style-thread",
        tenant_id: "1",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", sellerToken);
      localStorage.setItem("auth", sellerToken);
      localStorage.setItem("role", "Seller");
      localStorage.setItem("stylethread_tenant_role", "StoreSeller");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });

    // Check store settings restriction
    await page.goto("/admin/store-settings");
    await page.waitForLoadState("domcontentloaded");

    let bodyText = await page.innerText("body");
    let isRestricted =
      bodyText.toLowerCase().includes("not found") ||
      bodyText.toLowerCase().includes("no content") ||
      bodyText.toLowerCase().includes("access denied") ||
      page.url().includes("/login");

    expect(isRestricted).toBe(true);

    // Check admin dashboard restriction
    await page.goto("/admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    bodyText = await page.innerText("body");
    isRestricted =
      bodyText.toLowerCase().includes("not found") ||
      bodyText.toLowerCase().includes("no content") ||
      bodyText.toLowerCase().includes("access denied") ||
      page.url().includes("/login");

    expect(isRestricted).toBe(true);
  });

  test("E2E-STA-08: Customer on storefront does NOT see Seller Controls or Admin Portal in navbar", async ({ page }) => {
    // Inject mock Customer session
    await page.addInitScript(() => {
      const customerToken = "header." + btoa(JSON.stringify({
        sub: "customer@stylethread.com",
        email: "customer@stylethread.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: "style-thread",
        tenant_id: "1",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", customerToken);
      localStorage.setItem("auth", customerToken);
      localStorage.setItem("role", "Visitor");
      localStorage.setItem("stylethread_tenant_role", "StoreCustomer");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });

    await page.goto("/store/style-thread");
    await page.waitForLoadState("domcontentloaded");

    const nav = page.locator(".navbar");
    await expect(nav).not.toContainText("Seller Controls");
    await expect(nav).not.toContainText("Admin Portal");

    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 992) {
      await expect(page.locator(".desktop-nav")).not.toContainText("Manage Products");
    } else {
      await page.locator(".mobile-menu-icon svg").click();
      await expect(page.locator(".mobile-menu")).not.toContainText("Manage Products");
      await expect(page.locator(".mobile-menu")).not.toContainText("SELLER CONTROLS");
    }
  });

  test("E2E-STA-09: Seller can access Seller Dashboard, Orders, Inventory, and Analytics under storefront", async ({ page }) => {
    // Inject mock Seller session
    await page.addInitScript(() => {
      const sellerToken = "header." + btoa(JSON.stringify({
        sub: "seller@stylethread.com",
        email: "seller@stylethread.com",
        userId: "12",
        role: "Seller",
        tenant_role: "StoreSeller",
        tenant_slug: "style-thread",
        tenant_id: "1",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", sellerToken);
      localStorage.setItem("auth", sellerToken);
      localStorage.setItem("role", "Seller");
      localStorage.setItem("stylethread_tenant_role", "StoreSeller");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });

    // Test Seller Dashboard
    await page.goto("/store/style-thread/seller/dashboard");
    await page.waitForLoadState("domcontentloaded");
    let body = await page.innerText("body");
    expect(body.toLowerCase()).toMatch(/seller operations|kpi|products|orders|revenue/);

    // Test Seller Orders
    await page.goto("/store/style-thread/seller/orders");
    await page.waitForLoadState("domcontentloaded");
    body = await page.innerText("body");
    expect(body.toLowerCase()).toMatch(/orders|fulfillment|status/);

    // Test Seller Inventory
    await page.goto("/store/style-thread/seller/inventory");
    await page.waitForLoadState("domcontentloaded");
    body = await page.innerText("body");
    expect(body.toLowerCase()).toMatch(/inventory|sku|stock/);

    // Test Seller Analytics
    await page.goto("/store/style-thread/seller/analytics");
    await page.waitForLoadState("domcontentloaded");
    body = await page.innerText("body");
    expect(body.toLowerCase()).toMatch(/analytics|revenue|sales/);
  });
  test("E2E-STA-11: Seller can access Add Product form and Save button is enabled without infinite loading state", async ({ page }) => {
    await page.addInitScript(() => {
      const sellerToken = "header." + btoa(JSON.stringify({
        sub: "seller@stylethread.com",
        email: "seller@stylethread.com",
        userId: "12",
        role: "Seller",
        tenant_role: "StoreSeller",
        tenant_slug: "style-thread",
        tenant_id: "1",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", sellerToken);
      localStorage.setItem("auth", sellerToken);
      localStorage.setItem("role", "Seller");
      localStorage.setItem("stylethread_tenant_role", "StoreSeller");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });

    await page.goto("/store/style-thread/seller/products/new");
    await page.waitForLoadState("domcontentloaded");

    const submitBtn = page.locator("button.ap-submit-btn");
    await expect(submitBtn).toBeVisible();
    await expect(submitBtn).toBeEnabled();
    await expect(submitBtn).toContainText("Save Product");

    const loaderOverlay = page.locator(".product-submission-loader");
    await expect(loaderOverlay).not.toBeVisible();
  });
});
