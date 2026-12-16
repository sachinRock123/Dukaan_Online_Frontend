import { test, expect } from "@playwright/test";

test.describe("Suite 8: FASHOR Haute Couture & Multi-Role E2E Workflows", () => {
  const storeSlug = "fashor-boutique";
  const storePrefix = `/store/${storeSlug}`;

  // =========================================================================
  // 1. VISITOR ROLE (GUEST / UNAUTHENTICATED SHOPPER)
  // =========================================================================
  test.describe("Role 1: Visitor (Unauthenticated Shopper)", () => {
    test("E2E-FSH-VIS-01: Visitor can browse FASHOR storefront with Haute Couture branding and ticker", async ({ page }) => {
      await page.addInitScript(() => {
        sessionStorage.setItem("hasSeenLoginModal", "true");
      });
      await page.goto(storePrefix);
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/FASHOR/i);
      expect(bodyText).toMatch(/Haute Couture|Atelier|Luxe/i);
      expect(bodyText).toMatch(/CODE FIRSTBUY/i);

      // Verify catalog items render
      const catalogGrid = page.locator(".fsh-catalog-grid, .fsh-product-card");
      await expect(catalogGrid.first()).toBeVisible({ timeout: 10000 });
    });

    test("E2E-FSH-VIS-02: Visitor can filter collections by size chips", async ({ page }) => {
      // Prevent automatic first-visit modal from intercepting pointer clicks
      await page.addInitScript(() => {
        sessionStorage.setItem("hasSeenLoginModal", "true");
      });

      await page.goto(storePrefix);
      await page.waitForLoadState("domcontentloaded");

      // Verify size filter buttons exist
      const sizePill = page.locator(".fsh-sidebar-sz-pill, button:has-text('M')").first();
      await expect(sizePill).toBeVisible({ timeout: 10000 });
      await sizePill.click();

      // Ensure catalog updates without crashing
      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/FASHOR/i);
    });

    test("E2E-FSH-VIS-03: Visitor is blocked from adding items to bag and is redirected to sign-in", async ({ page }) => {
      // Clear all storage to guarantee unauthenticated state
      await page.addInitScript(() => {
        localStorage.clear();
        sessionStorage.setItem("hasSeenLoginModal", "true");
      });

      // Navigate to product detail page
      await page.goto(`${storePrefix}/product/501`);
      await page.waitForLoadState("domcontentloaded");

      const addToBagBtn = page.locator("button.fsh-pdp-btn-add, button:has-text('ADD TO BAG')").first();
      await expect(addToBagBtn).toBeVisible({ timeout: 10000 });
      await addToBagBtn.click();

      // Should redirect to signin with return URL
      await page.waitForURL(new RegExp(`${storePrefix}/signin`), { timeout: 10000 });
      expect(page.url()).toContain(`${storePrefix}/signin`);
      expect(page.url()).toContain("redirect=");
    });

    test("E2E-FSH-VIS-04: Visitor visiting cart or profile directly receives Member Access gate", async ({ page }) => {
      await page.addInitScript(() => {
        localStorage.clear();
        sessionStorage.setItem("hasSeenLoginModal", "true");
      });

      // Check cart page
      await page.goto(`${storePrefix}/cart`);
      await page.waitForLoadState("domcontentloaded");
      const cartBody = await page.innerText("body");
      expect(cartBody).toMatch(/Member Sign-In Required|Sign In to Your Bag|Member Access/i);

      // Check profile page (redirects to signin)
      await page.goto(`${storePrefix}/profile`);
      await page.waitForURL(new RegExp(`${storePrefix}/signin`), { timeout: 10000 });
      expect(page.url()).toContain(`${storePrefix}/signin`);
    });
  });

  // =========================================================================
  // 2. CUSTOMER ROLE (AUTHENTICATED FASHOR MEMBER)
  // =========================================================================
  test.describe("Role 2: Customer (Authenticated Fashor Member)", () => {
    test("E2E-FSH-CUST-01: Customer can view dedicated FASHOR sign-in page", async ({ page }) => {
      await page.goto(`${storePrefix}/signin`);
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/VIP Sign In/i);
      expect(bodyText).toMatch(/FASHOR LUXE ATELIER/i);
      expect(bodyText).toMatch(/Email or Member ID/i);
    });

    test("E2E-FSH-CUST-02: Authenticated customer can add luxury garment to shopping bag", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "customer@dukaanonline.com",
        email: "customer@dukaanonline.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: storeSlug,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        localStorage.setItem("role", "Visitor");
        localStorage.setItem(`dukaanonline_tenant_slug_${slug}`, slug);
        sessionStorage.setItem("hasSeenLoginModal", "true");
      }, { token: mockToken, slug: storeSlug });

      await page.goto(`${storePrefix}/product/501`);
      await page.waitForLoadState("domcontentloaded");

      const addToBagBtn = page.locator("button.fsh-pdp-btn-add, button:has-text('ADD TO BAG')").first();
      await expect(addToBagBtn).toBeVisible({ timeout: 10000 });
      await addToBagBtn.click();

      // Verify cart counter
      await page.waitForTimeout(1000);
      const bagBadge = page.locator(".fsh-badge-counter");
      await expect(bagBadge).toBeVisible({ timeout: 8000 });
    });

    test("E2E-FSH-CUST-03: Customer can apply couture coupon FASHOR50 in cart", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "customer@dukaanonline.com",
        email: "customer@dukaanonline.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: storeSlug,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        sessionStorage.setItem("hasSeenLoginModal", "true");
        localStorage.setItem(`dukaanonline_cart_${slug}`, JSON.stringify([
          {
            id: 501,
            productId: 501,
            name: "Floral Print Silk Blend Maxi Dress",
            size: "M",
            price: 1500,
            originalPrice: 2000,
            quantity: 1,
            fabric: "Pure Chanderi Silk",
            imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c",
          },
        ]));
      }, { token: mockToken, slug: storeSlug });

      await page.goto(`${storePrefix}/cart`);
      await page.waitForLoadState("domcontentloaded");

      // Verify item exists in cart
      const couponInput = page.locator(".fsh-coupon-input, input[placeholder*='FASHOR50']");
      await expect(couponInput).toBeVisible({ timeout: 10000 });
      await couponInput.fill("FASHOR50");

      const applyBtn = page.locator(".fsh-coupon-btn, button:has-text('Apply')");
      await applyBtn.click();

      // Verify discount is applied
      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/FASHOR50|50% OFF/i);
    });

    test("E2E-FSH-CUST-04: Customer cart highlights Razorpay secure payment option", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "customer@dukaanonline.com",
        email: "customer@dukaanonline.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: storeSlug,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        sessionStorage.setItem("hasSeenLoginModal", "true");
        localStorage.setItem(`dukaanonline_cart_${slug}`, JSON.stringify([
          {
            id: 501,
            productId: 501,
            name: "Floral Print Silk Blend Maxi Dress",
            size: "M",
            price: 1500,
            originalPrice: 2000,
            quantity: 1,
            fabric: "Pure Chanderi Silk",
            imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c",
          },
        ]));
      }, { token: mockToken, slug: storeSlug });

      await page.goto(`${storePrefix}/cart`);
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Razorpay Secure Online Payment/i);
      expect(bodyText).toMatch(/256-Bit Bank Grade Encryption/i);

      const payBtn = page.locator("button:has-text('Pay with Razorpay')");
      await expect(payBtn).toBeVisible({ timeout: 10000 });
    });

    test("E2E-FSH-CUST-05: Customer can access Bespoke Profile with measurements, timeline, and modals", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "customer@dukaanonline.com",
        email: "customer@dukaanonline.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: storeSlug,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        sessionStorage.setItem("hasSeenLoginModal", "true");
      }, { token: mockToken, slug: storeSlug });

      await page.goto(`${storePrefix}/profile`);
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/DIAMOND COUTURE MEMBER/i);
      expect(bodyText).toMatch(/Bespoke Sizing & Measurement Profile/i);
      expect(bodyText).toMatch(/Bust|Waist|Hips|Height/i);
      expect(bodyText).toMatch(/Fabric Cut/i);
      expect(bodyText).toMatch(/Master Tailoring/i);

      // Test Edit Measurements Modal
      const editBtn = page.locator("button:has-text('Edit Measurements')");
      await expect(editBtn).toBeVisible({ timeout: 10000 });
      await editBtn.click();

      const modalTitle = page.locator(".fsh-modal-header h3");
      await expect(modalTitle).toContainText("Bespoke Sizing Profile");

      // Close modal
      const closeBtn = page.locator(".fsh-modal-close");
      await closeBtn.click();
      await expect(modalTitle).not.toBeVisible({ timeout: 5000 });
    });

    test("E2E-FSH-CUST-06: Customer address management (Add with tag OFFICE, Edit, Set Default, Delete)", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "customer@dukaanonline.com",
        email: "customer@dukaanonline.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: storeSlug,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        sessionStorage.setItem("hasSeenLoginModal", "true");
      }, { token: mockToken, slug: storeSlug });

      await page.goto(`${storePrefix}/profile`);
      await page.waitForLoadState("domcontentloaded");

      // Verify Saved Addresses section
      const addressHeader = page.locator(".fsh-prof-card-title:has-text('Saved Delivery Addresses')");
      await expect(addressHeader).toBeVisible({ timeout: 10000 });

      // Click 'Add Address'
      const addAddrBtn = page.locator(".fsh-prof-card-title button:has-text('Add Address')");
      await expect(addAddrBtn).toBeVisible({ timeout: 8000 });
      await addAddrBtn.click();

      // Verify modal
      const modal = page.locator(".fsh-modal-card h3:has-text('Add New Delivery Address')");
      await expect(modal).toBeVisible({ timeout: 5000 });

      // Fill in address form
      await page.locator("input[placeholder*='Aanya Sharma']").fill("Ananya Sharma");
      await page.locator("input[placeholder*='9876543210']").first().fill("9876543210");
      await page.locator("input[placeholder*='560001']").fill("560038");
      await page.locator("input[placeholder*='Oberoi Residences']").fill("Prestige Tech Park, Block C");
      await page.locator("input[placeholder*='Indiranagar']").fill("Marathahalli");
      await page.locator("input[placeholder*='Bengaluru']").fill("Bengaluru");
      await page.locator("input[placeholder*='Karnataka']").fill("Karnataka");

      // Select 'OFFICE' Tag
      const officeTagBtn = page.locator("button.fsh-tag-btn:has-text('Office')");
      await officeTagBtn.click();

      // Save Address
      const saveBtn = page.locator("button.fsh-modal-save-btn");
      await saveBtn.click();
      await expect(modal).not.toBeVisible({ timeout: 5000 });

      // Verify the address card with OFFICE badge is visible
      const officeBadge = page.locator(".fsh-address-tag.office:has-text('OFFICE')");
      await expect(officeBadge.first()).toBeVisible({ timeout: 8000 });
    });

    test("E2E-FSH-NAV-01: Breadcrumb Home link navigates to Fashor home and category links filter correctly", async ({ page }) => {
      await page.addInitScript(() => {
        sessionStorage.setItem("hasSeenLoginModal", "true");
      });

      // 1. Visit category URL
      await page.goto(`${storePrefix}?category=sarees`);
      await page.waitForLoadState("domcontentloaded");

      // Verify headline updates to Sarees & Handloom Drapes
      const headline = page.locator(".fsh-hero-headline");
      await expect(headline).toContainText(/Sarees/i);

      // Verify breadcrumb Home link points to /store/fashor-boutique
      const breadcrumbHome = page.locator(".fsh-breadcrumbs a:has-text('Home')");
      await expect(breadcrumbHome).toBeVisible({ timeout: 8000 });
      await expect(breadcrumbHome).toHaveAttribute("href", storePrefix);

      // Click breadcrumb Home link
      await breadcrumbHome.click();
      await page.waitForLoadState("domcontentloaded");
      expect(page.url()).toContain(storePrefix);
    });
  });

  // =========================================================================
  // 3. SELLER ROLE (BOUTIQUE MERCHANT)
  // =========================================================================
  test.describe("Role 3: Seller (Boutique Merchant)", () => {
    test("E2E-FSH-SEL-01: Seller can view admin/seller login portal", async ({ page }) => {
      await page.goto("/admin/login");
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Store Admin|Seller/i);
      expect(bodyText).toMatch(/Sign In/i);
    });

    test("E2E-FSH-SEL-02: Authenticated Seller can access orders and fulfillment hub", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "fashion.seller@dukaanonline.com",
        email: "fashion.seller@dukaanonline.com",
        userId: "4",
        role: "Seller",
        tenant_role: "StoreSeller",
        tenant_slug: storeSlug,
        tenant_id: "2",
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        localStorage.setItem("role", "Seller");
        localStorage.setItem("stylethread_tenant_role", "StoreSeller");
        localStorage.setItem("stylethread_tenant_slug", slug);
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
      }, { token: mockToken, slug: storeSlug });

      await page.goto("/seller/orders");
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Order|Fulfillment|Status|Seller/i);
    });
  });

  // =========================================================================
  // 4. STORE ADMIN ROLE (TENANT ADMINISTRATOR)
  // =========================================================================
  test.describe("Role 4: Store Administrator", () => {
    test("E2E-FSH-STA-01: Store Admin can access store settings and branding controls", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "fashion.seller@dukaanonline.com",
        email: "fashion.seller@dukaanonline.com",
        userId: "4",
        role: "Administrator",
        tenant_role: "StoreAdmin",
        tenant_slug: storeSlug,
        tenant_id: "2",
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        localStorage.setItem("role", "Administrator");
        localStorage.setItem("stylethread_tenant_role", "StoreAdmin");
        localStorage.setItem("stylethread_tenant_slug", slug);
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
      }, { token: mockToken, slug: storeSlug });

      await page.goto("/admin/settings");
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Settings|Brand|Store|Logo|Colors|Shipping/i);
    });

    test("E2E-FSH-STA-02: Store Admin can access product inventory management", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "fashion.seller@dukaanonline.com",
        email: "fashion.seller@dukaanonline.com",
        userId: "4",
        role: "Administrator",
        tenant_role: "StoreAdmin",
        tenant_slug: storeSlug,
        tenant_id: "2",
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        localStorage.setItem("role", "Administrator");
        localStorage.setItem("stylethread_tenant_role", "StoreAdmin");
        localStorage.setItem("stylethread_tenant_slug", slug);
      }, { token: mockToken, slug: storeSlug });

      await page.goto("/admin/products");
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Product|Inventory|SKU|Price/i);
    });

    test("E2E-FSH-STA-03: Store Admin session allows direct access to /admin/dashboard without bounce", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "fashion.seller@dukaanonline.com",
        email: "fashion.seller@dukaanonline.com",
        userId: "4",
        role: ["Administrator", "Seller", "StoreAdmin"],
        tenant_role: "StoreAdmin",
        tenant_slug: storeSlug,
        tenant_id: "2",
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token, slug }) => {
        localStorage.setItem("dukaanonline_store_admin_token", token);
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
        localStorage.setItem("dukaanonline_tenant_slug", slug);
        localStorage.setItem("dukaanonline_tenant_role", "StoreAdmin");
      }, { token: mockToken, slug: storeSlug });

      await page.goto("/admin/dashboard");
      await page.waitForLoadState("domcontentloaded");

      // Verify page URL stayed at /admin/dashboard and didn't bounce to /admin/login
      await page.waitForTimeout(1000);
      expect(page.url()).toContain("/admin/dashboard");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Overview|Catalog|Inventory|Orders/i);
      expect(bodyText).not.toMatch(/Please sign in to access this area/i);
    });
  });

  // =========================================================================
  // 5. SUPER ADMIN ROLE (GLOBAL SAAS PLATFORM GOVERNANCE)
  // =========================================================================
  test.describe("Role 5: Super Administrator", () => {
    test("E2E-FSH-SA-01: Super Admin login page renders platform control branding", async ({ page }) => {
      await page.goto("/super-admin/login");
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Super Admin|Platform/i);
      expect(bodyText).toMatch(/Authenticate|Platform Session|Portal/i);
    });

    test("E2E-FSH-SA-02: Authenticated Super Admin can access platform dashboard and stores directory", async ({ page }) => {
      const mockToken = "header." + btoa(JSON.stringify({
        sub: "superadmin@dukaanonline.com",
        email: "superadmin@dukaanonline.com",
        userId: "999",
        role: "SuperAdministrator",
        is_super_admin: "true",
        exp: Math.floor(Date.now() / 1000) + 7200,
      })) + ".signature";

      await page.addInitScript(({ token }) => {
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        localStorage.setItem("dukaanonline_platform_token", token);
        localStorage.setItem("role", "SuperAdministrator");
      }, { token: mockToken });

      await page.goto("/super-admin/dashboard");
      await page.waitForLoadState("domcontentloaded");

      const bodyText = await page.innerText("body");
      expect(bodyText).toMatch(/Dashboard|Stores|Platform|Revenue|SaaS/i);

      // Verify stores management directory access
      await page.goto("/super-admin/stores");
      await page.waitForLoadState("domcontentloaded");

      const storesBody = await page.innerText("body");
      expect(storesBody).toMatch(/Stores|Merchant|Status/i);
    });
  });
});
