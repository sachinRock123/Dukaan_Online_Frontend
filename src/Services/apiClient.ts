import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL, API_TIMEOUT_MS } from "../config/api";
import { resolveActiveTenantSlug } from "../Utils/tenantHelper";
import { getStoredToken, clearStoredAuth } from "../Utils/Helper/authHelpers";

/**
 * Unified Axios API Client for DukaanOnline
 * Automatically applies X-Tenant-Slug and Authorization headers to every request.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const url = config.url || "";
    const isPlatformEndpoint =
      url.includes("/admin/auth/super-admin") ||
      url.includes("/admin/auth/store-admin-login") ||
      url.includes("/Tenant/requests") ||
      url.includes("/Tenant/apply") ||
      url.includes("/demo-bookings") ||
      url.includes("/PlatformSeed");

    // 1. Resolve and attach active tenant slug only for store-scoped requests
    const currentSlug = resolveActiveTenantSlug();
    if (currentSlug && !isPlatformEndpoint && !config.headers["X-Tenant-Slug"]) {
      config.headers["X-Tenant-Slug"] = currentSlug;
    }

    // 2. Attach JWT auth token if available
    const token = getStoredToken();
    if (token && (!config.headers.Authorization || config.headers.Authorization === "Bearer undefined")) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: unknown) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Only clear auth on explicit session identity verification endpoints (/me)
      const url = error.config?.url || "";
      const isSessionVerificationEndpoint =
        url.includes("/admin/auth/super-admin/me") ||
        url.includes("/auth/me") ||
        url.includes("/api/Auth/Me");

      if (isSessionVerificationEndpoint && typeof window !== "undefined") {
        clearStoredAuth();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
