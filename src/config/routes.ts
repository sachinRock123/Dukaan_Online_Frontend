/**
 * DukaanOnline Frontend Route Definitions & URL Builders
 */

export const ROUTES = {
  // Public Landing & Tenant Directory
  HOME: "/",
  ALL_STORES: "/stores",
  APPLY_STORE: "/apply",
  APPLICATION_STATUS: "/apply/status",

  // Super Admin Control Center
  SUPER_ADMIN: {
    LOGIN: "/super-admin/login",
    DASHBOARD: "/super-admin/dashboard",
    APPLICATIONS: "/super-admin/applications",
    STORES: "/super-admin/stores",
    STORE_DETAILS: (id: number | string) => `/super-admin/stores/${id}`,
    ADMINS: "/super-admin/admins",
    ASSIGNMENTS: "/super-admin/assignments",
    SETTINGS: "/super-admin/settings",
    AUDIT_LOGS: "/super-admin/audit-logs",
  },

  // Store Admin Portal
  STORE_ADMIN: {
    LOGIN: "/admin/login",
    DASHBOARD: "/admin/dashboard",
    PRODUCTS: "/admin/products",
    NEW_PRODUCT: "/admin/products/new",
    EDIT_PRODUCT: (id: number | string) => `/admin/products/edit/${id}`,
    CATEGORIES: "/admin/categories",
    INVENTORY: "/admin/inventory",
    ORDERS: "/admin/orders",
    CUSTOMERS: "/admin/customers",
    ANALYTICS: "/admin/analytics",
    SETTINGS: "/admin/store-settings",
    PROFILE: "/admin/profile",
  },

  // Storefront & Customer Experience
  STOREFRONT: {
    ROOT: (slug: string = "style-thread") => `/store/${slug}`,
    PRODUCTS: (slug: string = "style-thread") => `/store/${slug}/products`,
    PRODUCT_DETAIL: (slug: string = "style-thread", id: number | string = ":id") => `/store/${slug}/product/${id}`,
    CART: (slug: string = "style-thread") => `/store/${slug}/cart`,
    CHECKOUT: (slug: string = "style-thread") => `/store/${slug}/checkout`,
    WISHLIST: (slug: string = "style-thread") => `/store/${slug}/wishlist`,
    ORDERS: (slug: string = "style-thread") => `/store/${slug}/orders`,
    ORDER_DETAIL: (slug: string = "style-thread", id: number | string = ":id") => `/store/${slug}/order/${id}`,
    PROFILE: (slug: string = "style-thread") => `/store/${slug}/profile`,
    SIGNIN: (slug: string = "style-thread") => `/store/${slug}/signin`,
    SIGNUP: (slug: string = "style-thread") => `/store/${slug}/signup`,
    FORGOT_PASSWORD: (slug: string = "style-thread") => `/store/${slug}/forgot-password`,
    RESET_PASSWORD: (slug: string = "style-thread") => `/store/${slug}/reset-password`,
    RETURNS: (slug: string = "style-thread") => `/store/${slug}/returns`,
  },
} as const;
