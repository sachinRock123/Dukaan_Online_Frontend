import React, { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import "./StoreAdminLayout.css";
import brandLogoLight from "../../assets/brand/dukaanonline-logo-light.svg";
import brandIcon from "../../assets/brand/dukaanonline-icon.svg";
import { useAuth } from "../../Pages/Login/useAuth";
import { useTenant } from "../../Context/TenantContext";
import {
  FaTachometerAlt,
  FaBoxOpen,
  FaThList,
  FaWarehouse,
  FaShoppingBag,
  FaUsers,
  FaChartLine,
  FaPalette,
  FaUserCircle,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaBars,
  FaExternalLinkAlt,
  FaStore,
} from "react-icons/fa";

export const StoreAdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { email, role, tenantRole, tenantSlug: authTenantSlug, logout } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const navigate = useNavigate();

  const isSeller =
    role === "Seller" ||
    role === "StoreSeller" ||
    tenantRole === "StoreSeller" ||
    tenantRole === "Seller";

  const effectiveSlug = activeSlug || authTenantSlug || "style-thread";
  const storeDisplayName = tenant?.storeName || (effectiveSlug === "style-thread" ? "StyleThread" : "Fashor Boutique & Trends");
  const storeLogo = tenant?.settings?.logoUrl || (effectiveSlug === "style-thread" ? "/assets/brands/stylethread/stylethread-icon.png" : null);

  const handleSignOut = () => {
    logout();
    navigate(isSeller ? `/store/${effectiveSlug}/signin` : `/admin/login?store=${effectiveSlug}`);
  };

  const allNavItems = [
    {
      to: "/admin/dashboard",
      label: isSeller ? "Seller Dashboard" : "Store Dashboard",
      icon: <FaTachometerAlt className="m-nav-icon" />,
    },
    {
      to: "/admin/products",
      label: "Product Catalog",
      icon: <FaBoxOpen className="m-nav-icon" />,
    },
    {
      to: "/admin/categories",
      label: "Categories",
      icon: <FaThList className="m-nav-icon" />,
    },
    {
      to: "/admin/inventory",
      label: "Inventory Health",
      icon: <FaWarehouse className="m-nav-icon" />,
    },
    {
      to: "/admin/orders",
      label: "Orders & Fulfillment",
      icon: <FaShoppingBag className="m-nav-icon" />,
    },
    {
      to: "/admin/customers",
      label: "Customers",
      icon: <FaUsers className="m-nav-icon" />,
      adminOnly: true,
    },
    {
      to: "/admin/analytics",
      label: "Sales Analytics",
      icon: <FaChartLine className="m-nav-icon" />,
    },
    {
      to: "/admin/store-settings",
      label: "Store Branding & Settings",
      icon: <FaPalette className="m-nav-icon" />,
      adminOnly: true,
    },
    {
      to: "/admin/profile",
      label: isSeller ? "Seller Profile" : "Admin Profile",
      icon: <FaUserCircle className="m-nav-icon" />,
    },
  ];

  const navItems = isSeller ? allNavItems.filter((item) => !item.adminOnly) : allNavItems;

  return (
    <div className="store-admin-layout">
      {/* Merchant / Seller Admin Sidebar */}
      <aside
        className={`m-sidebar ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        <div className="m-sidebar-header">
          <Link to="/admin/dashboard" className="m-sidebar-brand">
            {collapsed ? (
              <img
                src={brandIcon}
                alt="DukaanOnline"
                style={{ width: "32px", height: "32px" }}
              />
            ) : (
              <>
                <img
                  src={brandLogoLight}
                  alt="DukaanOnline"
                  className="m-sidebar-logo"
                />
                <span className="m-badge-pill">{isSeller ? "SELLER PORTAL" : "STORE ADMIN"}</span>
              </>
            )}
          </Link>
          <button
            className="m-sidebar-toggle-btn"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <FaChevronRight size={12} /> : <FaChevronLeft size={12} />}
          </button>
        </div>

        {/* Active Store Context Card */}
        {!collapsed && (
          <div className="m-store-card">
            <div className="m-store-info-top">
              <span className="m-store-label">Active Store</span>
              <span className="m-store-live-dot">● Active</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" }}>
              {storeLogo ? (
                <img
                  src={storeLogo}
                  alt={storeDisplayName}
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    objectFit: "contain",
                    background: "#ffffff",
                    padding: "3px",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    flexShrink: 0,
                  }}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    background: "rgba(255, 255, 255, 0.12)",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "0.85rem",
                    flexShrink: 0,
                  }}
                >
                  {storeDisplayName.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div style={{ minWidth: 0, flex: 1 }}>
                <h4
                  className="m-store-name"
                  title={storeDisplayName}
                  style={{ margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                >
                  {storeDisplayName}
                </h4>
                <span className="m-store-slug">/{effectiveSlug}</span>
              </div>
            </div>
          </div>
        )}

        <nav className="m-sidebar-nav">
          {!collapsed && (
            <div className="m-nav-section-title">
              {isSeller ? "Seller Operations" : "Store Management"}
            </div>
          )}
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `m-nav-item ${isActive ? "active" : ""}`
              }
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
            >
              {item.icon}
              {!collapsed && <span className="m-nav-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="m-sidebar-footer">
          <button
            className="m-nav-item"
            style={{ background: "none", border: "none", width: "100%", cursor: "pointer" }}
            onClick={handleSignOut}
            title={collapsed ? "Sign Out" : undefined}
          >
            <FaSignOutAlt className="m-nav-icon" style={{ color: "#ef4444" }} />
            {!collapsed && <span className="m-nav-label">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content & Top Bar */}
      <div className="m-main-wrapper">
        <header className="m-topbar">
          <div className="m-topbar-left">
            <button
              className="m-topbar-mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <FaBars />
            </button>
            <div className="m-store-badge">
              {storeLogo ? (
                <img
                  src={storeLogo}
                  alt={storeDisplayName}
                  style={{ width: "20px", height: "20px", borderRadius: "4px", objectFit: "contain", background: "#ffffff", padding: "1px" }}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <FaStore className="m-store-badge-icon" />
              )}
              <span>
                <strong>{storeDisplayName}</strong> ({effectiveSlug})
              </span>
            </div>
          </div>

          <div className="m-topbar-right">
            <a
              href={`/store/${effectiveSlug}`}
              className="btn-view-storefront"
              title="Open customer storefront view"
            >
              <FaExternalLinkAlt size={12} />
              <span>{isSeller ? "Back to Storefront" : "View Live Storefront"}</span>
            </a>

            <div className="m-user-chip">
              <div className="m-user-avatar">
                {(email || "A")[0].toUpperCase()}
              </div>
              <div className="m-user-info">
                <span className="m-user-email">{email || (isSeller ? "Seller" : "Store Admin")}</span>
                <span className="m-user-role-label">
                  {role === "SuperAdministrator"
                    ? "Super Admin"
                    : isSeller
                    ? "Seller"
                    : "Store Admin"}
                </span>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="m-logout-btn"
              title="Sign Out"
            >
              <FaSignOutAlt size={12} />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="m-content-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StoreAdminLayout;
