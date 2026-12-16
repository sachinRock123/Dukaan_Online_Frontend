export interface DecodedAuthToken {
  sub?: string;
  email?: string;
  userId?: string;
  role?: string | string[];
  is_super_admin?: string;
  tenant_id?: string;
  tenant_slug?: string;
  tenant_role?: string;
  exp?: number;
}

export const safeDecodeBase64 = (str: string): string => {
  let output = str.replace(/-/g, "+").replace(/_/g, "/");
  switch (output.length % 4) {
    case 0:
      break;
    case 2:
      output += "==";
      break;
    case 3:
      output += "=";
      break;
    default:
      break;
  }
  try {
    return decodeURIComponent(
      atob(output)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
  } catch {
    return atob(output);
  }
};

export const decodeAuthToken = (token: string | null): DecodedAuthToken | null => {
  if (!token) return null;
  try {
    const cleanToken = token.startsWith('"') && token.endsWith('"') ? token.slice(1, -1) : token;
    const parts = cleanToken.split(".");
    if (parts.length < 2) return null;
    const jsonStr = safeDecodeBase64(parts[1]);
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
};

/**
 * Extracts the active store slug from current browser location pathname (/store/:slug/...)
 */
export const getActiveSlugFromUrl = (): string | null => {
  if (typeof window === "undefined") return null;
  const match = window.location.pathname.match(/\/store\/([^/]+)/);
  return match ? match[1] : null;
};

/**
 * Returns the scoped localStorage token key for the active storefront or platform
 */
export const getScopedTokenKey = (explicitSlug?: string | null): string => {
  const slug = explicitSlug || getActiveSlugFromUrl();
  if (slug) {
    return `dukaanonline_token_${slug}`;
  }
  // If in SuperAdmin or global administrative portal
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/super-admin")) {
    return "dukaanonline_platform_token";
  }
  // If in Store / Merchant Admin portal
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
    return "dukaanonline_store_admin_token";
  }
  return "token";
};

export const clearStoredAuth = (explicitSlug?: string | null) => {
  const slug = explicitSlug || getActiveSlugFromUrl() || localStorage.getItem("dukaanonline_tenant_slug");
  if (slug) {
    localStorage.removeItem(`dukaanonline_token_${slug}`);
    localStorage.removeItem(`dukaanonline_cart_${slug}`);
    localStorage.removeItem(`dukaanonline_cartCount_${slug}`);
    localStorage.removeItem(`dukaanonline_tenant_slug_${slug}`);
    localStorage.removeItem(`dukaanonline_tenant_role_${slug}`);
  }

  // Clear portal tokens
  localStorage.removeItem("dukaanonline_store_admin_token");
  localStorage.removeItem("dukaanonline_platform_token");

  // Clear global/legacy keys
  localStorage.removeItem("token");
  localStorage.removeItem("auth");
  localStorage.removeItem("cartItems");
  localStorage.removeItem("cartCount");
  localStorage.removeItem("dukaanonline_tenant_slug");
  localStorage.removeItem("dukaanonline_tenant_role");
  localStorage.removeItem("stylethread_tenant_slug");
  localStorage.removeItem("stylethread_tenant_role");
  sessionStorage.removeItem("dukaanonline_tenant_slug");
  sessionStorage.removeItem("stylethread_tenant_slug");
  sessionStorage.removeItem("hasSeenLoginModal");
};

export const getStoredToken = (explicitSlug?: string | null): string | null => {
  const isSuperAdminRoute = typeof window !== "undefined" && window.location.pathname.startsWith("/super-admin");
  const isStoreAdminRoute = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");

  let token: string | null = null;

  if (isSuperAdminRoute) {
    token = localStorage.getItem("dukaanonline_platform_token") || localStorage.getItem("token") || localStorage.getItem("auth");
  } else if (isStoreAdminRoute) {
    token = localStorage.getItem("dukaanonline_store_admin_token") || localStorage.getItem("token") || localStorage.getItem("auth");
    if (!token) {
      // Check if there is an active tenant slug with a store admin token
      const slug = explicitSlug || getActiveSlugFromUrl() || localStorage.getItem("dukaanonline_tenant_slug");
      if (slug) {
        token = localStorage.getItem(`dukaanonline_token_${slug}`);
      }
    }
  } else {
    const key = getScopedTokenKey(explicitSlug);
    token = localStorage.getItem(key);

    // If scoped key is empty and not on a store route, fallback to global token
    if (!token && !explicitSlug && !getActiveSlugFromUrl()) {
      token = localStorage.getItem("token") || localStorage.getItem("auth");
    }
  }

  if (!token) return null;

  // Clean if wrapped in extra quotes from previous JSON.stringify
  if (token.startsWith('"') && token.endsWith('"')) {
    try {
      const parsed = JSON.parse(token);
      token = typeof parsed === "string" ? parsed : token.slice(1, -1);
    } catch {
      token = token.slice(1, -1);
    }
  }

  if (!token || token === "null" || token === "undefined") {
    return null;
  }

  // Check if token has expired; if so, clear only that expired token silently
  const payload = decodeAuthToken(token);
  if (payload?.exp && typeof payload.exp === "number" && payload.exp < Math.floor(Date.now() / 1000)) {
    // Only remove the expired token key rather than wiping all storage
    if (isStoreAdminRoute) {
      localStorage.removeItem("dukaanonline_store_admin_token");
    } else if (isSuperAdminRoute) {
      localStorage.removeItem("dukaanonline_platform_token");
    } else if (explicitSlug) {
      localStorage.removeItem(`dukaanonline_token_${explicitSlug}`);
    }
    localStorage.removeItem("token");
    localStorage.removeItem("auth");
    return null;
  }

  return token;
};

