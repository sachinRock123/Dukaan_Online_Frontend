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
    // 1. Resolve and attach active tenant slug
    const currentSlug = resolveActiveTenantSlug();
    if (currentSlug && !config.headers["X-Tenant-Slug"]) {
      config.headers["X-Tenant-Slug"] = currentSlug;
    }

    // 2. Attach JWT auth token if available
    const token = getStoredToken();
    if (token && !config.headers.Authorization) {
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
      // Don't loop redirect if already on login/auth endpoints
      const url = error.config?.url || "";
      const isAuthRequest = url.includes("/auth/") || url.includes("/Login");
      if (!isAuthRequest && typeof window !== "undefined") {
        clearStoredAuth();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
