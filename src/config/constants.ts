/**
 * DukaanOnline Frontend Core Constants
 */

export const APP_CONFIG = {
  APP_NAME: "DukaanOnline",
  PLATFORM_NAME: "DukaanOnline Multi-Tenant Platform",
  DEFAULT_STORE_NAME: "DukaanOnline",
  DEFAULT_STORE_SLUG: "dukaanonline",
  DEFAULT_CURRENCY: "INR",
  CURRENCY_SYMBOL: "₹",
  DEFAULT_PAGE_SIZE: 12,
  ADMIN_PAGE_SIZE: 10,
  MAX_CART_ITEMS_PER_PRODUCT: 5,
  RETURN_WINDOW_DAYS: 15,
} as const;

export const STORAGE_KEYS = {
  AUTH_TOKEN: "token",
  CUSTOMER_DATA: "customerData",
  ROLE: "role",
  TENANT_SLUG: "tenant_slug",
  TENANT_ROLE: "tenant_role",
  ACTIVE_STORE: "active_store",
  STORE_NAME: "store_name",
  THEME: "theme",
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;
