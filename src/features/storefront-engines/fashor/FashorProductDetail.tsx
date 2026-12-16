import React, { useState } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../Store/ConfigureStore";
import { Product } from "../../../Types/Interface/IProduct";
import { CartItem } from "../../../Types/Interface/ICart";
import { addToCart, updateCart, setCartList, fetchCart } from "../../../Store/EntitySlices";
import { toggleWishlistAction } from "../../../Store/WishlistSlice";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useTenant } from "../../../Context/TenantContext";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart, getStoredToken } from "../../../Utils/Helper/authHelpers";
import {
  FaHeart,
  FaRegHeart,
  FaShoppingBag,
  FaTruck,
  FaRuler,
  FaTimes,
  FaSearchPlus,
  FaCrown,
  FaCheck,
  FaChevronDown,
  FaChevronUp,
  FaFire,
  FaClock,
} from "react-icons/fa";
import "./FashorPDP.css";

interface BespokeMetrics {
  bust: string;
  waist: string;
  hips: string;
  height: string;
  shoulder: string;
  inseam: string;
}

const DEFAULT_METRICS: BespokeMetrics = {
  bust: "36 in",
  waist: "30 in",
  hips: "38 in",
  height: "5'6\"",
  shoulder: "15 in",
  inseam: "38 in",
};

// Curated Pairings to Complete the Look
const CURATED_PAIRINGS = [
  {
    id: 901,
    name: "Handwoven Banarasi Organza Dupatta",
    fabric: "Pure Organza with Antique Zari Borders",
    price: 899,
    originalPrice: 1499,
    imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 902,
    name: "Artisanal Kundan Choker & Jhumka Set",
    fabric: "24K Gold Plated with Emerald Drops",
    price: 1499,
    originalPrice: 2499,
    imageUrl: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 903,
    name: "Embroidered Raw Silk Potli Bag",
    fabric: "Raw Silk with Pearl String & Tassels",
    price: 699,
    originalPrice: 1199,
    imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&q=80",
  },
];

const SIZES = ["S", "M", "XL", "2XL", "3XL", "4XL", "5XL"];

const COLOR_SWATCHES = [
  { name: "Burgundy Crimson", hex: "#881337" },
  { name: "Emerald Green", hex: "#065f46" },
  { name: "Royal Wine", hex: "#831843" },
  { name: "Mustard Gold", hex: "#d97706" },
];

const GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=1000&q=80",
];

