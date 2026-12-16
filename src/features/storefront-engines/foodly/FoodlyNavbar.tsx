import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../../Store/ConfigureStore";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useTenant } from "../../../Context/TenantContext";
import { CartItem } from "../../../Types/Interface/ICart";
import {
  FaSearch,
  FaUtensils,
  FaMotorcycle,
  FaShoppingBag,
  FaUser,
  FaBars,
  FaTimes,
  FaMapMarkerAlt,
  FaLeaf,
} from "react-icons/fa";
import "./FoodlyNavFooter.css";

export const FoodlyNavbar: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { token, role, tenantRole } = useAuth();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;

  const cartItems = useSelector(
    (state: RootState) => (state.cartItem?.list as CartItem[]) || []
  );
  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity ?? 0), 0);
  const cartSubtotal = cartItems.reduce((sum, item) => {
    const price = (item as any)?.product?.basePrice ?? 220;
    return sum + price * (item.quantity ?? 1);
  }, 0);

  const [deliveryMode, setDeliveryMode] = useState<"delivery" | "takeaway">("delivery");
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`${storePrefix}?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate(storePrefix);
    }
  };

  const isSeller =
    role === "Seller" ||
    role === "StoreSeller" ||
    tenantRole === "StoreSeller" ||
    tenantRole === "Seller";

  const brandName = tenant?.storeName || "Foodly";
  const brandLogo = tenant?.settings?.logoUrl;

  return (
    <header className="fd-navbar-root" role="banner">
      {/* 1. Main Foodly Top Bar */}
      <div className="fd-main-nav">
        {/* Brand Link */}
        <Link to={storePrefix} className="fd-brand-link" style={{ textDecoration: "none" }}>
          {brandLogo ? (
            <img
              src={brandLogo}
              alt={brandName}
              style={{ height: 36, width: "auto", objectFit: "contain", marginRight: 8 }}
              onError={(e) => {
                (e.target as HTMLElement).style.display = "none";
              }}
            />
          ) : (
            <div className="fd-brand-badge">🍕</div>
          )}
          <span className="fd-brand-title">
            {brandName}
          </span>
        </Link>

        {/* Mode Switcher */}
        <div className="fd-mode-switcher">
          <button
            type="button"
            className={`fd-mode-btn ${deliveryMode === "delivery" ? "active" : ""}`}
            onClick={() => setDeliveryMode("delivery")}
          >
            <FaMotorcycle />
            <span>Delivery (25-30m)</span>
          </button>
          <button
            type="button"
            className={`fd-mode-btn ${deliveryMode === "takeaway" ? "active" : ""}`}
            onClick={() => setDeliveryMode("takeaway")}
          >
            <FaShoppingBag />
            <span>Takeaway</span>
          </button>
        </div>

        {/* Location Chip */}
        <div className="fd-location-chip">
          <FaMapMarkerAlt style={{ color: "#f97316" }} />
          <span>
            Delivering to: <strong>Indiranagar, Bengaluru</strong>
          </span>
        </div>

        {/* Search Food */}
        <form className="fd-search-wrapper" onSubmit={handleSearchSubmit}>
          <FaSearch className="fd-search-icon" />
          <input
            type="text"
            className="fd-search-input"
            placeholder="Search pizza, pasta, biryani, burgers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>

        {/* Actions */}
        <div className="fd-actions">
          {/* Order Tray / Cart */}
          <Link to={`${storePrefix}/cart`} className="fd-order-tray-btn">
            <FaUtensils />
            <span>My Order</span>
            {cartCount > 0 && <span className="fd-tray-count">{cartCount}</span>}
            {cartCount > 0 && (
              <span className="fd-tray-price">₹{cartSubtotal}</span>
            )}
          </Link>

          {/* User Sign In / Profile */}
          {token ? (
            <Link
              to={isSeller ? `${storePrefix}/seller/dashboard` : `${storePrefix}/profile`}
              className="fd-user-btn"
            >
              <FaUser />
              <span>{isSeller ? "Kitchen Portal" : "Account"}</span>
            </Link>
          ) : (
            <Link to={`${storePrefix}/signin`} className="fd-user-btn">
              <FaUser />
              <span>Sign In</span>
            </Link>
          )}

          {/* Mobile Hamburger */}
          <button
            className="fd-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* 2. Secondary Dish Course Filter Bar */}
      <div className="fd-course-bar">
        <div className="fd-course-inner">
          <div className="fd-course-pills">
            <Link to={storePrefix} className="fd-course-pill active">
              🍽️ Full Menu
            </Link>
            <Link to={`${storePrefix}?search=main`} className="fd-course-pill">
              🍝 Main Dishes
            </Link>
            <Link to={`${storePrefix}?search=vegan`} className="fd-course-pill">
              🥗 Vegan &amp; Salads
            </Link>
            <Link to={`${storePrefix}?search=street`} className="fd-course-pill">
              🌮 Street Food
            </Link>
            <Link to={`${storePrefix}?search=dessert`} className="fd-course-pill">
              🍨 Desserts
            </Link>
            <Link to={`${storePrefix}?search=beverage`} className="fd-course-pill">
              🥤 Shakes &amp; Drinks
            </Link>
          </div>

          {/* Pure Veg Switch */}
          <label className="fd-veg-toggle">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => {
                setVegOnly(e.target.checked);
                if (e.target.checked) {
                  navigate(`${storePrefix}?search=veg`);
                } else {
                  navigate(storePrefix);
                }
              }}
              style={{ accentColor: "#22c55e", cursor: "pointer" }}
            />
            <FaLeaf style={{ color: "#22c55e" }} />
            <span style={{ fontWeight: 700, color: vegOnly ? "#4ade80" : "#a1a1aa" }}>
              Pure Veg Only
            </span>
          </label>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{ background: "#18181b", borderTop: "1px solid #27272a", padding: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <Link to={storePrefix} className="fd-course-pill" onClick={() => setMobileMenuOpen(false)}>
              🍽️ Full Menu
            </Link>
            <Link to={`${storePrefix}?search=main`} className="fd-course-pill" onClick={() => setMobileMenuOpen(false)}>
              🍝 Main Dishes
            </Link>
            <Link to={`${storePrefix}?search=vegan`} className="fd-course-pill" onClick={() => setMobileMenuOpen(false)}>
              🥗 Vegan &amp; Salads
            </Link>
            <Link to={`${storePrefix}?search=street`} className="fd-course-pill" onClick={() => setMobileMenuOpen(false)}>
              🌮 Street Food
            </Link>
            <Link to={`${storePrefix}?search=dessert`} className="fd-course-pill" onClick={() => setMobileMenuOpen(false)}>
              🍨 Desserts
            </Link>
            <Link to={`${storePrefix}?search=beverage`} className="fd-course-pill" onClick={() => setMobileMenuOpen(false)}>
              🥤 Shakes &amp; Drinks
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default FoodlyNavbar;
