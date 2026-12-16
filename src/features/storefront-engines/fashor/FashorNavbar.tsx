import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../../Store/ConfigureStore";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useTenant } from "../../../Context/TenantContext";
import { CartItem } from "../../../Types/Interface/ICart";
import { getScopedCart, getStoredToken } from "../../../Utils/Helper/authHelpers";
import {
  FaSearch,
  FaHeart,
  FaShoppingBag,
  FaUser,
  FaBars,
  FaTimes,
  FaChevronDown,
} from "react-icons/fa";
import "./FashorNavFooter.css";
import { FashorCartDrawer } from "./cart/FashorCartDrawer";

export const FashorNavbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { tenant, activeSlug } = useTenant();
  const { token, role, tenantRole } = useAuth();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  useEffect(() => {
    const handleOpenDrawer = () => setCartDrawerOpen(true);
    window.addEventListener("openCartDrawer", handleOpenDrawer);
    return () => {
      window.removeEventListener("openCartDrawer", handleOpenDrawer);
    };
  }, []);

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/]+)/)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;
  const isStyleThread =
    currentSlug === "style-thread" ||
    tenant?.slug === "style-thread" ||
    tenant?.storeName?.toLowerCase().includes("stylethread");
  const brandName = tenant?.storeName || (isStyleThread ? "StyleThread" : "Fashor");
  const brandSubtitle = tenant?.settings?.heroSubtitle || (isStyleThread ? "Threads That Define Your Style" : "Haute Couture Atelier");
  const brandLogo = tenant?.settings?.logoUrl || (isStyleThread ? "/assets/brands/stylethread/stylethread-logo.png" : null);
  const scopedToken = getStoredToken(currentSlug);
  const isCustomerLoggedIn = !!scopedToken || !!token;

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const activeCategory = searchParams.get("category")?.toLowerCase() || "";
  const activeCollection = searchParams.get("collection")?.toLowerCase() || "";
  const activeFilter = searchParams.get("filter")?.toLowerCase() || "";
  const isHomeActive = !activeCategory && !activeCollection && !activeFilter && location.pathname === storePrefix;

  const reduxCart = useSelector((state: RootState) => (state.cartItem?.list as CartItem[]) || []);
  const [cartCount, setCartCount] = useState<number>(() => {
    const scopedCart = getScopedCart(currentSlug);
    return scopedCart && scopedCart.length > 0
      ? scopedCart.reduce((sum: number, it: any) => sum + (it.quantity || 1), 0)
      : 0;
  });

  useEffect(() => {
    const syncCart = () => {
      const scopedCart = getScopedCart(currentSlug);
      const count = scopedCart && scopedCart.length > 0
        ? scopedCart.reduce((sum: number, it: any) => sum + (it.quantity || 1), 0)
        : reduxCart.reduce((sum, item) => sum + (item.quantity ?? 0), 0);
      setCartCount(count);
    };

    syncCart();
    window.addEventListener("cartUpdated", syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.removeEventListener("cartUpdated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, [currentSlug, reduxCart]);

  const wishlistCount = useSelector(
    (state: RootState) => state.wishlist?.itemIds?.length ?? 0
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`${storePrefix}?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
    }
  };

  const isSeller =
    role === "Seller" ||
    role === "StoreSeller" ||
    tenantRole === "StoreSeller" ||
    tenantRole === "Seller";

  return (
    <header className="fsh-navbar-root" role="banner">
      {/* 1. Champagne Ticker Marquee matching Reference Image */}
      <div className="fsh-ticker" aria-label="Store Announcement">
        <div className="fsh-ticker-track">
          <div className="fsh-ticker-item">
            <span>{brandName.toUpperCase()}</span>
            <span className="fsh-ticker-dot">•</span>
            <span>{brandSubtitle.toUpperCase()}</span>
            <span className="fsh-ticker-dot">•</span>
            <span>GET 10% OFF WITH CODE FIRSTBUY</span>
            <span className="fsh-ticker-dot">•</span>
            <span>FREE EXPRESS SHIPPING ON ORDERS OVER ₹{tenant?.settings?.freeShippingThreshold || 999}</span>
            <span className="fsh-ticker-dot">•</span>
            <span>CURATED LUXURY APPAREL</span>
          </div>
          <div className="fsh-ticker-item">
            <span>{brandName.toUpperCase()}</span>
            <span className="fsh-ticker-dot">•</span>
            <span>{brandSubtitle.toUpperCase()}</span>
            <span className="fsh-ticker-dot">•</span>
            <span>GET 10% OFF WITH CODE FIRSTBUY</span>
            <span className="fsh-ticker-dot">•</span>
            <span>FREE EXPRESS SHIPPING ON ORDERS OVER ₹{tenant?.settings?.freeShippingThreshold || 999}</span>
            <span className="fsh-ticker-dot">•</span>
            <span>CURATED LUXURY APPAREL</span>
          </div>
        </div>
      </div>

      {/* 2. Main Luxury Editorial Navbar */}
      <div className="fsh-main-nav">
        {/* Brand Link */}
        <Link to={storePrefix} className="fsh-brand-link" style={{ textDecoration: "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={brandName}
                style={{ height: 44, width: "auto", objectFit: "contain" }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  backgroundColor: tenant?.settings?.primaryColor || "#0f172a",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "1rem",
                  letterSpacing: "1px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
              >
                {brandName.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span className="fsh-brand-title" style={{ letterSpacing: "1.5px", fontSize: "1.25rem", color: "#0f172a" }}>
                {brandName.toUpperCase()}
              </span>
              <span className="fsh-brand-subtitle" style={{ fontSize: "0.62rem", letterSpacing: "1px", color: "#64748b" }}>
                {brandSubtitle}
              </span>
            </div>
          </div>
        </Link>

        {/* Reference Image Navigation Menu Links */}
        <nav className="fsh-links" aria-label="Storefront Collections">
          <Link to={storePrefix} className={`fsh-nav-link ${isHomeActive ? "active" : ""}`}>
            Home
          </Link>
          <Link to={`${storePrefix}?collection=bestsellers`} className={`fsh-nav-link ${activeCollection === "bestsellers" ? "active" : ""}`}>
            Bestsellers
          </Link>
          <Link to={`${storePrefix}?collection=new-arrivals`} className={`fsh-nav-link ${activeCollection === "new-arrivals" ? "active" : ""}`}>
            New arrivals
          </Link>

          {/* Interactive Editorial Mega Menu */}
          <div className="fsh-nav-dropdown-wrapper">
            <span className={`fsh-nav-link ${activeCategory ? "active" : ""}`} style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
              Collections <FaChevronDown style={{ fontSize: "0.65rem" }} />
            </span>
            <div className="fsh-mega-menu">
              {isStyleThread ? (
                <>
                  {/* Column 1: Silhouettes */}
                  <div>
                    <div className="fsh-mega-col-title">Garment Silhouettes</div>
                    <div className="fsh-mega-links-list">
                      <Link to={`${storePrefix}?category=linen-shirts`} className={`fsh-mega-link-item ${activeCategory === "linen-shirts" ? "active" : ""}`}>
                        <span>Pure Linen Shirts</span>
                        <span className="fsh-mega-link-tag">Flax 100%</span>
                      </Link>
                      <Link to={`${storePrefix}?category=selvedge-denim`} className={`fsh-mega-link-item ${activeCategory === "selvedge-denim" ? "active" : ""}`}>
                        <span>Selvedge Denim</span>
                        <span className="fsh-mega-link-tag">13.5oz</span>
                      </Link>
                      <Link to={`${storePrefix}?category=luxury-tees`} className={`fsh-mega-link-item ${activeCategory === "luxury-tees" ? "active" : ""}`}>
                        <span>Luxury Supima Tees</span>
                        <span className="fsh-mega-link-tag">Heavyweight</span>
                      </Link>
                      <Link to={`${storePrefix}?category=blazers`} className={`fsh-mega-link-item ${activeCategory === "blazers" ? "active" : ""}`}>
                        <span>Tailored Blazers</span>
                        <span className="fsh-mega-link-tag">Italian Wool</span>
                      </Link>
                      <Link to={`${storePrefix}?category=athletic-wear`} className={`fsh-mega-link-item ${activeCategory === "athletic-wear" ? "active" : ""}`}>
                        <span>Athletic &amp; Sport</span>
                        <span className="fsh-mega-link-tag">Aerotech</span>
                      </Link>
                      <Link to={`${storePrefix}?category=footwear-leather`} className={`fsh-mega-link-item ${activeCategory === "footwear-leather" ? "active" : ""}`}>
                        <span>Footwear &amp; Leather</span>
                        <span className="fsh-mega-link-tag">Handmade</span>
                      </Link>
                    </div>
                  </div>

                  {/* Column 2: Curated Edits */}
                  <div>
                    <div className="fsh-mega-col-title">Curated Edits</div>
                    <div className="fsh-mega-links-list">
                      <Link to={`${storePrefix}?collection=bestsellers`} className="fsh-mega-link-item">
                        <span>The Italian Riviera Drop</span>
                        <span className="fsh-mega-link-tag" style={{ color: "#d97706", fontWeight: 700 }}>Trending</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=monochrome`} className="fsh-mega-link-item">
                        <span>Monochrome Minimalist</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=black-tie`} className="fsh-mega-link-item">
                        <span>Black Tie &amp; Festive</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=weekend-casuals`} className="fsh-mega-link-item">
                        <span>Weekend Casuals</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=raw-denim-care`} className="fsh-mega-link-item">
                        <span>Selvedge Denim Guide</span>
                      </Link>
                    </div>
                  </div>

                  {/* Column 3: Showcase Card */}
                  <div>
                    <div className="fsh-mega-feature-card">
                      <div className="fsh-mega-feature-img-box">
                        <img
                          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80"
                          alt="StyleThread Normandy Flax Linen"
                          className="fsh-mega-feature-img"
                        />
                      </div>
                      <div className="fsh-mega-feature-body">
                        <div>
                          <span className="fsh-mega-feature-badge">Signature Drop</span>
                          <h4 className="fsh-mega-feature-headline">Normandy Flax Pure Linen</h4>
                          <p className="fsh-mega-feature-desc">
                            Breathable tailored silhouettes designed with mother-of-pearl buttons and relaxed drape.
                          </p>
                        </div>
                        <Link to={`${storePrefix}?category=linen-shirts`} className="fsh-mega-feature-btn">
                          Shop The Collection &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Column 1: Silhouettes for FASHOR */}
                  <div>
                    <div className="fsh-mega-col-title">Artisanal Silhouettes</div>
                    <div className="fsh-mega-links-list">
                      <Link to={`${storePrefix}?category=kurti-sets`} className={`fsh-mega-link-item ${activeCategory === "kurti-sets" ? "active" : ""}`}>
                        <span>Kurti &amp; Palazzo Sets</span>
                        <span className="fsh-mega-link-tag">Silk</span>
                      </Link>
                      <Link to={`${storePrefix}?category=kurtas`} className={`fsh-mega-link-item ${activeCategory === "kurtas" ? "active" : ""}`}>
                        <span>Kurtas &amp; Tunics</span>
                        <span className="fsh-mega-link-tag">Chanderi</span>
                      </Link>
                      <Link to={`${storePrefix}?category=sarees`} className={`fsh-mega-link-item ${activeCategory === "sarees" ? "active" : ""}`}>
                        <span>Sarees &amp; Drapes</span>
                        <span className="fsh-mega-link-tag">Banarasi</span>
                      </Link>
                      <Link to={`${storePrefix}?category=dresses`} className={`fsh-mega-link-item ${activeCategory === "dresses" ? "active" : ""}`}>
                        <span>Maxi Evening Gowns</span>
                        <span className="fsh-mega-link-tag">Mulberry</span>
                      </Link>
                      <Link to={`${storePrefix}?category=co-ords`} className={`fsh-mega-link-item ${activeCategory === "co-ords" ? "active" : ""}`}>
                        <span>Co-ord Sets</span>
                        <span className="fsh-mega-link-tag">Linen</span>
                      </Link>
                      <Link to={`${storePrefix}?category=lehengas`} className={`fsh-mega-link-item ${activeCategory === "lehengas" ? "active" : ""}`}>
                        <span>Festive Lehengas</span>
                        <span className="fsh-mega-link-tag">Zari</span>
                      </Link>
                    </div>
                  </div>

                  {/* Column 2: Curated Edits for FASHOR */}
                  <div>
                    <div className="fsh-mega-col-title">Heirloom Weaves</div>
                    <div className="fsh-mega-links-list">
                      <Link to={`${storePrefix}?collection=bestsellers`} className="fsh-mega-link-item">
                        <span>Royal Banarasi Katan Jaal</span>
                        <span className="fsh-mega-link-tag" style={{ color: "#be123c", fontWeight: 700 }}>Heritage</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=handblock`} className="fsh-mega-link-item">
                        <span>Hand-Blocked Chanderi</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=weddings`} className="fsh-mega-link-item">
                        <span>Destination Wedding Trousseau</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=pastel`} className="fsh-mega-link-item">
                        <span>Pastel Festive Celebrations</span>
                      </Link>
                      <Link to={`${storePrefix}?filter=artisan`} className="fsh-mega-link-item">
                        <span>Master Weavers Provenance</span>
                      </Link>
                    </div>
                  </div>

                  {/* Column 3: Showcase Card */}
                  <div>
                    <div className="fsh-mega-feature-card">
                      <div className="fsh-mega-feature-img-box">
                        <img
                          src="https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80"
                          alt="Fashor Banarasi Zardozi"
                          className="fsh-mega-feature-img"
                        />
                      </div>
                      <div className="fsh-mega-feature-body">
                        <div>
                          <span className="fsh-mega-feature-badge">Atelier Special</span>
                          <h4 className="fsh-mega-feature-headline">Antique Zardozi Needlework</h4>
                          <p className="fsh-mega-feature-desc">
                            Authentic Chanderi silk with hand-beaten gold wire embroidery and scalloped borders.
                          </p>
                        </div>
                        <Link to={`${storePrefix}?category=kurti-sets`} className="fsh-mega-feature-btn">
                          Explore Atelier Edit &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <Link to={`${storePrefix}?filter=occasion`} className={`fsh-nav-link ${activeFilter === "occasion" ? "active" : ""}`}>
            Occasion
          </Link>
          {!isStyleThread && (
            <Link to={`${storePrefix}?filter=weddings`} className={`fsh-nav-link ${activeFilter === "weddings" ? "active" : ""}`}>
              Weddings
            </Link>
          )}
          {!isStyleThread && (
            <Link to={`${storePrefix}?filter=plus-size`} className={`fsh-nav-link ${activeFilter === "plus-size" ? "active" : ""}`}>
              Plus size
            </Link>
          )}
          <Link to={`${storePrefix}?filter=offer-zone`} className={`fsh-nav-link ${activeFilter === "offer-zone" ? "active" : ""}`} style={{ color: "#e11d48", fontWeight: 700 }}>
            Offer zone
          </Link>
          <Link to={`${storePrefix}?filter=gift-cards`} className={`fsh-nav-link ${activeFilter === "gift-cards" ? "active" : ""}`}>
            Gift cards
          </Link>
          <Link to={`${storePrefix}?filter=style-blogs`} className={`fsh-nav-link ${activeFilter === "style-blogs" ? "active" : ""}`}>
            Style blogs
          </Link>
        </nav>

        {/* Right Utility Icons Strip */}
        <div className="fsh-actions">
          {isSeller && (
            <Link
              to={`${storePrefix}/seller/dashboard`}
              style={{
                fontSize: "0.7rem",
                fontWeight: 700,
                color: "#881337",
                border: "1px solid #881337",
                padding: "3px 8px",
                borderRadius: "6px",
                textDecoration: "none",
                textTransform: "uppercase",
              }}
            >
              Seller Hub
            </Link>
          )}

          <button
            type="button"
            className="fsh-icon-btn"
            onClick={() => setSearchOpen(!searchOpen)}
            title="Search styles"
            aria-label="Search catalog"
          >
            <FaSearch />
          </button>

          <Link
            to={isCustomerLoggedIn ? `${storePrefix}/profile` : `${storePrefix}/signin`}
            className="fsh-icon-btn"
            title={isCustomerLoggedIn ? (isStyleThread ? "StyleThread VIP Member" : "Atelier VIP Profile") : (isStyleThread ? "Sign In to StyleThread" : "Sign In to FASHOR")}
            aria-label="Customer Profile"
          >
            <FaUser />
          </Link>

          <Link
            to={`${storePrefix}/wishlist`}
            className="fsh-icon-btn"
            title="Wishlist"
            aria-label="Wishlist"
          >
            <FaHeart />
            {wishlistCount > 0 && <span className="fsh-badge-counter">{wishlistCount}</span>}
          </Link>

          <button
            type="button"
            className="fsh-icon-btn"
            onClick={() => setCartDrawerOpen(true)}
            title="Shopping Bag"
            aria-label="Shopping Bag"
          >
            <FaShoppingBag />
            {cartCount > 0 && <span className="fsh-badge-counter">{cartCount}</span>}
          </button>

          <button
            type="button"
            className="fsh-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* 3. Search Bar Slider */}
      {searchOpen && (
        <div className="fsh-search-overlay">
          <form className="fsh-search-form" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="fsh-search-input"
              placeholder={
                isStyleThread
                  ? "Search by linen shirt, selvedge denim, merino cardigan, blazer, color or size..."
                  : "Search by kurti, floral maxi dress, anarkali, silk saree, color or size..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
            <button type="submit" className="fsh-search-submit" aria-label="Submit Search">
              <FaSearch />
            </button>
          </form>
        </div>
      )}

      {/* 4. Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div style={{ background: "#ffffff", borderBottom: "1px solid #ebdcd0", padding: "1.5rem 2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <Link to={`${storePrefix}?collection=bestsellers`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
            Bestsellers
          </Link>
          <Link to={`${storePrefix}?collection=new-arrivals`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
            New arrivals
          </Link>
          {isStyleThread ? (
            <>
              <Link to={`${storePrefix}?category=linen-shirts`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
                Linen Shirts
              </Link>
              <Link to={`${storePrefix}?category=selvedge-denim`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
                Selvedge Denim
              </Link>
              <Link to={`${storePrefix}?category=luxury-tees`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
                Luxury Tees
              </Link>
              <Link to={`${storePrefix}?category=blazers`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
                Tailored Blazers
              </Link>
            </>
          ) : (
            <>
              <Link to={`${storePrefix}?category=kurti-sets`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
                Kurti Sets
              </Link>
              <Link to={`${storePrefix}?filter=weddings`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
                Weddings
              </Link>
              <Link to={`${storePrefix}?filter=plus-size`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
                Plus size
              </Link>
            </>
          )}
          <Link to={`${storePrefix}?filter=occasion`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#0f172a", textDecoration: "none", fontWeight: 700, fontSize: "0.9rem" }}>
            Occasion
          </Link>
          <Link to={`${storePrefix}?filter=offer-zone`} onClick={() => setMobileMenuOpen(false)} style={{ color: "#e11d48", textDecoration: "none", fontWeight: 800, fontSize: "0.9rem" }}>
            Offer zone (Sale 50%)
          </Link>
        </div>
      )}

      {/* 5. Slide-Out Mini Cart Drawer */}
      <FashorCartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
      />
    </header>
  );
};

export default FashorNavbar;
