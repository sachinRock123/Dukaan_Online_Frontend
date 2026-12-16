import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart } from "../../../../Utils/Helper/authHelpers";
import {
  FaUtensils,
  FaFire,
  FaPlus,
  FaMinus,
  FaTrashAlt,
  FaCoins,
  FaCreditCard,
  FaQrcode,
} from "react-icons/fa";
import "./FoodlyCart.css";

interface FoodMealItem {
  id: number;
  name: string;
  isVeg: boolean;
  portion: string;
  spiceLevel: string;
  addOns?: string;
  price: number;
  quantity: number;
  imageEmoji: string;
}

const DEFAULT_FOODLY_ITEMS: FoodMealItem[] = [
  {
    id: 301,
    name: "Dum Gosht Biryani (Handi 750g)",
    isVeg: false,
    portion: "Full Handi (Serves 2)",
    spiceLevel: "Medium Spice 🌶️",
    addOns: "Includes Burani Raita & Salan",
    price: 489,
    quantity: 1,
    imageEmoji: "🍲",
  },
  {
    id: 302,
    name: "Butter Garlic Naan (Clay Tandoor)",
    isVeg: true,
    portion: "2 Pieces",
    spiceLevel: "Mild Herbs 🌱",
    addOns: "Brushed with Pure Amul Butter",
    price: 110,
    quantity: 2,
    imageEmoji: "🫓",
  },
  {
    id: 303,
    name: "Charcoal Smoked Paneer Tikka (6 Pcs)",
    isVeg: true,
    portion: "Platter 320g",
    spiceLevel: "Fiery Charcoal 🔥",
    addOns: "Served with Mint Chutney & Laccha Pyaz",
    price: 320,
    quantity: 1,
    imageEmoji: "🍢",
  },
];

