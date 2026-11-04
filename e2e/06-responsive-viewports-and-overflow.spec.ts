import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "Mobile", width: 375, height: 812 },
  { name: "Tablet", width: 768, height: 1024 },
  { name: "Laptop", width: 1366, height: 768 },
  { name: "Desktop", width: 1920, height: 1080 },
];

const PAGES_TO_TEST = [
  "/",
  "/apply",
  "/apply/status",
  "/super-admin/login",
  "/admin/login",
  "/store/style-thread",
];

test.describe("Suite 6: Multi-Viewport Responsive & Zero Overflow Verification", () => {
  for (const vp of VIEWPORTS) {
    test.describe(`Viewport: ${vp.name} (${vp.width}x${vp.height})`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      for (const path of PAGES_TO_TEST) {
        test(`Zero horizontal overflow on ${path}`, async ({ page }) => {
          await page.goto(path);
          await page.waitForLoadState("domcontentloaded");

          // Evaluate horizontal overflow
          const isOverflowing = await page.evaluate(() => {
            const doc = document.documentElement;
            const body = document.body;
            const scrollW = Math.max(doc.scrollWidth, body ? body.scrollWidth : 0);
            const clientW = window.innerWidth;
            return scrollW > clientW + 1; // 1px tolerance for subpixel rounding
          });

          expect(isOverflowing).toBe(false);
        });
      }
    });
  }
});