export const FashorProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { userId, token } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const isStyleThread =
    currentSlug === "style-thread" ||
    tenant?.slug === "style-thread" ||
    tenant?.storeName?.toLowerCase().includes("stylethread");
  const brandName = tenant?.storeName || (isStyleThread ? "StyleThread" : "FASHOR");
  const storePrefix = `/store/${currentSlug}`;
  const customerId = userId ? Number(userId) : null;

  const productData = useSelector(
    (state: RootState) => state?.products?.list || []
  ) as Product[];

  const cartItems = useSelector(
    (state: RootState) => (state.cartItem?.list as CartItem[]) || []
  );

  const wishlistIds = useSelector(
    (state: RootState) => state.wishlist?.itemIds || []
  );

  const productId = id ? parseInt(id, 10) : 0;
  const product = productData.find((p) => p.productId === productId);
  const isWishlisted = wishlistIds.includes(productId);

  const [selectedSize, setSelectedSize] = useState<string>("S");
  const [selectedColor, setSelectedColor] = useState(COLOR_SWATCHES[0]);
  const [activeThumb, setActiveThumb] = useState<number>(0);
  const [sizeModalOpen, setSizeModalOpen] = useState<boolean>(false);
  const [pincode, setPincode] = useState<string>("560001");
  const [deliveryEstimate, setDeliveryEstimate] = useState<string>(
    "Express Delivery by Tomorrow via BlueDart Air"
  );
  const [addingToBag, setAddingToBag] = useState<boolean>(false);

  // Bespoke Fit Recommendation Engine
  const [metrics, setMetrics] = useState<BespokeMetrics>(() => {
    try {
      const saved = localStorage.getItem(`fashor_metrics_${currentSlug}`);
      return saved ? JSON.parse(saved) : DEFAULT_METRICS;
    } catch {
      return DEFAULT_METRICS;
    }
  });

  const [hasCustomMetrics, setHasCustomMetrics] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem(`fashor_metrics_${currentSlug}`);
    } catch {
      return false;
    }
  });

  const [isBespokeModalOpen, setIsBespokeModalOpen] = useState<boolean>(false);
  const [tempMetrics, setTempMetrics] = useState<BespokeMetrics>(metrics);
  const [isZoomOpen, setIsZoomOpen] = useState<boolean>(false);

  // Interactive 2.5x Lens Magnifier State
  const [isMagnifying, setIsMagnifying] = useState<boolean>(false);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  // Garment Provenance & Fabric Care Accordions State
  const [expandedAccordions, setExpandedAccordions] = useState<{ [key: string]: boolean }>({
    provenance: true,
    specs: false,
    styling: false,
    care: false,
  });

  const toggleAccordion = (key: string) => {
    setExpandedAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Mobile Sticky Bar Observer
  const [isStickyVisible, setIsStickyVisible] = useState<boolean>(false);
  const actionsRowRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const handleScroll = () => {
      if (!actionsRowRef.current) return;
      const rect = actionsRowRef.current.getBoundingClientRect();
      setIsStickyVisible(rect.bottom < 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Calculate recommended size from bust measurement
  const recommendedSize = React.useMemo(() => {
    const rawBust = parseInt(metrics.bust, 10);
    const bust = isNaN(rawBust) ? 36 : rawBust;
    if (bust <= 34) return "S";
    if (bust <= 36) return "M";
    if (bust <= 40) return "XL";
    if (bust <= 44) return "2XL";
    if (bust <= 46) return "3XL";
    if (bust <= 48) return "4XL";
    return "5XL";
  }, [metrics]);

  const handleApplyRecommendedSize = () => {
    setSelectedSize(recommendedSize);
    showToast("success", `Tailored fit applied: Size ${recommendedSize} selected based on your Atelier measurements!`);
  };

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    setMetrics(tempMetrics);
    setHasCustomMetrics(true);
    try {
      localStorage.setItem(`fashor_metrics_${currentSlug}`, JSON.stringify(tempMetrics));
    } catch {}
    setIsBespokeModalOpen(false);
    showToast("success", "Bespoke body measurements updated! Fit recommendation refreshed.");
  };

  const handleAddPairingToBag = (pairing: typeof CURATED_PAIRINGS[0]) => {
    const scopedToken = getStoredToken(currentSlug);
    if (!scopedToken && !token) {
      showToast("error", "Please sign in to add pairing items to your bag.");
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    const currentCart = getScopedCart(currentSlug);
    const updated = [
      ...currentCart,
      {
        id: pairing.id,
        productId: pairing.id,
        title: pairing.name,
        name: pairing.name,
        size: "Free Size",
        price: pairing.price,
        originalPrice: pairing.originalPrice,
        imageUrl: pairing.imageUrl,
        fabric: pairing.fabric,
        colorName: "Designer Pairing",
        colorHex: "#881337",
        quantity: 1,
      },
    ];
    setScopedCart(updated, currentSlug);
    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("openCartDrawer"));
    showToast("success", `Added pairing: ${pairing.name} to your shopping bag!`);
  };

  const productName = product?.name || "Floral Print Silk Blend Maxi Dress";
  const primaryVariant = product?.productVariants?.[0];
  const price = Number(primaryVariant?.salePrice || product?.basePrice || 1500);
  const mrp = Number(primaryVariant?.price || Math.round(price * 1.33) || 2000);
  const savings = mrp - price;
  const discountPct = Math.round((savings / mrp) * 100);

  const gallery = primaryVariant?.image && primaryVariant.image.length > 0
    ? primaryVariant.image
    : GALLERY_IMAGES;
  const activeImage = gallery[activeThumb % gallery.length];

  const handleToggleWishlist = () => {
    dispatch(toggleWishlistAction({ productId }));
    showToast(
      isWishlisted ? "info" : "success",
      isWishlisted ? "Removed from Wishlist" : "Saved to your Wishlist!"
    );
  };

  const handleAddToBag = async () => {
    // 1. Enforce authenticated member status
    const scopedToken = getStoredToken(currentSlug);
    if (!scopedToken && !token) {
      showToast("error", `Please sign in to your ${brandName} account to add items to your shopping bag.`);
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }

    setAddingToBag(true);

    // 2. Scoped Cart update for authenticated member
    const currentCart = getScopedCart(currentSlug);
    const existingIdx = currentCart.findIndex(
      (item: any) => (item.id === productId || item.productId === productId) && item.size === selectedSize
    );

    let updatedCart;
    if (existingIdx > -1) {
      updatedCart = [...currentCart];
      updatedCart[existingIdx].quantity = (updatedCart[existingIdx].quantity || 1) + 1;
    } else {
      updatedCart = [
        ...currentCart,
        {
          id: productId || 501,
          productId: productId || 501,
          title: productName,
          name: productName,
          size: selectedSize,
          price: price,
          originalPrice: mrp,
          imageUrl: activeImage,
          fabric: "Pure Chanderi Silk with Organza",
          colorName: selectedColor.name,
          colorHex: selectedColor.hex,
          quantity: 1,
        },
      ];
    }
    setScopedCart(updatedCart, currentSlug);

    // 3. Sync to backend
    if ((scopedToken || token) && customerId) {
      try {
        const existingCartItem = cartItems.find((item) => item.productId === productId);
        const entity: CartItem = {
          cartId: existingCartItem?.cartId || 0,
          customerId,
          productId,
          quantity: (existingCartItem?.quantity || 0) + 1,
        };

        const action = existingCartItem
          ? updateCart({ url: `/api/Cart/${entity.cartId}`, entity })
          : addToCart({ url: "/api/Cart", entity });

        const res = (await dispatch(action).unwrap()) as any;
        if (res?.success) {
          const refreshed = (await dispatch(fetchCart({ customerId })).unwrap()) as any;
          if (refreshed?.success && refreshed.content) {
            dispatch(setCartList(Array.isArray(refreshed.content) ? refreshed.content : [refreshed.content]));
          }
        }
      } catch {
        // Fallback gracefully to scoped cart
      }
    }

    setAddingToBag(false);
    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("openCartDrawer"));
    showToast("success", `Added ${productName} (Size: ${selectedSize}) to your bag!`);
  };

  const handleBuyNow = async () => {
    const scopedToken = getStoredToken(currentSlug);
    if (!scopedToken && !token) {
      showToast("error", `Please sign in to your ${brandName} account to complete your purchase.`);
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    await handleAddToBag();
    navigate(`${storePrefix}/cart`);
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6) {
      if (pincode.startsWith("56")) {
        setDeliveryEstimate(`Express Next-Day Delivery to ${pincode} by Tomorrow 2:00 PM via BlueDart Air Express`);
      } else if (pincode.startsWith("11") || pincode.startsWith("12") || pincode.startsWith("40")) {
        setDeliveryEstimate(`Express Delivery to ${pincode} in 2 Business Days via Delhivery Prime`);
      } else {
        setDeliveryEstimate(`Complimentary Insured Delivery to ${pincode} within 3-4 Days via BlueDart`);
      }
      showToast("success", `Pincode ${pincode} verified! Eligible for complimentary luxury shipping.`);
    } else {
      showToast("error", "Please enter a valid 6-digit Indian PIN code.");
    }
  };

  return (
    <div className="fsh-pdp-container">
      {/* 1. Breadcrumbs */}
      <nav className="fsh-pdp-breadcrumbs" aria-label="Breadcrumb">
        <Link to={storePrefix}>Home</Link>
        <span>/</span>
        <Link to={`${storePrefix}?category=kurti-sets`}>Kurti Sets</Link>
        <span>/</span>
        <span style={{ color: "#0f172a", fontWeight: 700 }}>{productName}</span>
      </nav>

      {/* 2. Main High-Fashion Split Grid */}
      <div className="fsh-pdp-grid">
        {/* Left Column: Multi-Angle Gallery */}
        <div className="fsh-pdp-gallery">
          {/* Vertical Thumbnails Rail */}
          <div className="fsh-pdp-thumbs">
            {gallery.map((imgUrl, index) => (
              <button
                key={index}
                type="button"
                className={`fsh-pdp-thumb-btn ${activeThumb === index ? "active" : ""}`}
                onClick={() => setActiveThumb(index)}
              >
                <img src={imgUrl} alt={`Angle ${index + 1}`} />
              </button>
            ))}
          </div>

          {/* Main Large Visual Stage with Zoom Lightbox Trigger & 2.5x Lens Magnifier */}
          <div
            className={`fsh-pdp-main-img-box ${isMagnifying ? "magnifying" : ""}`}
            onClick={() => setIsZoomOpen(true)}
            onMouseEnter={() => setIsMagnifying(true)}
            onMouseLeave={() => setIsMagnifying(false)}
            onMouseMove={handleImageMouseMove}
            style={{ cursor: "crosshair" }}
          >
            <span className="fsh-pdp-badge-new">NEW COLLECTION</span>
            <div className="fsh-pdp-magnifier-hint">
              <FaSearchPlus size={11} />
              <span>Hover to Zoom 2.5x • Click for Weave Lightbox</span>
            </div>
            <button
              type="button"
              className="fsh-pdp-wishlist-icon"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleWishlist();
              }}
              title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
            >
              {isWishlisted ? <FaHeart style={{ color: "#e11d48" }} /> : <FaRegHeart />}
            </button>
            <img
              src={activeImage}
              alt={productName}
              className="fsh-pdp-main-img"
              style={{
                transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
              }}
            />
          </div>
        </div>

        {/* Right Column: Garment Information & Atelier Actions */}
        <div className="fsh-pdp-details">
          <div className="fsh-pdp-brand-tag">{brandName.toUpperCase()} VIP • LUXE EDIT</div>
          <h1 className="fsh-pdp-title">{productName}</h1>

          {/* Reviews Rating Strip */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
            <span style={{ background: "#881337", color: "#ffffff", padding: "2px 8px", borderRadius: 4, fontSize: "0.75rem", fontWeight: 800 }}>
              4.9 ★
            </span>
            <span style={{ fontSize: "0.8rem", color: "#64748b" }}>184 Verified Reviews</span>
          </div>

          {/* Price Strip */}
          <div className="fsh-pdp-price-row">
            <span className="fsh-pdp-current-price">₹{price}</span>
            <span className="fsh-pdp-mrp">₹{mrp}</span>
            <span className="fsh-pdp-savings">({discountPct}% OFF)</span>
          </div>
          <p className="fsh-pdp-tax-note">Inclusive of all luxury taxes &amp; duties</p>

          {/* Color Swatch Selection */}
          <div className="fsh-pdp-section">
            <div className="fsh-pdp-label-row">
              <span className="fsh-pdp-label">COLOUR:</span>
              <strong style={{ fontSize: "0.85rem", color: "#881337" }}>{selectedColor.name}</strong>
            </div>
            <div className="fsh-pdp-swatches">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch.name}
                  type="button"
                  className={`fsh-pdp-swatch-circle ${selectedColor.name === swatch.name ? "active" : ""}`}
                  style={{ backgroundColor: swatch.hex }}
                  onClick={() => setSelectedColor(swatch)}
                  title={swatch.name}
                />
              ))}
            </div>
          </div>

          {/* Smart Bespoke Fit Recommendation Card */}
          <div className="fsh-pdp-bespoke-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="fsh-pdp-bespoke-crown"><FaCrown /></span>
                <div>
                  <strong style={{ fontSize: "0.825rem", color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Atelier Bespoke Fit Guide
                  </strong>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    {hasCustomMetrics
                      ? `Based on saved profile (Bust: ${metrics.bust}, Waist: ${metrics.waist})`
                      : `Standard Sizing (Bust: ${metrics.bust}, Waist: ${metrics.waist})`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTempMetrics(metrics);
                  setIsBespokeModalOpen(true);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#881337",
                  fontWeight: 800,
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                {hasCustomMetrics ? "Update Metrics" : "Enter Measurements"}
              </button>
            </div>

            <div className="fsh-pdp-bespoke-banner">
              <span>
                Recommended Tailored Fit: <strong>Size {recommendedSize}</strong>
              </span>
              {selectedSize !== recommendedSize ? (
                <button
                  type="button"
                  className="fsh-pdp-bespoke-apply-btn"
                  onClick={handleApplyRecommendedSize}
                >
                  Apply Size {recommendedSize}
                </button>
              ) : (
                <span style={{ color: "#166534", fontSize: "0.75rem", fontWeight: 800, display: "flex", alignItems: "center", gap: 4 }}>
                  <FaCheck /> Tailored Fit Selected
                </span>
              )}
            </div>
          </div>

          {/* Size Selection Row */}
          <div className="fsh-pdp-section">
            <div className="fsh-pdp-label-row">
              <span className="fsh-pdp-label">SELECT SIZE:</span>
              <button
                type="button"
                className="fsh-pdp-size-chart-link"
                onClick={() => setSizeModalOpen(true)}
              >
                <FaRuler /> Size Guide &amp; Measurements
              </button>
            </div>
            <div className="fsh-pdp-sizes-grid">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`fsh-pdp-size-btn ${selectedSize === sz ? "active" : ""}`}
                  onClick={() => setSelectedSize(sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Stock Urgency & Dispatch SLA Banner */}
          <div className="fsh-pdp-urgency-banner">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="fsh-pdp-urgency-pill">
                <FaFire size={11} /> Limited Edition
              </span>
              <span>Only 2 pieces remaining in Size {selectedSize}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.725rem", color: "#64748b" }}>
              <FaClock size={11} />
              <span>Order in 2h 45m for same-day dispatch</span>
            </div>
          </div>

          {/* Action Buttons: ADD TO BAG & BUY NOW */}
          <div className="fsh-pdp-actions-row" ref={actionsRowRef}>
            <button
              type="button"
              className="fsh-pdp-btn-add"
              onClick={handleAddToBag}
              disabled={addingToBag}
            >
              <FaShoppingBag /> {addingToBag ? "ADDING TO BAG..." : "ADD TO BAG"}
            </button>
            <button
              type="button"
              className="fsh-pdp-btn-buy"
              onClick={handleBuyNow}
            >
              BUY NOW
            </button>
          </div>

          {/* Pincode Delivery Checker */}
          <div className="fsh-pdp-pincode-card">
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: "0.5rem" }}>
              <FaTruck style={{ color: "#881337" }} />
              <span style={{ fontSize: "0.825rem", fontWeight: 800, textTransform: "uppercase" }}>
                Delivery &amp; Services
              </span>
            </div>
            <form onSubmit={handleCheckPincode} className="fsh-pdp-pincode-form">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit Pincode"
                className="fsh-pdp-pincode-input"
              />
              <button type="submit" className="fsh-pdp-pincode-btn">
                Check
              </button>
            </form>
            <div style={{ fontSize: "0.775rem", color: "#166534", marginTop: "0.5rem", fontWeight: 700 }}>
              ✓ {deliveryEstimate}
            </div>
          </div>

          {/* Craftsmanship & Guarantee Strip */}
          <div className="fsh-pdp-guarantee-strip">
            <div>
              <strong>Pure Fabric Certified</strong>
              <p>Woven on handloom with organic dyes</p>
            </div>
            <div>
              <strong>7-Day Doorstep Trial</strong>
              <p>Hassle-free size exchange</p>
            </div>
            <div>
              <strong>Insured BlueDart Delivery</strong>
              <p>Complimentary luxury shipping</p>
            </div>
          </div>

          {/* Garment Provenance & Fabric Care Accordions */}
          <div className="fsh-pdp-accordions-group">
            {/* Accordion 1: Provenance & Weave */}
            <div className="fsh-pdp-accordion-item">
              <button
                type="button"
                className="fsh-pdp-accordion-header"
                onClick={() => toggleAccordion("provenance")}
              >
                <span>Weave &amp; Artisan Provenance</span>
                {expandedAccordions.provenance ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
              </button>
              {expandedAccordions.provenance && (
                <div className="fsh-pdp-accordion-content">
                  <p>
                    {isStyleThread
                      ? "Spun from certified European long-staple flax and shuttle-loom selvedge denim. Every seam is finished with reinforced flat-felled needlework and genuine natural horn buttons."
                      : "Artisanal handloom weave mastercrafted in Varanasi. Features pure mulberry silk interwoven with antique electroplated gold zari motifs, taking over 48 artisan hours to complete."}
                  </p>
                  <div className="fsh-pdp-spec-grid">
                    <span className="fsh-pdp-spec-key">Atelier Cluster:</span>
                    <span className="fsh-pdp-spec-val">{isStyleThread ? "Bengaluru Flagship Studio, Karnataka" : "Varanasi Heritage Handloom Weavers, UP"}</span>
                    <span className="fsh-pdp-spec-key">Authenticity:</span>
                    <span className="fsh-pdp-spec-val">100% Verified Pure Textile Mark</span>
                  </div>
                </div>
              )}
            </div>

            {/* Accordion 2: Fabric & Technical Specs */}
            <div className="fsh-pdp-accordion-item">
              <button
                type="button"
                className="fsh-pdp-accordion-header"
                onClick={() => toggleAccordion("specs")}
              >
                <span>Fabric Specifications &amp; Drape</span>
                {expandedAccordions.specs ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
              </button>
              {expandedAccordions.specs && (
                <div className="fsh-pdp-accordion-content">
                  <div className="fsh-pdp-spec-grid">
                    <span className="fsh-pdp-spec-key">Composition:</span>
                    <span className="fsh-pdp-spec-val">{isStyleThread ? "100% Pure Flax Linen / 13.5oz Raw Denim" : "Pure Chanderi Silk with Organza Dupatta"}</span>
                    <span className="fsh-pdp-spec-key">Fabric Weight / GSM:</span>
                    <span className="fsh-pdp-spec-val">220 GSM High-Density Breathable Weave</span>
                    <span className="fsh-pdp-spec-key">Lining:</span>
                    <span className="fsh-pdp-spec-val">Mulberry Cotton-Voile Breathable Underlayer</span>
                    <span className="fsh-pdp-spec-key">Transparency:</span>
                    <span className="fsh-pdp-spec-val">Opaque (Zero See-Through)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Accordion 3: Resident Stylist Notes */}
            <div className="fsh-pdp-accordion-item">
              <button
                type="button"
                className="fsh-pdp-accordion-header"
                onClick={() => toggleAccordion("styling")}
              >
                <span>Stylist Notes &amp; Editorial Drape</span>
                {expandedAccordions.styling ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
              </button>
              {expandedAccordions.styling && (
                <div className="fsh-pdp-accordion-content">
                  <p>
                    {isStyleThread
                      ? "Style this piece unbuttoned at the collar with rolled cuffs over our Raw Indigo Selvedge Jeans or pleated linen trousers. Complete with Italian leather loafers for relaxed luxury."
                      : "Drape the organza dupatta pleated over the left shoulder for formal ceremonies, or let it flow freely for festive sundowners. Pair with artisanal kundan jewelry and mukaish juttis."}
                  </p>
                </div>
              )}
            </div>

            {/* Accordion 4: Wash Care & Preservation */}
            <div className="fsh-pdp-accordion-item">
              <button
                type="button"
                className="fsh-pdp-accordion-header"
                onClick={() => toggleAccordion("care")}
              >
                <span>Wash Care &amp; Longevity</span>
                {expandedAccordions.care ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
              </button>
              {expandedAccordions.care && (
                <div className="fsh-pdp-accordion-content">
                  <ul style={{ margin: "0.25rem 0 0 1.25rem", padding: 0 }}>
                    <li>Dry clean recommended for first three wears to preserve weave lustre.</li>
                    <li>Subsequent gentle cold hand wash using wool/silk mild liquid detergent.</li>
                    <li>Do not wring or tumble dry; dry flat in shaded breeze away from direct sunlight.</li>
                    <li>Warm steam iron on garment reverse; use pressing cloth over zari needlework.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Curated Pairings / Complete The Look */}
      <div className="fsh-pdp-pairings-section">
        <div className="fsh-pdp-pairings-header">
          <div>
            <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#881337", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              STYLE IT WITH
            </span>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 900, color: "#0f172a", margin: "2px 0 0 0", textTransform: "uppercase" }}>
              Complete the Atelier Look
            </h2>
          </div>
          <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Curated by {brandName} Stylists</span>
        </div>

        <div className="fsh-pdp-pairings-grid">
          {CURATED_PAIRINGS.map((pairing) => (
            <div key={pairing.id} className="fsh-pdp-pairing-card">
              <img src={pairing.imageUrl} alt={pairing.name} />
              <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", flex: 1 }}>
                <span style={{ fontSize: "0.65rem", fontWeight: 800, color: "#881337", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  {pairing.fabric}
                </span>
                <strong style={{ fontSize: "0.9rem", color: "#0f172a", margin: "6px 0 8px 0", lineHeight: 1.4 }}>
                  {pairing.name}
                </strong>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: "1rem" }}>
                  <span style={{ fontWeight: 900, fontSize: "1.05rem", color: "#0f172a" }}>₹{pairing.price}</span>
                  <span style={{ fontSize: "0.75rem", color: "#94a3b8", textDecoration: "line-through" }}>₹{pairing.originalPrice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddPairingToBag(pairing)}
                  className="fsh-pdp-pairing-add-btn"
                >
                  <FaShoppingBag /> Add to Bag
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. High-Resolution Zoom Lightbox Modal */}
      {isZoomOpen && (
        <div className="fsh-pdp-modal-backdrop" onClick={() => setIsZoomOpen(false)}>
          <div
            className="fsh-pdp-modal-box"
            style={{ maxWidth: "800px", padding: "1.5rem", background: "#0f172a", color: "#ffffff" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div>
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#f43f5e", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  HIGH-RES WEAVE INSPECTOR
                </span>
                <h3 style={{ margin: "2px 0 0 0", fontSize: "1.1rem", fontWeight: 800, color: "#ffffff" }}>
                  {productName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                style={{ background: "none", border: "none", color: "#ffffff", fontSize: "1.3rem", cursor: "pointer" }}
              >
                <FaTimes />
              </button>
            </div>
            <div style={{ maxHeight: "68vh", overflow: "hidden", borderRadius: "12px", background: "#020617", display: "flex", justifyContent: "center" }}>
              <img
                src={activeImage}
                alt="High-resolution fabric weave"
                style={{ width: "100%", maxHeight: "68vh", objectFit: "contain" }}
              />
            </div>
            <div style={{ marginTop: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", color: "#94a3b8" }}>
              <span>Handloom certified needlework • Pure Chanderi Silk &amp; Antique Zari</span>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                style={{ background: "#f43f5e", color: "#ffffff", border: "none", padding: "6px 14px", borderRadius: "6px", fontWeight: 700, cursor: "pointer" }}
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Bespoke Measurements Quick Edit Modal */}
      {isBespokeModalOpen && (
        <div className="fsh-pdp-modal-backdrop" onClick={() => setIsBespokeModalOpen(false)}>
          <div className="fsh-pdp-modal-box" style={{ maxWidth: "480px" }} onClick={(e) => e.stopPropagation()}>
            <div className="fsh-pdp-modal-header">
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 900, color: "#0f172a", textTransform: "uppercase" }}>
                Enter Body Measurements
              </h3>
              <button
                type="button"
                onClick={() => setIsBespokeModalOpen(false)}
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}
              >
                <FaTimes />
              </button>
            </div>
            <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0.5rem 0 1rem 0" }}>
              Our bespoke fitting algorithm automatically determines your ideal tailored size based on these measurements.
            </p>
            <form onSubmit={handleSaveMetrics} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 3 }}>
                    BUST (INCHES) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 36 in"
                    value={tempMetrics.bust}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, bust: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 3 }}>
                    WAIST (INCHES) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 30 in"
                    value={tempMetrics.waist}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, waist: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 3 }}>
                    HIPS (INCHES)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 38 in"
                    value={tempMetrics.hips}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, hips: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 3 }}>
                    HEIGHT
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 5'6&quot;"
                    value={tempMetrics.height}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, height: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.75rem" }}>
                <button
                  type="button"
                  onClick={() => setIsBespokeModalOpen(false)}
                  style={{ flex: 1, background: "#f1f5f9", border: "none", color: "#475569", padding: "0.65rem", borderRadius: "8px", fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ flex: 1.5, background: "#881337", border: "none", color: "#ffffff", padding: "0.65rem", borderRadius: "8px", fontWeight: 800, cursor: "pointer" }}
                >
                  Save &amp; Update Size
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Size Guide Modal */}
      {sizeModalOpen && (
        <div className="fsh-pdp-modal-backdrop" onClick={() => setSizeModalOpen(false)}>
          <div className="fsh-pdp-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="fsh-pdp-modal-header">
              <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 900 }}>
                {brandName} Garment Sizing &amp; Measurement Guide
              </h3>
              <button
                type="button"
                onClick={() => setSizeModalOpen(false)}
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer" }}
              >
                <FaTimes />
              </button>
            </div>

            <p style={{ fontSize: "0.825rem", color: "#64748b", margin: "0.5rem 0 1.25rem 0" }}>
              All measurements are in inches. Our kurtis and dresses offer a comfortable relaxed fit.
            </p>

            <table className="fsh-pdp-size-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Bust (in)</th>
                  <th>Waist (in)</th>
                  <th>Hips (in)</th>
                  <th>Length (in)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>S</strong></td>
                  <td>36"</td>
                  <td>32"</td>
                  <td>38"</td>
                  <td>48"</td>
                </tr>
                <tr>
                  <td><strong>M</strong></td>
                  <td>38"</td>
                  <td>34"</td>
                  <td>40"</td>
                  <td>48"</td>
                </tr>
                <tr>
                  <td><strong>XL</strong></td>
                  <td>42"</td>
                  <td>38"</td>
                  <td>44"</td>
                  <td>49"</td>
                </tr>
                <tr>
                  <td><strong>2XL</strong></td>
                  <td>44"</td>
                  <td>40"</td>
                  <td>46"</td>
                  <td>49"</td>
                </tr>
                <tr>
                  <td><strong>3XL</strong></td>
                  <td>46"</td>
                  <td>42"</td>
                  <td>48"</td>
                  <td>50"</td>
                </tr>
                <tr>
                  <td><strong>4XL</strong></td>
                  <td>48"</td>
                  <td>44"</td>
                  <td>50"</td>
                  <td>50"</td>
                </tr>
                <tr>
                  <td><strong>5XL</strong></td>
                  <td>50"</td>
                  <td>46"</td>
                  <td>52"</td>
                  <td>50"</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Mobile Sticky Bottom Action Bar */}
      {isStickyVisible && (
        <div className="fsh-pdp-sticky-bar" role="region" aria-label="Quick Add to Bag">
          <div className="fsh-pdp-sticky-info">
            <img src={activeImage} alt={productName} className="fsh-pdp-sticky-thumb" />
            <div className="fsh-pdp-sticky-text">
              <div className="fsh-pdp-sticky-title">{productName}</div>
              <div className="fsh-pdp-sticky-price">
                ₹{price} <span style={{ fontSize: "0.7rem", color: "#64748b", textDecoration: "line-through" }}>₹{mrp}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="fsh-pdp-sticky-cta"
            onClick={handleAddToBag}
            disabled={addingToBag}
          >
            <FaShoppingBag /> {addingToBag ? "Adding..." : `Add Size ${selectedSize}`}
          </button>
        </div>
      )}
    </div>
  );
};

export default FashorProductDetail;