export const FoodlyCart: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;

  const [cartItems, setCartItems] = useState<FoodMealItem[]>(() => {
    const scoped = getScopedCart(currentSlug);
    if (scoped && Array.isArray(scoped) && scoped.length > 0) {
      return scoped.map((it, idx) => ({
        id: it.id || it.productId || idx + 300,
        name: it.name || it.productName || "Gourmet Dish",
        isVeg: it.isVeg ?? true,
        portion: it.portion || "Standard Portion (450g)",
        spiceLevel: it.spiceLevel || "Medium Spice 🌶️",
        addOns: it.addOns || "Freshly cooked to order",
        price: it.price || 299,
        quantity: it.quantity || 1,
        imageEmoji: it.imageEmoji || "🥘",
      }));
    }
    return DEFAULT_FOODLY_ITEMS;
  });

  const [cookingInstructions, setCookingInstructions] = useState("Please make gravy medium spicy and pack green chutney separately.");
  const [noPlasticCutlery, setNoPlasticCutlery] = useState(true);
  const [redeemCoins, setRedeemCoins] = useState(false);
  const [riderTip, setRiderTip] = useState<number>(40);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "sodexo" | "cod">("upi");
  const [deliverySpot] = useState("Home • Flat 402, Sunshine Heights, Gate Entry Code #4490");

  useEffect(() => {
    setScopedCart(cartItems, currentSlug);
  }, [cartItems, currentSlug]);

  const updateQuantity = (id: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as FoodMealItem[]
    );
  };

  const removeItem = (id: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    showToast("info", "Dish removed from your kitchen meal tray.");
  };

  const itemTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const deliveryFee = 35; // Cloud kitchen thermal courier fee
  const coinDiscount = redeemCoins ? 50 : 0;
  const grandTotal = Math.max(0, itemTotal + deliveryFee + riderTip - coinDiscount);

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) {
      showToast("error", "Your kitchen tray is empty!");
      return;
    }

    const orderId = Math.floor(100000 + Math.random() * 900000);
    // Clear cart
    setScopedCart([], currentSlug);
    setCartItems([]);
    showToast("success", `Order #FD-${orderId} fired into the kitchen oven! Real-time tracker live.`);
    navigate(`${storePrefix}/thank-you`, {
      state: {
        orderId,
        grandTotal,
        itemsCount: cartItems.length,
        deliverySpot,
        cookingInstructions,
        redeemCoins,
      },
    });
  };

  return (
    <div className="fd-cart-container">
      {/* 1. Cloud Kitchen Banner */}
      <div className="fd-cart-banner">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FaFire style={{ color: "#ffffff", fontSize: "1.2rem" }} />
            <span style={{ fontWeight: 900, fontSize: "1.1rem" }}>
              Foodly Live Central Cloud Kitchen
            </span>
          </div>
          <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", opacity: 0.95 }}>
            Freshly cooked on order • Sealed in 100% food-grade thermal containers above 65°C
          </p>
        </div>

        <div style={{ background: "rgba(0, 0, 0, 0.2)", padding: "6px 14px", borderRadius: 9999, fontSize: "0.8rem", fontWeight: 800 }}>
          ⚡ Average Prep & Dispatch Time: 28 Mins
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div style={{ textAlign: "center", padding: "5rem 1rem", background: "#18181b", borderRadius: "24px", border: "1px solid #27272a" }}>
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🥘</div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 900, color: "#ffffff", marginBottom: "0.5rem" }}>
            Your Kitchen Tray is Empty
          </h2>
          <p style={{ color: "#a1a1aa", marginBottom: "2rem", fontSize: "0.95rem" }}>
            Add piping hot biryanis, clay tandoor naans, rolls, or chef special curries!
          </p>
          <Link
            to={storePrefix}
            style={{
              display: "inline-block",
              background: "#f97316",
              color: "#ffffff",
              padding: "0.85rem 2rem",
              borderRadius: "12px",
              fontWeight: 800,
              textDecoration: "none",
              fontSize: "0.9rem",
            }}
          >
            Explore Gourmet Menu
          </Link>
        </div>
      ) : (
        <div className="fd-cart-grid">
          {/* Left Column: Meal Tray & Chef Instructions */}
          <div>
            {/* Tray Items Card */}
            <div className="fd-cart-card">
              <div className="fd-cart-card-header">
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <FaUtensils style={{ color: "#f97316" }} /> Kitchen Meal Tray ({cartItems.reduce((acc, it) => acc + it.quantity, 0)} items)
                </span>
                <span style={{ color: "#f97316", fontSize: "0.8rem", textTransform: "none", fontWeight: 700 }}>
                  Cooked to Order
                </span>
              </div>

              {cartItems.map((item) => (
                <div key={item.id} className="fd-meal-row">
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                    <div style={{ fontSize: "2.2rem", width: "52px", height: "52px", background: "#27272a", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {item.imageEmoji}
                    </div>

                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 800, fontSize: "1.05rem", color: "#ffffff" }}>
                          {item.name}
                        </span>
                        <span style={{ fontSize: "0.7rem", padding: "2px 6px", borderRadius: 4, background: item.isVeg ? "rgba(34, 197, 94, 0.2)" : "rgba(239, 68, 68, 0.2)", color: item.isVeg ? "#4ade80" : "#f87171", fontWeight: 700 }}>
                          {item.isVeg ? "VEG" : "NON-VEG"}
                        </span>
                      </div>

                      <div style={{ fontSize: "0.775rem", color: "#a1a1aa", marginTop: 4 }}>
                        {item.portion} • <span style={{ color: "#fb923c" }}>{item.spiceLevel}</span>
                      </div>

                      {item.addOns && (
                        <div style={{ fontSize: "0.725rem", color: "#71717a", marginTop: 2 }}>
                          + {item.addOns}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                    <div className="fd-qty-box">
                      <button type="button" className="fd-qty-btn" onClick={() => updateQuantity(item.id, -1)}>
                        <FaMinus style={{ fontSize: "0.7rem" }} />
                      </button>
                      <span style={{ fontWeight: 800, fontSize: "0.9rem", color: "#ffffff", minWidth: "16px", textAlign: "center" }}>
                        {item.quantity}
                      </span>
                      <button type="button" className="fd-qty-btn" onClick={() => updateQuantity(item.id, 1)}>
                        <FaPlus style={{ fontSize: "0.7rem" }} />
                      </button>
                    </div>

                    <div style={{ fontWeight: 900, fontSize: "1.05rem", color: "#ffffff", minWidth: "60px", textAlign: "right" }}>
                      ₹{item.price * item.quantity}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", fontSize: "0.9rem" }}
                      title="Remove dish"
                    >
                      <FaTrashAlt />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Special Instructions for Chef */}
            <div className="fd-cart-card">
              <div className="fd-cart-card-header">
                <span>Cooking & Packaging Instructions</span>
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.775rem", color: "#a1a1aa", fontWeight: 700, marginBottom: "0.4rem" }}>
                  NOTE TO THE CHEF (ALLERGIES / TASTE)
                </label>
                <textarea
                  value={cookingInstructions}
                  onChange={(e) => setCookingInstructions(e.target.value)}
                  rows={2}
                  style={{
                    width: "100%",
                    background: "#27272a",
                    border: "1px solid #3f3f46",
                    borderRadius: "12px",
                    color: "#ffffff",
                    padding: "0.75rem",
                    fontSize: "0.85rem",
                    fontFamily: "inherit",
                    resize: "none",
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 0", borderTop: "1px solid #27272a" }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.85rem", color: "#ffffff" }}>
                    🌱 Do NOT Send Disposable Plastic Cutlery
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a" }}>
                    Help us keep the planet green. We will send tissues only.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={noPlasticCutlery}
                  onChange={(e) => setNoPlasticCutlery(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "#f97316", cursor: "pointer" }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Address, Tip, Bill & Checkout */}
          <div>
            {/* Delivery Hotspot */}
            <div className="fd-cart-card">
              <div className="fd-cart-card-header">
                <span>Delivery Hotspot</span>
                <span style={{ color: "#f97316", fontSize: "0.75rem" }}>~28 Mins</span>
              </div>
              <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.85rem", color: "#d4d4d8", lineHeight: 1.5 }}>
                {deliverySpot}
              </p>
              <div style={{ fontSize: "0.75rem", color: "#fb923c", background: "rgba(249, 115, 22, 0.1)", padding: "6px 10px", borderRadius: "8px", fontWeight: 700, border: "1px solid rgba(249, 115, 22, 0.2)" }}>
                🛵 Electric Delivery Rider will receive gate code automatically
              </div>
            </div>

            {/* Foodly Loyalty Flame Coins */}
            <div className="fd-cart-card">
              <div className="fd-cart-card-header">
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <FaCoins style={{ color: "#f97316" }} /> Flame Loyalty Coins
                </span>
                <span style={{ fontSize: "0.75rem", color: "#a1a1aa" }}>Balance: 1,420</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.85rem", color: "#ffffff" }}>
                    Redeem 500 Coins for ₹50 Off
                  </div>
                  <div style={{ fontSize: "0.725rem", color: "#71717a" }}>
                    Instant discount applied on this meal
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={redeemCoins}
                  onChange={(e) => setRedeemCoins(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "#f97316", cursor: "pointer" }}
                />
              </div>
            </div>

            {/* Rider Tip */}
            <div className="fd-cart-card">
              <div className="fd-cart-card-header">
                <span>Tip Cloud Kitchen Pilot</span>
                <span style={{ fontSize: "0.75rem", color: "#71717a" }}>100% to rider</span>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {[0, 20, 40, 60].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className={`fd-tip-btn ${riderTip === amt ? "active" : ""}`}
                    onClick={() => setRiderTip(amt)}
                  >
                    {amt === 0 ? "No Tip" : `₹${amt}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Order Price Details */}
            <div className="fd-cart-card">
              <div className="fd-cart-card-header">
                <span>Bill Breakdown</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#a1a1aa" }}>
                <span>Dishes & Meal Total</span>
                <span style={{ fontWeight: 700, color: "#ffffff" }}>₹{itemTotal}</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#a1a1aa" }}>
                <span>Thermal Delivery & Packing</span>
                <span style={{ color: "#ffffff" }}>₹{deliveryFee}</span>
              </div>

              {redeemCoins && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#4ade80" }}>
                  <span>Flame Coins Redeemed</span>
                  <span style={{ fontWeight: 800 }}>-₹{coinDiscount}</span>
                </div>
              )}

              {riderTip > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#a1a1aa" }}>
                  <span>Delivery Pilot Tip</span>
                  <span style={{ color: "#ffffff" }}>₹{riderTip}</span>
                </div>
              )}

              <div style={{ borderTop: "1px solid #27272a", paddingTop: "1rem", marginTop: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: "1.1rem", color: "#ffffff" }}>Total to Pay</div>
                  <div style={{ fontSize: "0.75rem", color: "#f97316" }}>Earn 48 Flame Coins on this order</div>
                </div>
                <div style={{ fontWeight: 900, fontSize: "1.45rem", color: "#f97316" }}>
                  ₹{grandTotal}
                </div>
              </div>

              {/* Payment Methods */}
              <div style={{ marginTop: "1.5rem", borderTop: "1px solid #27272a", paddingTop: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 800, color: "#a1a1aa", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                  SELECT PAYMENT PREFERENCE
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "1.25rem" }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    style={{
                      border: "1.5px solid",
                      borderColor: paymentMethod === "upi" ? "#f97316" : "#27272a",
                      background: paymentMethod === "upi" ? "rgba(249, 115, 22, 0.15)" : "#27272a",
                      color: "#ffffff",
                      borderRadius: "10px",
                      padding: "0.65rem",
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <FaQrcode style={{ color: "#f97316" }} /> Instant UPI / GPay
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("sodexo")}
                    style={{
                      border: "1.5px solid",
                      borderColor: paymentMethod === "sodexo" ? "#f97316" : "#27272a",
                      background: paymentMethod === "sodexo" ? "rgba(249, 115, 22, 0.15)" : "#27272a",
                      color: "#ffffff",
                      borderRadius: "10px",
                      padding: "0.65rem",
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <FaCreditCard style={{ color: "#f97316" }} /> Food Card / Sodexo
                  </button>
                </div>

                <button
                  type="button"
                  className="fd-hot-btn"
                  onClick={handlePlaceOrder}
                >
                  <FaFire /> Fire into Kitchen Oven (Pay ₹{grandTotal})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodlyCart;
