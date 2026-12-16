import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../../Store/ConfigureStore";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useTenant } from "../../../Context/TenantContext";
import { CartItem } from "../../../Types/Interface/ICart";
import {
  FaSearch,
  FaHeart,
  FaShoppingCart,
  FaUser,
  FaBars,
  FaTimes,
  FaMapMarkerAlt,
} from "react-icons/fa";
import "./FreshMartNavFooter.css";

export const FreshMartNavbar: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { token, role, tenantRole } = useAuth();

  const currentSlug = activeSlug || tenant?.slug || "freshmart";
  const storePrefix = `/store/${currentSlug}`;

  const cartItems = useSelector(
    (state: RootState) => (state.cartItem?.list as CartItem[]) || []
  );
  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity ?? 0), 0);
  const wishlistCount = useSelector(
    (state: RootState) => state.wishlist?.itemIds?.length ?? 0
  );

  // Approximate cart subtotal
  const cartSubtotal = cartItems.reduce((sum, item) => {
    const price = (item as any)?.product?.basePrice ?? 38;
    return sum + price * (item.quantity ?? 1);
  }, 0);

  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const brandName = tenant?.storeName || "FreshMart";
  const brandLogo = tenant?.settings?.logoUrl;

  return (
    <header className="fm-navbar-root" role="banner">
      {/* 1. Top Utility Ribbon: 15-Minute Delivery & Pincode */}
      <div className="fm-top-utility">
        <div className="fm-top-utility-left">
          <span className="fm-delivery-chip">
            ⚡ 15-Minute Instant Grocery Delivery
          </span>
          <span style={{ color: "#9ca3af" }}>|</span>
          <span className="fm-location-text">
            <FaMapMarkerAlt style={{ marginRight: 4, color: "#16a34a" }} />
            Delivering to: <strong>Indiranagar, Bengaluru (560038)</strong>
          </span>
        </div>
        <div className="fm-top-utility-right">
          <select className="fm-lang-select" aria-label="Select Language" defaultValue="en">
            <option value="en">🇮🇳 English (IN)</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="kn">ಕನ್ನಡ (Kannada)</option>
          </select>
          <span style={{ color: "#cbd5e1" }}>|</span>
          <Link to={`${storePrefix}/about`} style={{ color: "#166534", textDecoration: "none", fontSize: "0.75rem", fontWeight: 600 }}>
            Help &amp; Support
          </Link>
        </div>
      </div>

      {/* 2. Main Brand Bar with Logo, Wide Search & Action Pills */}
      <div className="fm-main-nav">
        {/* Brand Logo */}
        <Link to={storePrefix} className="fm-brand-link" style={{ textDecoration: "none" }}>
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
            <div className="fm-logo-badge">🌱</div>
          )}
          <span className="fm-brand-title">
            {brandName}
          </span>
        </Link>

        {/* Search Bar */}
        <form className="fm-search-wrapper" onSubmit={handleSearchSubmit}>
          <FaSearch className="fm-search-icon" />
          <input
            type="text"
            className="fm-search-input"
            placeholder="Search fresh vegetables, organic milk, atta, spices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="fm-search-btn">
            Search
          </button>
        </form>

        {/* Action Pills */}
        <div className="fm-actions">
          {/* Wishlist */}
          <Link to={`${storePrefix}/wishlist`} className="fm-action-btn">
            <FaHeart style={{ color: "#ef4444" }} />
            <span className="fm-action-label">Loved</span>
            {wishlistCount > 0 && <span className="fm-badge-counter">{wishlistCount}</span>}
          </Link>

          {/* Cart Button */}
          <Link to={`${storePrefix}/cart`} className="fm-action-btn fm-cart-btn">
            <FaShoppingCart />
            <span>Cart</span>
            {cartCount > 0 && <span className="fm-badge-counter">{cartCount}</span>}
            {cartCount > 0 && (
              <span className="fm-cart-total" style={{ marginLeft: 4 }}>
                ₹{cartSubtotal}
              </span>
            )}
          </Link>

          {/* User Account / Sign In */}
          {token ? (
            <Link
              to={isSeller ? `${storePrefix}/seller/dashboard` : `${storePrefix}/profile`}
              className="fm-action-btn"
            >
              <FaUser style={{ color: "#16a34a" }} />
              <span>{isSeller ? "Seller Portal" : "My Account"}</span>
            </Link>
          ) : (
            <Link to={`${storePrefix}/signin`} className="fm-action-btn">
              <FaUser />
              <span>Sign In</span>
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="fm-mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* 3. FreshMart Department Mega Bar */}
      <div className="fm-mega-bar">
        <div className="fm-mega-bar-inner">
          <div className="fm-mega-links">
            <Link to={storePrefix} className="fm-mega-link highlight">
              ☰ All Departments
            </Link>
            <Link to={`${storePrefix}?search=veggies`} className="fm-mega-link">
              Fresh Produce
            </Link>
            <Link to={`${storePrefix}?search=dairy`} className="fm-mega-link">
              Dairy &amp; Eggs
            </Link>
            <Link to={`${storePrefix}?search=atta`} className="fm-mega-link">
              Atta, Rice &amp; Dal
            </Link>
            <Link to={`${storePrefix}?search=oil`} className="fm-mega-link">
              Oils &amp; Masalas
            </Link>
            <Link to={`${storePrefix}?search=bakery`} className="fm-mega-link">
              Bakery &amp; Bread
            </Link>
            <Link to={`${storePrefix}?search=organic`} className="fm-mega-link">
              Organic Staples
            </Link>
          </div>
          <div className="fm-mega-right">
            <Link to={`${storePrefix}?search=deals`} style={{ color: "#fef08a", fontWeight: 700 }}>
              Today's Mandi Deals 🔥
            </Link>
            <Link to={`${storePrefix}/about`}>Store Locator</Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default FreshMartNavbar;
