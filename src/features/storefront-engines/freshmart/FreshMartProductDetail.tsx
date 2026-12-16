import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../Store/ConfigureStore";
import { Product } from "../../../Types/Interface/IProduct";
import { CartItem } from "../../../Types/Interface/ICart";
import { addToCart, updateCart, setCartList, fetchCart } from "../../../Store/EntitySlices";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useTenant } from "../../../Context/TenantContext";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart } from "../../../Utils/Helper/authHelpers";
import { CURATED_FRESHMART_CATALOG } from "./FreshMartHome";
import {
  FaShieldAlt,
  FaCheck,
  FaLeaf,
  FaPlus,
  FaMinus,
  FaTruck,
  FaStar,
  FaShoppingBasket,
} from "react-icons/fa";
import "./FreshMartPDP.css";

interface WeightOption {
  label: string;
  weightText: string;
  multiplier: number;
  badge?: string;
}

const WEIGHT_OPTIONS: WeightOption[] = [
  { label: "500 g", weightText: "Half Kg Pack", multiplier: 0.55 },
  { label: "1 kg", weightText: "Standard Mandi Pack", multiplier: 1.0, badge: "Most Popular" },
  { label: "2 kg", weightText: "Family Value Pack", multiplier: 1.9, badge: "Save 5%" },
  { label: "5 kg Crate", weightText: "Bulk Kitchen Crate", multiplier: 4.6, badge: "Best Value" },
];

