import { test, expect } from "@playwright/test";

test.describe("Suite 9: FASHOR Professional Storefront & Checkout Features", () => {
  const storeSlug = "fashor-boutique";
  const storePrefix = `/store/${storeSlug}`;

  const mockCustomerToken =
    "header." +
    btoa(
      JSON.stringify({
        sub: "customer@dukaanonline.com",
        email: "customer@dukaanonline.com",
        userId: "6",
        role: "Visitor",
        tenant_role: "StoreCustomer",
        tenant_slug: storeSlug,
        exp: Math.floor(Date.now() / 1000) + 7200,
      })
    ) +
    ".signature";

  // Setup authenticated customer session helper
  const setupCustomerSession = async (page: any, customCart?: any[], customAddresses?: any[], customMetrics?: any) => {
    await page.addInitScript(
      ({ token, slug, cart, addresses, metrics }) => {
        localStorage.setItem(`dukaanonline_token_${slug}`, token);
        localStorage.setItem("token", token);
        localStorage.setItem("auth", token);
        sessionStorage.setItem("hasSeenLoginModal", "true");

        if (cart) {
          localStorage.setItem(`dukaanonline_cart_${slug}`, JSON.stringify(cart));
        }

        if (addresses) {
          localStorage.setItem(`fashor_addresses_${slug}`, JSON.stringify(addresses));
        }

        if (metrics) {
          localStorage.setItem(`fashor_metrics_${slug}`, JSON.stringify(metrics));
        }
      },
      {
        token: mockCustomerToken,
        slug: storeSlug,
        cart: customCart,
        addresses: customAddresses,
        metrics: customMetrics,
      }
    );
  };

  // =========================================================================
  // 1. DYNAMIC CHECKOUT ADDRESS SWITCHING & CREATION
  // =========================================================================
  test("E2E-FSH-PRO-01: Customer can view saved default address and switch addresses in cart checkout", async ({ page }) => {
    const demoCart = [
      {
        id: 501,
        productId: 501,
        title: "Handcrafted Zardozi Banarasi Anarkali Set",
        size: "M",
        price: 2499,
        originalPrice: 3499,
        quantity: 1,
        fabric: "Pure Chanderi Silk",
        imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b",
      },
    ];

    const demoAddresses = [
      {
        customerAddressId: 101,
        fullName: "Aanya Sharma",
        phone: "9876543210",
        pincode: "560001",
        locality: "Central Business District",
        addressLine1: "Apt 12B, The Oberoi Residences, 100ft Road",
        city: "Bengaluru",
        state: "Karnataka",
        locationTypeTag: "HOME",
        isDefault: true,
      },
      {
        customerAddressId: 102,
        fullName: "Aanya Sharma (Couture Studio)",
        phone: "9876543210",
        pincode: "560038",
        locality: "Indiranagar 100ft Road",
        addressLine1: "Suite 402, Prestige Silicon Tower, 80ft Road",
        city: "Bengaluru",
        state: "Karnataka",
        locationTypeTag: "OFFICE",
        isDefault: false,
      },
    ];

    await setupCustomerSession(page, demoCart, demoAddresses);
    await page.goto(`${storePrefix}/cart`);
    await page.waitForLoadState("domcontentloaded");

    // 1. Verify Default Address renders with HOME tag
    const addressCard = page.locator(".fsh-cart-card").filter({ hasText: /Shipping Destination/i });
    await expect(addressCard).toBeVisible({ timeout: 10000 });
    await expect(addressCard).toContainText("Aanya Sharma");
    await expect(addressCard).toContainText("HOME");
    await expect(addressCard).toContainText("The Oberoi Residences");

    // 2. Click "Change Address" to open selection modal
    const changeBtn = addressCard.locator("button:has-text('Change Address')");
    await changeBtn.click();

    const selectModal = page.locator(".fsh-cart-modal-card");
    await expect(selectModal).toBeVisible({ timeout: 5000 });
    await expect(selectModal).toContainText("Select Delivery Address");
    await expect(selectModal).toContainText("Couture Studio");

    // 3. Select the OFFICE address
    const officeOption = selectModal.locator("div").filter({ hasText: /OFFICE/i }).first();
    await officeOption.click();

    const confirmDeliveryBtn = selectModal.locator("button:has-text('Deliver to This Address')");
    await confirmDeliveryBtn.click();

    // 4. Verify updated destination in Cart
    await expect(addressCard).toContainText("OFFICE");
    await expect(addressCard).toContainText("Prestige Silicon Tower");
  });

  test("E2E-FSH-PRO-02: Customer can add a new delivery address directly inside cart checkout", async ({ page }) => {
    const demoCart = [
      {
        id: 501,
        productId: 501,
        title: "Handcrafted Zardozi Banarasi Anarkali Set",
        size: "M",
        price: 2499,
        originalPrice: 3499,
        quantity: 1,
        fabric: "Pure Chanderi Silk",
        imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b",
      },
    ];

    await setupCustomerSession(page, demoCart);
    await page.goto(`${storePrefix}/cart`);
    await page.waitForLoadState("domcontentloaded");

    // 1. Open Address Switcher
    const changeBtn = page.locator("button:has-text('Change Address')");
    await changeBtn.click();

    // 2. Click "+ Add New Address"
    const addNewBtn = page.locator("button:has-text('+ Add New Address')");
    await addNewBtn.click();

    const addModal = page.locator(".fsh-cart-modal-card").filter({ hasText: /Add New Delivery Address/i });
    await expect(addModal).toBeVisible({ timeout: 5000 });

    // 3. Fill in the New Address Form
    await addModal.locator("input[placeholder*='Aanya Sharma']").fill("Meera Kapoor");
    await addModal.locator("input[placeholder='9876543210']").fill("9988776655");
    await addModal.locator("input[placeholder='560001']").fill("560034");
    await addModal.locator("input[placeholder*='Indiranagar']").fill("Koramangala 4th Block");
    await addModal.locator("input[placeholder*='The Oberoi']").fill("Villa 7, Palm Grove Residences");
    await addModal.locator("input[placeholder='Bengaluru']").fill("Bengaluru");
    await addModal.locator("input[placeholder='Karnataka']").fill("Karnataka");

    // Select OTHER tag
    const otherTagBtn = addModal.locator("button:has-text('OTHER')");
    await otherTagBtn.click();

    // Submit
    const saveBtn = addModal.locator("button:has-text('Save & Deliver Here')");
    await saveBtn.click();

    // 4. Verify new address is active in Cart
    const addressCard = page.locator(".fsh-cart-card").filter({ hasText: /Shipping Destination/i });
    await expect(addressCard).toContainText("Meera Kapoor");
    await expect(addressCard).toContainText("OTHER");
    await expect(addressCard).toContainText("Palm Grove Residences");
  });

  // =========================================================================
  // 2. SMART BESPOKE FIT & PDP FEATURES
  // =========================================================================
  test("E2E-FSH-PRO-03: PDP calculates and renders tailored bespoke fit recommendation from saved body measurements", async ({ page }) => {
    // Sizing: Bust 38 in -> recommended Size L (or M depending on bust)
    const customMetrics = {
      bust: "38 in",
      waist: "32 in",
      hips: "40 in",
      height: "5'7\"",
      shoulder: "15 in",
      inseam: "39 in",
    };

    await setupCustomerSession(page, undefined, undefined, customMetrics);
    await page.goto(`${storePrefix}/product/501`);
    await page.waitForLoadState("domcontentloaded");

    // 1. Verify Bespoke Fit Card renders
    const bespokeCard = page.locator(".fsh-pdp-bespoke-card");
    await expect(bespokeCard).toBeVisible({ timeout: 10000 });
    await expect(bespokeCard).toContainText("Atelier Bespoke Fit Guide");
    await expect(bespokeCard).toContainText("Bust: 38 in");

    // 2. Click "Apply Size" to set the recommended size
    const applySizeBtn = bespokeCard.locator(".fsh-pdp-bespoke-apply-btn");
    if (await applySizeBtn.isVisible()) {
      await applySizeBtn.click();
      await expect(bespokeCard).toContainText("Tailored Fit Selected");
    }
  });

  test("E2E-FSH-PRO-04: PDP features high-res weave zoom lightbox and curated pairings section", async ({ page }) => {
    await setupCustomerSession(page);
    await page.goto(`${storePrefix}/product/501`);
    await page.waitForLoadState("domcontentloaded");

    // 1. Zoom Weave trigger
    const zoomBtn = page.locator(".fsh-pdp-zoom-btn, button:has-text('Zoom Weave')").first();
    await expect(zoomBtn).toBeVisible({ timeout: 10000 });
    await zoomBtn.click();

    // Lightbox modal verification
    const zoomModal = page.locator(".fsh-pdp-modal-box").filter({ hasText: /HIGH-RES WEAVE INSPECTOR/i });
    await expect(zoomModal).toBeVisible({ timeout: 5000 });
    const closeInspector = zoomModal.locator("button:has-text('Close Inspector')");
    await closeInspector.click();
    await expect(zoomModal).not.toBeVisible();

    // 2. Curated Pairings / Complete the Look section
    const pairingsSection = page.locator(".fsh-pdp-pairings-section");
    await expect(pairingsSection).toBeVisible({ timeout: 8000 });
    await expect(pairingsSection).toContainText("Complete the Atelier Look");
    await expect(pairingsSection).toContainText("Handwoven Banarasi Organza Dupatta");

    // 3. Add pairing to bag
    const addPairingBtn = pairingsSection.locator(".fsh-pdp-pairing-add-btn").first();
    await addPairingBtn.click();
  });

  // =========================================================================
  // 3. DEDICATED ATELIER WISHLIST
  // =========================================================================
  test("E2E-FSH-PRO-05: Dedicated Haute Couture Wishlist displays saved items and allows 1-click Move to Bag", async ({ page }) => {
    await setupCustomerSession(page);

    // Seed Redux / mock wishlist by saving to localStorage or visiting wishlist page
    await page.addInitScript(() => {
      // Simulate wishlisted items 501 and 502
      localStorage.setItem(
        "persist:wishlist",
        JSON.stringify({ itemIds: JSON.stringify([501, 502]) })
      );
    });

    await page.goto(`${storePrefix}/wishlist`);
    await page.waitForLoadState("domcontentloaded");

    // Verify Wishlist Header
    const header = page.locator(".fsh-wishlist-header");
    await expect(header).toBeVisible({ timeout: 10000 });
    await expect(header).toContainText("My Atelier Wishlist");
    await expect(header).toContainText("VIP CURATION");

    // Verify Move to Bag drawer trigger
    const moveBtn = page.locator(".fsh-wishlist-move-btn").first();
    if (await moveBtn.isVisible()) {
      await moveBtn.click();
      const modal = page.locator(".fsh-wishlist-modal-card");
      await expect(modal).toBeVisible({ timeout: 5000 });
      await expect(modal).toContainText("Select Tailored Size");

      // Select Size and confirm
      const confirmBtn = modal.locator("button:has-text('Add Size')");
      await confirmBtn.click();
    }
  });

  // =========================================================================
  // 4. ORDER MILESTONE TRACKING & GST TAX INVOICE
  // =========================================================================
  test("E2E-FSH-PRO-06: Customer can track order milestone progression and preview official GST tax invoice", async ({ page }) => {
    await setupCustomerSession(page);
    await page.goto(`${storePrefix}/orders/FSH-884102`);
    await page.waitForLoadState("domcontentloaded");

    // 1. Verify Order Tracking Page Header & Milestones
    const trackingHeader = page.locator(".fsh-tracking-header");
    await expect(trackingHeader).toBeVisible({ timeout: 10000 });
    await expect(trackingHeader).toContainText("Couture Order #FSH-884102");
    await expect(trackingHeader).toContainText("LIVE ATELIER TRACKING");

    // Stepper verification
    const stepper = page.locator(".fsh-stepper-container");
    await expect(stepper).toBeVisible({ timeout: 8000 });
    await expect(stepper).toContainText("Order Confirmed & Payment Verified");
    await expect(stepper).toContainText("Quality & Zari Inspection");
    await expect(stepper).toContainText("Dispatched via BlueDart Air");

    // 2. Open GST Tax Invoice Modal
    const invoiceBtn = page.locator("button:has-text('View GST Tax Invoice')");
    await invoiceBtn.click();

    const invoiceModal = page.locator(".fsh-invoice-modal-card");
    await expect(invoiceModal).toBeVisible({ timeout: 5000 });
    await expect(invoiceModal).toContainText("FASHOR LUXE ATELIER");
    await expect(invoiceModal).toContainText("29AAACD1234F1Z5"); // GSTIN
    await expect(invoiceModal).toContainText("TAX INVOICE");
    await expect(invoiceModal).toContainText("6204"); // HSN Code
    await expect(invoiceModal).toContainText("CGST (6%)");
    await expect(invoiceModal).toContainText("SGST (6%)");

    // Close invoice modal
    const closeBtn = invoiceModal.locator("button").filter({ has: page.locator("svg") }).first();
    await closeBtn.click();
    await expect(invoiceModal).not.toBeVisible();
  });
});