export const setStoredAuth = (token: string, explicitSlug?: string | null) => {
  let cleanToken = token;
  if (cleanToken.startsWith('"') && cleanToken.endsWith('"')) {
    try {
      const parsed = JSON.parse(cleanToken);
      cleanToken = typeof parsed === "string" ? parsed : cleanToken.slice(1, -1);
    } catch {
      cleanToken = cleanToken.slice(1, -1);
    }
  }

  const payload = decodeAuthToken(cleanToken);
  const targetSlug = explicitSlug || payload?.tenant_slug || getActiveSlugFromUrl();
  const key = getScopedTokenKey(targetSlug);

  localStorage.setItem(key, cleanToken);

  const isSuperAdmin =
    payload?.is_super_admin === "true" ||
    (Array.isArray(payload?.role)
      ? payload.role.includes("SuperAdministrator")
      : payload?.role === "SuperAdministrator") ||
    (typeof window !== "undefined" && window.location.pathname.startsWith("/super-admin"));

  const isStoreAdmin =
    payload?.tenant_role === "StoreAdmin" ||
    (Array.isArray(payload?.role)
      ? payload.role.some((r) => r === "StoreAdmin" || r === "Administrator")
      : payload?.role === "StoreAdmin" || payload?.role === "Administrator") ||
    (typeof window !== "undefined" && window.location.pathname.startsWith("/admin"));

  if (isSuperAdmin) {
    localStorage.setItem("dukaanonline_platform_token", cleanToken);
    localStorage.setItem("token", cleanToken);
    localStorage.setItem("auth", cleanToken);
  }

  if (isStoreAdmin) {
    localStorage.setItem("dukaanonline_store_admin_token", cleanToken);
    localStorage.setItem("token", cleanToken);
    localStorage.setItem("auth", cleanToken);
  }

  // Also maintain legacy global keys for Super Admin or global redirects
  if (!targetSlug) {
    localStorage.setItem("token", cleanToken);
    localStorage.setItem("auth", cleanToken);
  }

  if (targetSlug) {
    localStorage.setItem(`dukaanonline_token_${targetSlug}`, cleanToken);
    localStorage.setItem(`dukaanonline_tenant_slug_${targetSlug}`, targetSlug);
    if (payload?.tenant_role) {
      localStorage.setItem(`dukaanonline_tenant_role_${targetSlug}`, payload.tenant_role);
    }
  }

  if (payload?.tenant_slug) {
    localStorage.setItem("dukaanonline_tenant_slug", payload.tenant_slug);
  }
  if (payload?.tenant_role) {
    localStorage.setItem("dukaanonline_tenant_role", payload.tenant_role);
  }
};

export const getStoredTenantSlug = (): string | null => {
  const currentSlug = getActiveSlugFromUrl();
  if (currentSlug) {
    return localStorage.getItem(`dukaanonline_tenant_slug_${currentSlug}`) || currentSlug;
  }
  return localStorage.getItem("dukaanonline_tenant_slug") || localStorage.getItem("stylethread_tenant_slug");
};

export const getStoredTenantRole = (): string | null => {
  const currentSlug = getActiveSlugFromUrl();
  if (currentSlug) {
    return localStorage.getItem(`dukaanonline_tenant_role_${currentSlug}`);
  }
  return localStorage.getItem("dukaanonline_tenant_role") || localStorage.getItem("stylethread_tenant_role");
};

/**
 * Scoped Cart Storage helpers for category isolation
 */
export const getScopedCart = (explicitSlug?: string | null): any[] => {
  const slug = explicitSlug || getActiveSlugFromUrl();
  const key = slug ? `dukaanonline_cart_${slug}` : "cartItems";
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const setScopedCart = (items: any[], explicitSlug?: string | null) => {
  const slug = explicitSlug || getActiveSlugFromUrl();
  const key = slug ? `dukaanonline_cart_${slug}` : "cartItems";
  localStorage.setItem(key, JSON.stringify(items));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cartUpdated"));
  }
};
