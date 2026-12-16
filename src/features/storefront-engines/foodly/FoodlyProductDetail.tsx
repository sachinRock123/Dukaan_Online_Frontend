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
import {
  FaClock,
  FaPlus,
  FaMinus,
  FaUtensils,
} from "react-icons/fa";
import "./FoodlyPDP.css";

interface PortionOption {
  label: string;
  grams: string;
  extraPrice: number;
}

const PORTIONS: PortionOption[] = [
  { label: "Regular", grams: "380g", extraPrice: 0 },
  { label: "Large", grams: "480g", extraPrice: 60 },
  { label: "Feast Sharing", grams: "560g", extraPrice: 110 },
];

interface AddonItem {
  id: string;
  name: string;
  icon: string;
  price: number;
}

const MEAL_ADDONS: AddonItem[] = [
  { id: "cheese", name: "Aged Parmesan", icon: "🧀", price: 40 },
  { id: "tomato", name: "Sun-Dried Tomato", icon: "🍅", price: 30 },
  { id: "parsley", name: "Fresh Herb Parsley", icon: "🌿", price: 20 },
  { id: "bread", name: "Garlic Focaccia", icon: "🥖", price: 50 },
];

export const FoodlyProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { userId, token } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;
  const customerId = userId ? Number(userId) : null;

  const productData = useSelector(
    (state: RootState) => state?.products?.list || []
  ) as Product[];

  const cartItems = useSelector(
    (state: RootState) => (state.cartItem?.list as CartItem[]) || []
  );

  const productId = id ? parseInt(id, 10) : 0;
  const product = productData.find((p) => p.productId === productId);

  const [selectedPortion, setSelectedPortion] = useState<PortionOption>(PORTIONS[0]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["cheese"]);
  const [spiceLevel, setSpiceLevel] = useState<string>("Medium");
  const [quantity, setQuantity] = useState<number>(1);
  const [addingToCart, setAddingToCart] = useState<boolean>(false);

  const dishName = product?.name || "Rotini Delight with Sun-Dried Tomato Pesto";
  const basePrice = Number(product?.basePrice || product?.productVariants?.[0]?.salePrice || 240);
  const addonsTotal = selectedAddons.reduce((sum, addonId) => {
    const item = MEAL_ADDONS.find((a) => a.id === addonId);
    return sum + (item?.price || 0);
  }, 0);

  const singleServingPrice = basePrice + selectedPortion.extraPrice + addonsTotal;
  const totalPrice = singleServingPrice * quantity;
  const primaryImage = product?.productVariants?.[0]?.image?.[0];

  const existingCartItem = cartItems.find((item) => item.productId === productId);

  const toggleAddon = (addonId: string) => {
    if (selectedAddons.includes(addonId)) {
      setSelectedAddons(selectedAddons.filter((id) => id !== addonId));
    } else {
      setSelectedAddons([...selectedAddons, addonId]);
    }
  };

  const handleAddToCart = async () => {
    if (!token || !customerId) {
      showToast("info", "Please sign in to order from FOODLY.");
      navigate(`${storePrefix}/signin`);
      return;
    }

    try {
      setAddingToCart(true);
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
        showToast(
          "success",
          `Added ${quantity}x ${dishName} (${selectedPortion.grams}) to your Order Tray!`
        );
        const refreshed = (await dispatch(fetchCart({ customerId })).unwrap()) as any;
        if (refreshed?.success && refreshed.content) {
          dispatch(
            setCartList(Array.isArray(refreshed.content) ? refreshed.content : [refreshed.content])
          );
        }
      }
    } catch (err: any) {
      showToast("error", err?.message || "Failed to add meal to order tray.");
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <div className="fd-pdp-container">
      {/* 1. Breadcrumbs */}
      <nav className="fd-pdp-breadcrumbs" aria-label="Breadcrumb">
        <Link to={storePrefix}>FOODLY Menu</Link>
        <span>/</span>
        <Link to={`${storePrefix}?search=pasta`}>Pasta &amp; Entrees</Link>
        <span>/</span>
        <span style={{ color: "#ffffff", fontWeight: 700 }}>{dishName}</span>
      </nav>

      {/* 2. Main Dish Layout */}
      <div className="fd-pdp-grid">
        {/* Left Column: Sizzling Plate Cutout */}
        <div className="fd-pdp-plate-column">
          <div className="fd-pdp-plate-box">
            {primaryImage ? (
              <img src={primaryImage} alt={dishName} className="fd-pdp-plate-img" />
            ) : (
              <div className="fd-pdp-plate-emoji">🍝</div>
            )}
            <span className="fd-pdp-chef-badge">👨‍🍳 Chef's Recommendation</span>
          </div>
        </div>

        {/* Right Column: Culinary Narrative & Build Your Meal */}
        <div className="fd-pdp-info">
          <div className="fd-pdp-veg-indicator">
            <div className="fd-pdp-veg-box">
              <div className="fd-pdp-veg-dot" />
            </div>
            <span style={{ color: "#22c55e" }}>Pure Veg • Artisan Kitchen</span>
          </div>

          <h1 className="fd-pdp-title">{dishName}</h1>
          <p className="fd-pdp-narrative">
            A vibrant and flavorful pasta dish made with slow-tossed rotini spirals, sun-dried cherry tomatoes, and a rich herb sauce infused with roasted garlic, oregano, and extra virgin olive oil.
          </p>

          {/* Price Box */}
          <div className="fd-pdp-price-box">
            <span className="fd-pdp-price">₹{totalPrice}</span>
            <span className="fd-pdp-prep-time">
              <FaClock /> 18-22 mins preparation
            </span>
            <div style={{ marginLeft: "auto", display: "flex", gap: "0.35rem", alignItems: "center" }}>
              <span style={{ fontSize: "0.75rem", color: "#a1a1aa", marginRight: "0.25rem" }}>Spice:</span>
              {(["Mild", "Medium", "Extra Hot"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  style={{
                    background: spiceLevel === lvl ? "#f97316" : "#18181b",
                    color: spiceLevel === lvl ? "#ffffff" : "#a1a1aa",
                    border: "1px solid #3f3f46",
                    borderRadius: "6px",
                    padding: "2px 8px",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Portion Size Selection */}
          <div className="fd-pdp-portion-section">
            <div className="fd-pdp-section-title">Select Serving Size (Grams):</div>
            <div className="fd-pdp-portion-pills">
              {PORTIONS.map((p) => (
                <button
                  key={p.grams}
                  type="button"
                  className={`fd-pdp-portion-btn ${
                    selectedPortion.grams === p.grams ? "active" : ""
                  }`}
                  onClick={() => setSelectedPortion(p)}
                >
                  {p.label} ({p.grams})
                  {p.extraPrice > 0 && ` +₹${p.extraPrice}`}
                </button>
              ))}
            </div>
          </div>

          {/* BUILD YOUR MEAL: Customizer Addons (Matches Screenshot) */}
          <div className="fd-pdp-addons-section">
            <div className="fd-pdp-section-title">
              Build Your Meal (Custom Add-ons):
            </div>
            <div className="fd-pdp-addons-grid">
              {MEAL_ADDONS.map((addon) => {
                const isSelected = selectedAddons.includes(addon.id);
                return (
                  <div
                    key={addon.id}
                    className={`fd-pdp-addon-card ${isSelected ? "selected" : ""}`}
                    onClick={() => toggleAddon(addon.id)}
                  >
                    <span className="fd-addon-icon">{addon.icon}</span>
                    <span className="fd-addon-name">{addon.name}</span>
                    <span className="fd-addon-price">
                      {isSelected ? "✓ Added" : `+ ₹${addon.price}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quantity & Order CTA */}
          <div className="fd-pdp-cta-row">
            <div className="fd-pdp-qty-control">
              <button
                type="button"
                className="fd-pdp-qty-btn"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Decrease quantity"
              >
                <FaMinus />
              </button>
              <span className="fd-pdp-qty-num">{quantity}</span>
              <button
                type="button"
                className="fd-pdp-qty-btn"
                onClick={() => setQuantity(Math.min(10, quantity + 1))}
                aria-label="Increase quantity"
              >
                <FaPlus />
              </button>
            </div>

            <button
              type="button"
              className="fd-pdp-add-order-btn"
              onClick={handleAddToCart}
              disabled={addingToCart}
            >
              <FaUtensils />
              <span>
                {addingToCart ? "Adding..." : `Add to Order Tray • ₹${totalPrice}`}
              </span>
            </button>
          </div>

          {/* Allergen & Dietary Notice */}
          <div className="fd-pdp-allergen-box">
            <strong>⚠️ Dietary &amp; Allergen Disclosures:</strong> Contains Durum Wheat Gluten, Dairy (Aged Parmesan), and Pine Nuts. For nut-free preparation or gluten-free penne substitutions, please leave a special note at checkout.
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodlyProductDetail;