// Curated Frequently Bought Together Combo
const MANDI_COMBO_ITEMS = [
  { id: 101, name: "Vine-Ripened Hybrid Tomatoes", weight: "1 kg", price: 38, image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=300&q=80" },
  { id: 102, name: "Nashik Export Red Onions", weight: "1 kg", price: 42, image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=300&q=80" },
  { id: 103, name: "Farm Fresh Table Potatoes (Aloo)", weight: "1 kg", price: 32, image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=300&q=80" },
];

export const FreshMartProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { userId, token } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "fresh-mart";
  const storePrefix = `/store/${currentSlug}`;
  const customerId = userId ? Number(userId) : null;

  const productData = useSelector(
    (state: RootState) => state?.products?.list || []
  ) as Product[];

  const cartItems = useSelector(
    (state: RootState) => (state.cartItem?.list as CartItem[]) || []
  );

  const productId = id ? parseInt(id, 10) : 101;

  // Resolve from catalog or Redux
  const curatedMatch = CURATED_FRESHMART_CATALOG.find((p) => p.productId === productId);
  const dbMatch = (productData as Product[]).find((p) => p.productId === productId);
  const product = curatedMatch || dbMatch || CURATED_FRESHMART_CATALOG[0];

  const [selectedWeight, setSelectedWeight] = useState<WeightOption>(WEIGHT_OPTIONS[1]);
  const [quantity, setQuantity] = useState<number>(1);
  const [addingToCart, setAddingToCart] = useState<boolean>(false);

  const productName = product?.name || "Farm Fresh Hybrid Tomatoes";
  const basePricePerKg = Number(product?.basePrice || product?.productVariants?.[0]?.salePrice || 38);
  const calculatedPrice = Math.round(basePricePerKg * selectedWeight.multiplier * quantity);
  const mrpCalculatedPrice = Math.round(calculatedPrice * 1.25);
  const primaryImage =
    product?.productVariants?.[0]?.image?.[0] ||
    "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80";

  const originText = (product as any)?.origin || "Kolar & Malur Farmer Clusters, Karnataka";
  const shelfLifeText = (product as any)?.shelfLife || "4 to 6 days from harvest";

  const handleAddToCart = async () => {
    setAddingToCart(true);

    // 1. Scoped Cart Update
    const currentCart = getScopedCart(currentSlug) || [];
    const existingIndex = currentCart.findIndex(
      (item: any) => item.id === productId || item.productId === productId
    );

    let updatedCart;
    if (existingIndex > -1) {
      updatedCart = [...currentCart];
      updatedCart[existingIndex].quantity = (updatedCart[existingIndex].quantity || 1) + quantity;
    } else {
      updatedCart = [
        ...currentCart,
        {
          id: productId,
          productId: productId,
          name: productName,
          title: productName,
          weight: selectedWeight.label,
          price: Math.round(basePricePerKg * selectedWeight.multiplier),
          originalPrice: Math.round(basePricePerKg * selectedWeight.multiplier * 1.25),
          imageUrl: primaryImage,
          imageEmoji: "🥦",
          quantity: quantity,
        },
      ];
    }
    setScopedCart(updatedCart, currentSlug);
    window.dispatchEvent(new Event("cartUpdated"));

    // 2. Sync to backend if authenticated
    if (token && customerId) {
      try {
        const existingCartItem = cartItems.find((item) => item.productId === productId);
        const entity: CartItem = {
          cartId: existingCartItem?.cartId || 0,
          customerId,
          productId,
          quantity: (existingCartItem?.quantity || 0) + quantity,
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
      } catch {}
    }

    setAddingToCart(false);
    showToast("success", `Added ${quantity} × ${selectedWeight.label} of ${productName} to your basket!`);
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate(`${storePrefix}/cart`);
  };

  const handleAddComboToCart = () => {
    const currentCart = getScopedCart(currentSlug) || [];
    let updatedCart = [...currentCart];

    MANDI_COMBO_ITEMS.forEach((comboItem) => {
      const idx = updatedCart.findIndex((c) => c.productId === comboItem.id || c.id === comboItem.id);
      if (idx > -1) {
        updatedCart[idx].quantity = (updatedCart[idx].quantity || 1) + 1;
      } else {
        updatedCart.push({
          id: comboItem.id,
          productId: comboItem.id,
          name: comboItem.name,
          title: comboItem.name,
          weight: comboItem.weight,
          price: comboItem.price,
          originalPrice: Math.round(comboItem.price * 1.25),
          imageUrl: comboItem.image,
          imageEmoji: "🥦",
          quantity: 1,
        });
      }
    });

    setScopedCart(updatedCart, currentSlug);
    window.dispatchEvent(new Event("cartUpdated"));
    showToast("success", "Added Daily Curry Mandi Combo (Tomatoes + Onions + Potatoes) to basket!");
  };

  return (
    <div className="fm-pdp-container">
      {/* 1. Breadcrumbs */}
      <nav className="fm-pdp-breadcrumbs" aria-label="Breadcrumb">
        <Link to={storePrefix}>FreshMart</Link>
        <span>/</span>
        <Link to={`${storePrefix}?search=produce`}>Fresh Produce</Link>
        <span>/</span>
        <span style={{ color: "#0f172a", fontWeight: 700 }}>{productName}</span>
      </nav>

      {/* 2. Main Produce Grid */}
      <div className="fm-pdp-grid">
        {/* Left Column: Produce Hero Visual */}
        <div className="fm-pdp-gallery">
          <div className="fm-pdp-hero-box">
            <span className="fm-pdp-discount-badge">20% OFF</span>
            <span className="fm-pdp-delivery-badge">⚡ 15-Min Delivery</span>
            <img src={primaryImage} alt={productName} className="fm-pdp-hero-img" />
          </div>

          <div className="fm-pdp-badges-strip">
            <span className="fm-pdp-cert-badge">
              <FaLeaf /> 100% Ozone Washed
            </span>
            <span className="fm-pdp-cert-badge">
              <FaShieldAlt /> Mandi Sourced
            </span>
            <span className="fm-pdp-cert-badge">
              <FaTruck /> Doorstep Returns
            </span>
          </div>
        </div>

        {/* Right Column: Weight Unit Pricing & Harvest Specs */}
        <div className="fm-pdp-info">
          <span className="fm-pdp-origin-pill">
            🌱 Sourced from {originText}
          </span>
          <h1 className="fm-pdp-title">{productName}</h1>

          <div className="fm-pdp-harvest-meta">
            <span>
              Harvested: <strong>Today, 4:00 AM</strong>
            </span>
            <span>•</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "#16a34a" }}>
              <FaCheck /> Grade A Hand-Picked
            </span>
            <span>•</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "#f59e0b" }}>
              <FaStar /> 4.9 (1.2k mandi ratings)
            </span>
          </div>

          {/* Pricing Box */}
          <div className="fm-pdp-price-box">
            <span className="fm-pdp-current-price">₹{calculatedPrice}</span>
            <span className="fm-pdp-mrp-price">₹{mrpCalculatedPrice}</span>
            <span className="fm-pdp-unit-label">
              (₹{basePricePerKg} / kg base mandi price)
            </span>
          </div>

          {/* Unit Weight Selector */}
          <div className="fm-pdp-weights-section">
            <div className="fm-pdp-section-label">Select Pack Weight:</div>
            <div className="fm-pdp-weight-chips">
              {WEIGHT_OPTIONS.map((opt) => (
                <div
                  key={opt.label}
                  className={`fm-pdp-weight-chip ${
                    selectedWeight.label === opt.label ? "active" : ""
                  }`}
                  onClick={() => setSelectedWeight(opt)}
                >
                  <span className="fm-pdp-weight-title">{opt.label}</span>
                  <span className="fm-pdp-weight-price">
                    ₹{Math.round(basePricePerKg * opt.multiplier)}
                  </span>
                  {opt.badge && (
                    <span
                      style={{
                        fontSize: "0.65rem",
                        color: "#16a34a",
                        fontWeight: 800,
                        marginTop: 2,
                        display: "block",
                      }}
                    >
                      {opt.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quantity & CTA Row */}
          <div className="fm-pdp-cta-row">
            <div className="fm-pdp-qty-control">
              <button
                type="button"
                className="fm-pdp-qty-btn"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Decrease quantity"
              >
                <FaMinus />
              </button>
              <span className="fm-pdp-qty-value">{quantity}</span>
              <button
                type="button"
                className="fm-pdp-qty-btn"
                onClick={() => setQuantity(Math.min(10, quantity + 1))}
                aria-label="Increase quantity"
              >
                <FaPlus />
              </button>
            </div>

            <button
              type="button"
              className="fm-pdp-add-btn"
              onClick={handleAddToCart}
              disabled={addingToCart}
            >
              <FaShoppingBasket />
              <span>{addingToCart ? "Adding..." : "+ Add to Basket"}</span>
            </button>

            <button
              type="button"
              className="fm-pdp-buy-btn"
              onClick={handleBuyNow}
            >
              ⚡ Instant 15-Min Buy
            </button>
          </div>

          {/* Nutritional Breakdown Table */}
          <div className="fm-pdp-nutrition-box">
            <div className="fm-pdp-section-label" style={{ marginBottom: "0.25rem" }}>
              Nutritional Value (Per 100g Serving):
            </div>
            <div className="fm-pdp-nutrition-grid">
              <div className="fm-nutrition-item">
                <span className="fm-nutrition-val">18 kcal</span>
                <span className="fm-nutrition-lbl">Energy</span>
              </div>
              <div className="fm-nutrition-item">
                <span className="fm-nutrition-val">3.9 g</span>
                <span className="fm-nutrition-lbl">Carbs</span>
              </div>
              <div className="fm-nutrition-item">
                <span className="fm-nutrition-val">1.2 g</span>
                <span className="fm-nutrition-lbl">Dietary Fiber</span>
              </div>
              <div className="fm-nutrition-item">
                <span className="fm-nutrition-val">14 mg</span>
                <span className="fm-nutrition-lbl">Vitamin C</span>
              </div>
            </div>
          </div>

          {/* Storage Advice */}
          <div className="fm-storage-box">
            <strong>🧊 Storage &amp; Freshness Advice:</strong> Store in a cool, ventilated basket.
            Do not refrigerate until fully ripe to allow natural rich flavor and aroma development.
            Expected shelf life: <strong>{shelfLifeText}</strong>.
          </div>
        </div>
      </div>

      {/* 3. Frequently Bought Together Mandi Combo */}
      <div className="fm-pdp-combo-section">
        <div className="fm-pdp-combo-header">
          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#16a34a", textTransform: "uppercase" }}>
              FREQUENTLY BOUGHT TOGETHER
            </span>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 900, color: "#0f172a", margin: "2px 0 0 0" }}>
              Daily Kitchen Mandi Essentials Combo
            </h2>
          </div>
          <span style={{ fontSize: "0.825rem", color: "#64748b" }}>
            Save 20% on fresh kitchen bundle
          </span>
        </div>

        <div className="fm-pdp-combo-grid">
          {MANDI_COMBO_ITEMS.map((item, idx) => (
            <React.Fragment key={item.id}>
              <div className="fm-pdp-combo-card">
                <img src={item.image} alt={item.name} />
                <div style={{ padding: "0.75rem" }}>
                  <span style={{ fontSize: "0.7rem", color: "#16a34a", fontWeight: 700 }}>{item.weight}</span>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#0f172a", margin: "2px 0 4px" }}>
                    {item.name}
                  </div>
                  <strong style={{ fontSize: "0.95rem", color: "#0f172a" }}>₹{item.price}</strong>
                </div>
              </div>
              {idx < MANDI_COMBO_ITEMS.length - 1 && (
                <div className="fm-pdp-combo-plus">+</div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="fm-pdp-combo-footer">
          <div>
            <div style={{ fontSize: "0.85rem", color: "#64748b" }}>Bundle Price (3 Items):</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: "1.4rem", fontWeight: 900, color: "#15803d" }}>₹112</span>
              <span style={{ fontSize: "0.9rem", color: "#94a3b8", textDecoration: "line-through" }}>₹140</span>
              <span style={{ fontSize: "0.8rem", color: "#16a34a", fontWeight: 800 }}>Save ₹28</span>
            </div>
          </div>
          <button
            type="button"
            className="fm-pdp-combo-btn"
            onClick={handleAddComboToCart}
          >
            <FaShoppingBasket /> Add Bundle to Basket
          </button>
        </div>
      </div>
    </div>
  );
};

export default FreshMartProductDetail;
