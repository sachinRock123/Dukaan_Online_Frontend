import React, { useState } from "react";
import { Product } from "../../../Types/Interface/IProduct";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../../../Store/ConfigureStore";
import { addToCart, setCartList, fetchCart } from "../../../Store/EntitySlices";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import { CartItem } from "../../../Types/Interface/ICart";
import { FaTimes, FaCheck, FaSpinner, FaFire } from "react-icons/fa";

interface FoodlyCustomizationModalProps {
  product: Product | null;
  onClose: () => void;
  onRequireLogin: () => void;
}

export const FoodlyCustomizationModal: React.FC<FoodlyCustomizationModalProps> = ({
  product,
  onClose,
  onRequireLogin,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { userId, token } = useAuth();
  const customerId = userId ? Number(userId) : null;
  const { showToast } = useToast();

  const [portion, setPortion] = useState<"Regular" | "Full" | "Jumbo">("Regular");
  const [spice, setSpice] = useState<string>("Medium");
  const [addons, setAddons] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  if (!product) return null;

  const basePrice = Number(
    product.productVariants?.[0]?.salePrice ||
      product.productVariants?.[0]?.price ||
      product.basePrice ||
      199
  );

  const portionCosts: Record<"Regular" | "Full" | "Jumbo", number> = {
    Regular: 0,
    Full: 90,
    Jumbo: 150,
  };

  const portionWeights: Record<"Regular" | "Full" | "Jumbo", string> = {
    Regular: "380g",
    Full: "480g",
    Jumbo: "560g",
  };

  const availableAddons = [
    { id: "cheese", label: "Extra Grated Cheese", price: 35 },
    { id: "butter", label: "Extra Butter Topping", price: 25 },
    { id: "sundried", label: "Sun-dried Tomatoes & Olives", price: 45 },
    { id: "raita", label: "Mint & Boondi Raita Side", price: 40 },
    { id: "salad", label: "Fresh Mediterranean Salad", price: 30 },
    { id: "herbs", label: "Garlic Butter & Parsley Herbs", price: 20 },
  ];

  const addonsTotal = addons.reduce((sum, addId) => {
    const item = availableAddons.find((a) => a.id === addId);
    return sum + (item ? item.price : 0);
  }, 0);

  const finalTotal = basePrice + portionCosts[portion] + addonsTotal;

  const toggleAddon = (id: string) => {
    if (addons.includes(id)) {
      setAddons(addons.filter((a) => a !== id));
    } else {
      setAddons([...addons, id]);
    }
  };

  const handleConfirmAdd = async () => {
    if (!token || !customerId) {
      showToast("info", "Please log in to add items to your dining order.");
      onClose();
      onRequireLogin();
      return;
    }

    try {
      setSubmitting(true);
      const entity: CartItem = {
        cartId: 0,
        customerId,
        productId: product.productId,
        quantity: 1,
      };

      const res = (await dispatch(addToCart({ url: "/api/Cart", entity })).unwrap()) as any;
      if (res?.success) {
        showToast(
          "success",
          `Added ${product.name} (${portion} - ${portionWeights[portion]}) to your order!`
        );
        const refreshed = (await dispatch(fetchCart({ customerId })).unwrap()) as any;
        if (refreshed?.success && refreshed.content) {
          dispatch(
            setCartList(Array.isArray(refreshed.content) ? refreshed.content : [refreshed.content])
          );
        }
        onClose();
      }
    } catch (err: any) {
      showToast("error", err?.message || "Failed to add customised item to cart.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.55)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          maxWidth: "520px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          padding: "1.75rem",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.25rem",
            paddingBottom: "0.75rem",
            borderBottom: "1px solid #fed7aa",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, color: "#1c1917" }}>
              Build Your Dish: {product.name}
            </h3>
            <span style={{ fontSize: "0.85rem", color: "#ea580c", fontWeight: 700 }}>
              Base Price: ₹{basePrice}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.2rem",
              cursor: "pointer",
              color: "#64748b",
            }}
          >
            <FaTimes />
          </button>
        </div>

        {/* Portion Size Selection */}
        <div style={{ marginBottom: "1.25rem" }}>
          <label
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 800,
              color: "#44403c",
              marginBottom: "0.5rem",
            }}
          >
            1. Select Portion Size *
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
            {(["Regular", "Full", "Jumbo"] as const).map((p) => {
              const isSelected = portion === p;
              const cost = portionCosts[p];
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPortion(p)}
                  style={{
                    padding: "0.65rem 0.4rem",
                    borderRadius: "8px",
                    border: isSelected ? "2px solid #ea580c" : "1px solid #cbd5e1",
                    background: isSelected ? "#fff7ed" : "#f8fafc",
                    color: isSelected ? "#c2410c" : "#334155",
                    fontWeight: 700,
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                >
                  <div style={{ fontSize: "0.85rem" }}>{p}</div>
                  <div style={{ fontSize: "0.7rem", color: isSelected ? "#ea580c" : "#64748b" }}>
                    {portionWeights[p]} {cost > 0 && `(+₹${cost})`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Spice Level */}
        <div style={{ marginBottom: "1.25rem" }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "0.85rem",
              fontWeight: 800,
              color: "#44403c",
              marginBottom: "0.5rem",
            }}
          >
            <FaFire style={{ color: "#ef4444" }} />
            <span>2. Spiciness Preference</span>
          </label>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {["Mild 🍃", "Medium 🌶️", "Spicy 🔥", "Extra Hot 🔥🔥"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpice(s)}
                style={{
                  flex: 1,
                  padding: "0.5rem 0.25rem",
                  borderRadius: "8px",
                  border: spice === s ? "1.5px solid #ea580c" : "1px solid #e2e8f0",
                  background: spice === s ? "#fff7ed" : "#ffffff",
                  color: spice === s ? "#ea580c" : "#64748b",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Add-ons */}
        <div style={{ marginBottom: "1.5rem" }}>
          <label
            style={{
              display: "block",
              fontSize: "0.85rem",
              fontWeight: 800,
              color: "#44403c",
              marginBottom: "0.5rem",
            }}
          >
            3. Build Your Meal: Add-ons & Sides
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {availableAddons.map((add) => {
              const selected = addons.includes(add.id);
              return (
                <div
                  key={add.id}
                  onClick={() => toggleAddon(add.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.6rem 0.85rem",
                    borderRadius: "8px",
                    border: selected ? "1.5px solid #ea580c" : "1px solid #e2e8f0",
                    background: selected ? "#fff7ed" : "#ffffff",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      color: selected ? "#c2410c" : "#334155",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      readOnly
                      style={{ accentColor: "#ea580c" }}
                    />
                    {add.label}
                  </span>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#ea580c" }}>
                    +₹{add.price}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer / Add to Order CTA */}
        <div
          style={{
            borderTop: "1px solid #fed7aa",
            paddingTop: "1.25rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <span style={{ fontSize: "0.75rem", color: "#78716c", display: "block" }}>
              Total Dish Price
            </span>
            <span style={{ fontSize: "1.35rem", fontWeight: 800, color: "#ea580c" }}>
              ₹{finalTotal}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmAdd}
            disabled={submitting}
            style={{
              padding: "0.75rem 1.75rem",
              borderRadius: "10px",
              background: "#ea580c",
              color: "#ffffff",
              border: "none",
              fontSize: "0.95rem",
              fontWeight: 800,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 12px rgba(234, 88, 12, 0.25)",
            }}
          >
            {submitting ? <FaSpinner className="fa-spin" /> : <FaCheck />}
            <span>Confirm & Add to Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodlyCustomizationModal;
