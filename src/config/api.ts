/**
 * DukaanOnline API Configuration & Endpoint Registry
 */

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL && import.meta.env.VITE_API_BASE_URL.trim() !== "")
    ? import.meta.env.VITE_API_BASE_URL
    : "https://localhost:44314";

export const API_TIMEOUT_MS = 15000;

export const ENDPOINTS = {
  // Tenant
  TENANT: {
    CURRENT: "/api/Tenant/current",
    ALL: "/api/Tenant",
    BY_ID_OR_SLUG: (idOrSlug: string | number) => `/api/Tenant/${idOrSlug}`,
    CREATE: "/api/Tenant",
    UPDATE_CURRENT_SETTINGS: "/api/Tenant/settings",
    UPDATE_SETTINGS: (tenantId: number) => `/api/Tenant/${tenantId}/settings`,
    CHECK_SLUG: "/api/Tenant/requests/check-slug",
    APPLY: "/api/Tenant/requests",
    STATUS: "/api/Tenant/requests/status",
    RESUBMIT: (ref: string) => `/api/Tenant/requests/${ref}/resubmit`,
    REQUESTS: "/api/Tenant/requests",
    REQUEST_BY_ID: (id: number) => `/api/Tenant/requests/${id}`,
    REQUEST_INFO: (id: number) => `/api/Tenant/requests/${id}/request-info`,
    APPROVE: (id: number) => `/api/Tenant/requests/${id}/approve`,
    ASSIGN_ADMIN: (id: number) => `/api/Tenant/requests/${id}/assign-admin`,
    REJECT: (id: number) => `/api/Tenant/requests/${id}/reject`,
    ELIGIBLE_ADMINS: "/api/Tenant/eligible-admins",
    MEMBERSHIPS: (tenantId: number) => `/api/Tenant/${tenantId}/memberships`,
    ASSIGN_ROLE: (tenantId: number) => `/api/Tenant/${tenantId}/assign-role`,
    REVOKE_ROLE: (tenantId: number) => `/api/Tenant/${tenantId}/revoke-role`,
    AUDIT_LOGS: "/api/Tenant/audit-logs",
    TENANT_AUDIT_LOGS: (tenantId: number) => `/api/Tenant/${tenantId}/audit-logs`,
  },

  // Auth
  AUTH: {
    SUPER_ADMIN_LOGIN: "/api/admin/auth/super-admin/login",
    STORE_ADMIN_LOGIN: "/api/admin/auth/store-admin/login",
    SUPER_ADMIN_ME: "/api/admin/auth/super-admin/me",
    LOGIN: "/api/User/Login",
    REGISTER: "/api/User/Register",
    FORGOT_PASSWORD: "/api/User/ForgotPassword",
    RESET_PASSWORD: "/api/User/ResetPassword",
    CHANGE_PASSWORD: "/api/User/ChangePassword",
  },

  // Products & Catalog
  PRODUCTS: {
    LIST: "/api/Product",
    DETAIL: (id: number) => `/api/Product/${id}`,
    CREATE: "/api/Product",
    UPDATE: (id: number) => `/api/Product/${id}`,
    DELETE: (id: number) => `/api/Product/${id}`,
    DROPDOWNS: "/api/Dropdown",
  },

  // Orders
  ORDERS: {
    CREATE: "/api/Orders",
    CUSTOMER_ORDERS: "/api/Orders/customer",
    DETAIL: (id: number) => `/api/Orders/${id}`,
    SELLER_ORDERS: "/api/Orders/seller",
    UPDATE_STATUS: (id: number) => `/api/Orders/${id}/status`,
  },

  // Cart
  CART: {
    GET: (customerId: number) => `/api/Cart/${customerId}`,
    ADD: "/api/Cart",
    UPDATE: "/api/Cart",
    REMOVE: (cartId: number) => `/api/Cart/${cartId}`,
  },

  // Coupons
  COUPONS: {
    ACTIVE: "/api/Coupons",
    VALIDATE: "/api/Coupons/validate",
    CREATE: "/api/Coupons",
    DEACTIVATE: (id: number) => `/api/Coupons/${id}`,
  },

  // Returns
  RETURNS: {
    CREATE: "/api/Returns",
    CUSTOMER_RETURNS: "/api/Returns/customer",
    ORDER_RETURN: (orderId: number) => `/api/Returns/order/${orderId}`,
    SELLER_RETURNS: "/api/Returns/seller",
    APPROVE: (id: number) => `/api/Returns/${id}/approve`,
    REJECT: (id: number) => `/api/Returns/${id}/reject`,
    REFUND: (id: number) => `/api/Returns/${id}/receive-and-refund`,
    DISPUTE: (id: number) => `/api/Returns/${id}/dispute`,
    ARBITRATE: (id: number) => `/api/Returns/${id}/arbitrate`,
  },

  // Analytics
  ANALYTICS: {
    PLATFORM: "/api/Analytics/platform",
    SELLER: "/api/Analytics/seller",
    LOW_STOCK: "/api/Analytics/low-stock",
    TRIGGER_ALERT: "/api/Analytics/stock-alerts/trigger",
    BACKGROUND_JOBS_STATUS: "/api/Analytics/background-jobs/status",
    BACKGROUND_JOBS_RUN: "/api/Analytics/background-jobs/run-now",
  },
} as const;
