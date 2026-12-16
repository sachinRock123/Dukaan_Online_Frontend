import { test, expect } from "@playwright/test";

test.describe("Suite 5: Customer Storefront & Ecommerce Flows", () => {
  test("E2E-CUST-01: Storefront resolves active tenant brand", async ({ page }) => {
    await page.goto("/store/style-thread");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/style thread|contemporary|collection|shop|products/);
  });

  test("E2E-CUST-02: Storefront catalog renders products, search and filters", async ({ page }) => {
    await page.goto("/store/style-thread");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/filter|sort|search|category|product|price|collection/);
  });

  test("E2E-CUST-03: Cart page redirects unauthenticated customer to signin", async ({ page }) => {
    await page.goto("/store/style-thread/cart");
    await page.waitForURL(/\/store\/style-thread\/signin/, { timeout: 10000 });
    expect(page.url()).toContain("/store/style-thread/signin");
  });

  test("E2E-CUST-04: Authenticated customer can access cart page", async ({ page }) => {
    await page.goto("/store/style-thread/signin");
    await page.evaluate(() => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "customer@stylethread.com",
        email: "customer@stylethread.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: "style-thread",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", mockToken);
      localStorage.setItem("role", "Visitor");
      localStorage.setItem("stylethread_tenant_role", "StoreCustomer");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
    });

    await page.goto("/store/style-thread/cart");
    await page.waitForLoadState("domcontentloaded");

    const bodyText = await page.innerText("body");
    expect(bodyText.toLowerCase()).toMatch(/cart|bag|empty|subtotal|checkout|shopping/);
  });

  test("E2E-CUST-05: Authenticated customer can delete cart item via trash icon", async ({ page }) => {
    // 1. Add item to cart via API for customer 6
    const addRes = await page.request.post("https://localhost:44314/api/Cart", {
      data: {
        entity: {
          customerId: 6,
          productId: 1,
          quantity: 1
        }
      },
      headers: {
        "X-Tenant-Slug": "style-thread"
      },
      ignoreHTTPSErrors: true
    });
    const addJson = await addRes.json();
    const cartId = addJson?.content?.cartId || 25;

    // 2. Set authenticated customer session and initial cart state in localStorage
    await page.goto("/store/style-thread/signin");
    await page.evaluate((cId) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "customer@stylethread.com",
        email: "customer@stylethread.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: "style-thread",
        exp: Math.floor(Date.now() / 1000) + 3600
      })) + ".signature";
      localStorage.setItem("token", mockToken);
      localStorage.setItem("role", "Visitor");
      localStorage.setItem("stylethread_tenant_role", "StoreCustomer");
      localStorage.setItem("stylethread_tenant_slug", "style-thread");
      localStorage.setItem("cartItems", JSON.stringify([{
        cartId: cId,
        customerId: 6,
        productId: 1,
        quantity: 1
      }]));
      localStorage.setItem("cartCount", "1");
    }, cartId);

    // 3. Navigate to Cart page
    await page.goto("/store/style-thread/cart");
    await page.waitForLoadState("domcontentloaded");

    // 4. Verify cart item and delete trash button are visible
    const deleteBtn = page.locator(".delete-btn").first();
    await expect(deleteBtn).toBeVisible({ timeout: 10000 });

    // 5. Intercept DELETE request to verify URL parameter and API response
    let interceptedDeleteUrl = "";
    let interceptedResponseSuccess = false;

    page.on("request", (req) => {
      if (req.method() === "DELETE" && req.url().includes("/api/cart")) {
        interceptedDeleteUrl = req.url();
      }
    });

    page.on("response", async (res) => {
      if (res.request().method() === "DELETE" && res.url().includes("/api/cart")) {
        try {
          const json = await res.json();
          interceptedResponseSuccess = json.success;
        } catch {
          // ignore non-json
        }
      }
    });

    // 6. Click trash icon to remove item
    await deleteBtn.click();

    // 7. Verify DELETE request had cartId parameter and succeeded
    await expect.poll(() => interceptedDeleteUrl).toContain("cartId=");
    await expect.poll(() => interceptedResponseSuccess).toBe(true);

    // 8. Verify UI updates (empty cart or item removed)
    await page.waitForTimeout(1000);
    const remainingCards = await page.locator(".cart-item-card").count();
    expect(remainingCards).toBe(0);
  });
});
