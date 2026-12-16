import axios from "axios";

const STORAGE_KEY = "dukaanonline_tenant_slug";

import { getStoredToken, decodeAuthToken } from "./Helper/authHelpers";

/**
 * Resolves active tenant slug from URL pathname, query, subdomain, token, or local storage.
 */
export function resolveActiveTenantSlug(): string {
  if (typeof window === "undefined") return "";

  const pathname = window.location.pathname.toLowerCase();

  // 0. Platform & Super Admin routes do NOT target an individual tenant store
  if (pathname.startsWith("/super-admin")) {
    return "";
  }

  // 1. Check URL route path (e.g. /store/:slug/...)
  const pathMatch = window.location.pathname.match(/^\/store\/([^/?#]+)/i);
  if (pathMatch && pathMatch[1]) {
    const slug = pathMatch[1].trim().toLowerCase();
    if (slug !== "requests" && slug !== "settings") {
      localStorage.setItem(STORAGE_KEY, slug);
      return slug;
    }
  }

  // 2. Check URL query params (?tenant=xyz or ?store=xyz)
  const urlParams = new URLSearchParams(window.location.search);
  const queryTenant = urlParams.get("tenant") || urlParams.get("store");
  if (queryTenant && queryTenant.trim()) {
    const slug = queryTenant.trim().toLowerCase();
    localStorage.setItem(STORAGE_KEY, slug);
    return slug;
  }

  // 3. Check Subdomain (e.g. freshmart.dukaanonline.com)
  const host = window.location.hostname.toLowerCase();
  if (host !== "localhost" && host !== "127.0.0.1") {
    const parts = host.split(".");
    if (parts.length > 2 && parts[0] !== "www") {
      const subdomainSlug = parts[0];
      localStorage.setItem(STORAGE_KEY, subdomainSlug);
      return subdomainSlug;
    }
  }

  // 4. Check active authenticated user token
  const token = getStoredToken();
  if (token) {
    const payload = decodeAuthToken(token);
    // SuperAdmin users operate platform-wide and are never scoped to a single tenant
    const isSuperAdminRole = Array.isArray(payload?.role)
      ? payload.role.includes("SuperAdministrator")
      : payload?.role === "SuperAdministrator";
    if (payload?.is_super_admin === "true" || isSuperAdminRole) {
      return "";
    }
    if (payload?.tenant_slug && payload.tenant_slug.trim()) {
      const tokenSlug = payload.tenant_slug.trim().toLowerCase();
      localStorage.setItem(STORAGE_KEY, tokenSlug);
      return tokenSlug;
    }
  }

  // 5. If on root marketing/landing or platform application pages without explicit store, return empty
  if (pathname === "/" || pathname === "/apply" || pathname === "/demo" || pathname === "/login") {
    return "";
  }

  // 6. Check LocalStorage fallback (only valid tenant slugs, ignore legacy "dukaanonline" strings)
  const storedSlug = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("stylethread_tenant_slug");
  if (storedSlug && storedSlug.trim() && storedSlug.trim().toLowerCase() !== "dukaanonline") {
    return storedSlug.trim().toLowerCase();
  }

  return "";
}

/**
 * Manually changes the active tenant slug in local storage and reloads/updates.
 */
export function setActiveTenantSlug(slug: string): void {
  if (typeof window === "undefined") return;
  const cleanSlug = slug.trim().toLowerCase();
  localStorage.setItem(STORAGE_KEY, cleanSlug);
}

/**
 * Global Axios interceptor ensuring every API request carries X-Tenant-Slug and Authorization headers.
 */
export function initTenantAxiosInterceptor(): void {
  axios.interceptors.request.use((config) => {
    const url = config.url || "";
    const isPlatformEndpoint =
      url.includes("/admin/auth/super-admin") ||
      url.includes("/admin/auth/store-admin-login") ||
      url.includes("/Tenant/requests") ||
      url.includes("/Tenant/apply") ||
      url.includes("/demo-bookings") ||
      url.includes("/PlatformSeed");

    const currentSlug = resolveActiveTenantSlug();
    if (currentSlug && !isPlatformEndpoint) {
      config.headers = config.headers || {};
      config.headers["X-Tenant-Slug"] = currentSlug;
    }
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      if (!config.headers["Authorization"]) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }
    return config;
  });
}
