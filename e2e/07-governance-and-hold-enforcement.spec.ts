import { test, expect } from "@playwright/test";

test.describe("Suite 7: Platform Governance, Hold Automation & Audit Explorer", () => {
  test("E2E-GOV-01: Storefront maintenance screen renders when tenant is on hold", async ({ page }) => {
    // Intercept tenant API to simulate store on hold
    await page.route((url) => url.href.includes("/api/Tenant"), async (route) => {
      const reqUrl = route.request().url();
      if (reqUrl.includes("/requests") || reqUrl.includes("/apply")) {
        return route.continue();
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          tenantId: 12,
          slug: "held-store",
          storeName: "Held Storefront",
          status: 4, // OnHold
          statusName: "OnHold",
          suspendedAt: new Date().toISOString(),
          suspensionReason: "Overdue Platform Subscription Invoice",
          suspensionNotes: "Please contact platform billing support to settle dues.",
        }),
      });
    });

    await page.goto("/store/held-store", { waitUntil: "domcontentloaded" });

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/temporarily unavailable|on hold|suspended|support/);
  });

  test("E2E-GOV-02: Super Admin Audit Log Explorer renders filter toolbar and export controls", async ({ page }) => {
    // Inject Super Administrator credentials before navigation
    await page.addInitScript(() => {
      const mockToken =
        "header." +
        btoa(
          JSON.stringify({
            sub: "superadmin@dukaanonline.com",
            email: "superadmin@dukaanonline.com",
            userId: "1",
            role: "SuperAdministrator",
            is_super_admin: "true",
            exp: Math.floor(Date.now() / 1000) + 3600,
          })
        ) +
        ".signature";
      localStorage.setItem("token", mockToken);
      localStorage.setItem("role", "SuperAdministrator");
    });

    // Mock audit logs API
    await page.route((url) => url.href.includes("/api/Tenant"), async (route) => {
      const reqUrl = route.request().url();
      if (reqUrl.includes("/actions")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(["WEBSITE_HOLD", "WEBSITE_REACTIVATED", "INVOICE_GENERATED"]),
        });
      }
      if (reqUrl.includes("/audit-logs")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            items: [
              {
                auditLogId: 101,
                tenantId: 1,
                tenantSlug: "style-thread",
                storeName: "Style Thread",
                action: "WEBSITE_HOLD",
                actorEmail: "superadmin@dukaanonline.com",
                details: "Store placed on hold due to overdue invoice.",
                ipAddress: "127.0.0.1",
                createdAt: new Date().toISOString(),
              },
            ],
            totalCount: 1,
            page: 1,
            pageSize: 25,
            totalPages: 1,
          }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
    });

    await page.goto("/super-admin/audit-logs", { waitUntil: "domcontentloaded" });

    // Check title and filter elements
    const heading = page.locator("h1");
    await expect(heading).toBeVisible({ timeout: 10000 });
    await expect(heading).toContainText(/Audit/i);

    const bodyText = await page.innerText("body");
    expect(bodyText).toMatch(/Export CSV|Export JSON|Search|Action Type|Filter/i);
  });

  test("E2E-GOV-03: Super Admin Store Details page renders Custom Domain CNAME verification card", async ({ page }) => {
    // Inject Super Administrator credentials before navigation
    await page.addInitScript(() => {
      const mockToken =
        "header." +
        btoa(
          JSON.stringify({
            sub: "superadmin@dukaanonline.com",
            email: "superadmin@dukaanonline.com",
            userId: "1",
            role: "SuperAdministrator",
            is_super_admin: "true",
            exp: Math.floor(Date.now() / 1000) + 3600,
          })
        ) +
        ".signature";
      localStorage.setItem("token", mockToken);
      localStorage.setItem("role", "SuperAdministrator");
    });

    const mockStore = {
      tenantId: 1,
      slug: "style-thread",
      storeName: "Style Thread",
      status: 1,
      industryType: 2,
      primaryDomain: "custom.stylethread.shop",
      customDomain: "custom.stylethread.shop",
      isCnameVerified: true,
      sslStatus: "Active",
      createdAt: new Date().toISOString(),
      ownerEmail: "owner@stylethread.com",
      ownerName: "Merchant Owner",
      settings: {
        primaryColor: "#059669",
        accentColor: "#10b981",
        currency: "INR",
        logoUrl: "",
        bannerText: "Welcome to our store",
      },
    };

    await page.route((url) => url.href.includes("/api/Tenant"), async (route) => {
      const reqUrl = route.request().url();
      if (reqUrl.includes("/memberships") || reqUrl.includes("/eligible-admins")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([]),
        });
      }
      if (reqUrl.includes("/audit-logs")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ items: [], totalCount: 0, page: 1, pageSize: 25, totalPages: 1 }),
        });
      }
      if (reqUrl.endsWith("/api/Tenant") || reqUrl.endsWith("/api/Tenant/")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([mockStore]),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockStore),
      });
    });

    await page.goto("/super-admin/stores/1", { waitUntil: "domcontentloaded" });

    const body = page.locator("body");
    await expect(body).toContainText(/custom domain|cname|ssl|dns/i, { timeout: 10000 });
  });

  test("E2E-GOV-04: Store Admin dashboard displays persistent hold warning banner when store is OnHold", async ({ page }) => {
    // Inject StoreAdmin credentials before navigation
    await page.addInitScript(() => {
      const mockToken =
        "header." +
        btoa(
          JSON.stringify({
            sub: "admin@testmerchant.com",
            email: "admin@testmerchant.com",
            userId: "9",
            role: "StoreAdmin",
            tenant_role: "StoreAdmin",
            tenant_slug: "test-merchant",
            exp: Math.floor(Date.now() / 1000) + 3600,
          })
        ) +
        ".signature";
      localStorage.setItem("token", mockToken);
      localStorage.setItem("auth", mockToken);
      localStorage.setItem("role", "StoreAdmin");
      localStorage.setItem("dukaanonline_tenant_slug", "test-merchant");
      localStorage.setItem("stylethread_tenant_slug", "test-merchant");
    });

    // Mock tenant data with OnHold status
    await page.route((url) => url.href.includes("/api/Tenant"), async (route) => {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          tenantId: 99,
          slug: "test-merchant",
          storeName: "Test Merchant Store",
          status: 4, // OnHold
          suspensionReason: "Unpaid Subscription Invoice",
          suspendedAt: new Date().toISOString(),
        }),
      });
    });

    // Mock products and analytics APIs
    await page.route((url) => url.href.includes("/api/Product"), async (route) => {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
    });
    await page.route((url) => url.href.includes("/api/Analytics") || url.href.includes("/analytics"), async (route) => {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ totalRevenue: 0, totalOrders: 0, netProfit: 0, cogs: 0 }),
      });
    });

    await page.goto("/admin/dashboard", { waitUntil: "domcontentloaded" });

    // Auto-wait for the hold alert banner or hold indicators to render
    await expect(page.locator("body")).toContainText(/Storefront Currently On Hold|On Hold|Unpaid Subscription/i, {
      timeout: 15000,
    });
  });
});
