import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./Pages/Login/useAuth";
import { getStoredToken, decodeAuthToken } from "./Utils/Helper/authHelpers";

interface PublicRouteProps {
  element: React.ComponentType | React.ReactElement;
  redirectTo?: string;
  portalType?: "super-admin" | "store-admin" | "customer";
}

/**
 * Route wrapper that prevents authenticated users from accessing
 * redundant guest-only pages like /signin, /signup, /forgot-password.
 * If user already has an active token matching the portal scope, redirects them to their dashboard directly.
 */
const PublicRoute: React.FC<PublicRouteProps> = ({
  element,
  redirectTo,
  portalType = "customer"
}) => {
  const { token, role, tenantRole, tenantSlug } = useAuth();
  const activeToken = token || getStoredToken();
  const activePayload = activeToken ? decodeAuthToken(activeToken) : null;
  const activeRole = role || (Array.isArray(activePayload?.role) ? activePayload.role[0] : activePayload?.role);
  const activeTenantRole = tenantRole || activePayload?.tenant_role;
  const activeTenantSlug = tenantSlug || activePayload?.tenant_slug;

  if (activeToken) {
    if (redirectTo) {
      return <Navigate to={redirectTo} replace />;
    }

    if (portalType === "super-admin") {
      // Only redirect if already authenticated as SuperAdministrator
      if (activeRole === "SuperAdministrator" || activePayload?.is_super_admin === "true") {
        return <Navigate to="/super-admin/dashboard" replace />;
      }
      // Otherwise, allow user to log in as Super Admin
      return React.isValidElement(element) ? element : React.createElement(element);
    }

    if (portalType === "store-admin") {
      // Only redirect if already authenticated as StoreAdmin / Administrator
      if (activeRole === "Administrator" || activeRole === "SuperAdministrator" || activeTenantRole === "StoreAdmin") {
        return <Navigate to={activeRole === "SuperAdministrator" ? "/super-admin/dashboard" : "/admin/dashboard"} replace />;
      }
      // Otherwise, allow user to log in as Store Admin
      return React.isValidElement(element) ? element : React.createElement(element);
    }

    // Default customer guest route (/store/:storeSlug/signin, signup, etc.)
    if (activeRole === "SuperAdministrator" || activePayload?.is_super_admin === "true") {
      return <Navigate to="/super-admin/dashboard" replace />;
    }

    if (activeRole === "Administrator" || activeTenantRole === "StoreAdmin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (activeRole === "Seller" || activeRole === "StoreSeller" || activeTenantRole === "StoreSeller" || activeTenantRole === "Seller") {
      const slug = activeTenantSlug || "style-thread";
      return <Navigate to={`/store/${slug}/seller/dashboard`} replace />;
    }

    const slug = activeTenantSlug || "style-thread";
    return <Navigate to={`/store/${slug}`} replace />;
  }

  return React.isValidElement(element) ? element : React.createElement(element);
};

export default PublicRoute;
