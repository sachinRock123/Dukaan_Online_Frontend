import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./Pages/Login/useAuth";
import NoContentFound from "./NoContentFound";
import { useEffect, useRef, useState } from "react";
import LoadingBar, { LoadingBarRef } from "react-top-loading-bar";
import React from "react";
import { useToast } from "./Utils/Helper/ToastNotifications";
import { getStoredToken, decodeAuthToken } from "./Utils/Helper/authHelpers";

interface ProtectedRouteProps {
  element?: React.ComponentType<any> | React.FC<any>;
  children?: React.ReactNode;
  allowedRoles: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  element: Element,
  children,
  allowedRoles
}) => {
  const { role, roles = [], tenantRole, token } = useAuth();
  const location = useLocation();
  const loadingRef = useRef<LoadingBarRef | null>(null);
  const [redirect, setRedirect] = useState(false);
  const { showToast } = useToast();

  const activeToken = token || getStoredToken();

  useEffect(() => {
    if (!activeToken) {
      loadingRef.current?.continuousStart();
      const timer = setTimeout(() => {
        // Double-check latest token from storage before showing unauthorized toast or redirecting
        const latestToken = getStoredToken();
        if (!latestToken) {
          showToast("error", "Please sign in to access this area.");
          loadingRef.current?.complete();
          setRedirect(true);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [activeToken, showToast]);

  if (!activeToken) {
    if (redirect) {
      const path = location.pathname;

      // Platform Super Admin routes
      if (path.startsWith("/super-admin") || path === "/store-settings") {
        return <Navigate to="/super-admin/login" replace />;
      }

      // Merchant / Store Admin routes
      if (path.includes("/admin") || (allowedRoles.includes("StoreAdmin") && !allowedRoles.includes("Visitor"))) {
        const storeMatch = path.match(/^\/store\/([^/?#]+)/i);
        const query = storeMatch ? `?store=${storeMatch[1]}` : "";
        return <Navigate to={`/admin/login${query}`} replace />;
      }

      // Store-scoped customer routes
      const storeMatch = path.match(/^\/store\/([^/?#]+)/i);
      const storeSlug = storeMatch ? storeMatch[1] : "style-thread";
      return <Navigate to={`/store/${storeSlug}/signin`} replace />;
    }

    return <LoadingBar color="#f11946" ref={loadingRef} />;
  }

  // Check role-based permission
  const activePayload = decodeAuthToken(activeToken);
  const payloadRoles = Array.isArray(activePayload?.role)
    ? activePayload.role
    : activePayload?.role
    ? [activePayload.role]
    : [];

  const userRoles = Array.from(
    new Set([
      ...roles,
      ...payloadRoles,
      role,
      tenantRole,
      activePayload?.tenant_role,
      activePayload?.is_super_admin === "true" ? "SuperAdministrator" : null,
    ].filter(Boolean))
  ) as string[];

  const hasAccess = allowedRoles.some((r) => userRoles.includes(r));
  if (!hasAccess) {
    return <NoContentFound />;
  }

  return (
    <>
      <LoadingBar color="#f11946" ref={loadingRef} />
      {Element ? <Element /> : children}
    </>
  );
};

export default ProtectedRoute;
