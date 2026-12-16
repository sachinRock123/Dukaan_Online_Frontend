import React from "react";
import { useLocation, Link } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import {
  FaFire,
  FaCheckCircle,
  FaMotorcycle,
  FaUtensils,
  FaPhoneAlt,
  FaArrowRight,
} from "react-icons/fa";
import "./FoodlyCart.css";

export const FoodlyThankYou: React.FC = () => {
  const location = useLocation();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;

  const state = (location.state || {}) as {
    orderId?: number;
    grandTotal?: number;
    itemsCount?: number;
    deliverySpot?: string;
    cookingInstructions?: string;
    redeemCoins?: boolean;
  };

  const orderId = state.orderId || Math.floor(100000 + Math.random() * 900000);
  const total = state.grandTotal || 919;

  return (
    <div className="fd-cart-container" style={{ maxWidth: "860px" }}>
      {/* 1. Gourmet Confirmation Header */}
      <div
        style={{
          background: "#18181b",
          border: "2px solid #27272a",
          borderRadius: "28px",
          padding: "3rem 2rem",
          textAlign: "center",
          boxShadow: "0 10px 40px rgba(0, 0, 0, 0.5)",
          marginBottom: "2rem",
          position: "relative",
        }}
      >
        <div
          style={{
            width: "72px",
            height: "72px",
            borderRadius: "50%",
            background: "rgba(249, 115, 22, 0.15)",
            border: "1.5px solid rgba(249, 115, 22, 0.35)",
            color: "#f97316",
            fontSize: "2.4rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1.5rem",
          }}
        >
          <FaFire />
        </div>

        <span
          style={{
            background: "rgba(249, 115, 22, 0.2)",
            color: "#fb923c",
            padding: "4px 14px",
            borderRadius: 9999,
            fontSize: "0.8rem",
            fontWeight: 800,
            letterSpacing: "0.06em",
          }}
        >
          🔥 FIRED INTO CLOUD KITCHEN OVEN
        </span>

        <h1 style={{ fontSize: "2rem", fontWeight: 900, color: "#ffffff", margin: "0.75rem 0 0.5rem 0" }}>
          Meal Order Confirmed & Simmering!
        </h1>

        <p style={{ margin: "0 0 1.5rem 0", color: "#a1a1aa", fontSize: "0.95rem" }}>
          Your order <strong>#FD-{orderId}</strong> is being prepared by our master chefs with fresh whole spices.
        </p>

        {/* Details Pill Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "1.5rem",
            flexWrap: "wrap",
            padding: "1rem",
            background: "#27272a",
            borderRadius: "14px",
            maxWidth: "620px",
            margin: "0 auto 1.5rem",
            fontSize: "0.85rem",
            color: "#d4d4d8",
          }}
        >
          <div>
            Amount Paid: <strong style={{ color: "#ffffff" }}>₹{total}</strong>
          </div>
          <div>•</div>
          <div>
            Prep Time: <strong style={{ color: "#f97316" }}>~28 Mins</strong>
          </div>
          <div>•</div>
          <div>
            Coins Earned: <strong style={{ color: "#fb923c" }}>+48 Coins</strong>
          </div>
        </div>

        {state.cookingInstructions && (
          <div
            style={{
              background: "rgba(249, 115, 22, 0.08)",
              border: "1px dashed rgba(249, 115, 22, 0.3)",
              borderRadius: "12px",
              padding: "0.75rem 1rem",
              maxWidth: "620px",
              margin: "0 auto",
              textAlign: "left",
              fontSize: "0.8rem",
              color: "#fb923c",
            }}
          >
            <strong>Chef Note Registered:</strong> "{state.cookingInstructions}"
          </div>
        )}
      </div>

      {/* 2. Live Clay Tandoor & Oven Stepper */}
      <div
        style={{
          background: "#18181b",
          border: "1px solid #27272a",
          borderRadius: "24px",
          padding: "2rem",
          marginBottom: "2rem",
        }}
      >
        <h3 style={{ margin: "0 0 1.5rem 0", fontSize: "1.1rem", fontWeight: 800, color: "#ffffff" }}>
          Live Cloud Kitchen Status
        </h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
            <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#22c55e", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>
              <FaCheckCircle />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#ffffff" }}>Kitchen Ticket Printed & Ingredients Weighed</div>
              <div style={{ fontSize: "0.8rem", color: "#71717a" }}>Marinated meats and fresh cottage cheese allocated</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
            <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#f97316", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, boxShadow: "0 0 15px rgba(249, 115, 22, 0.6)" }}>
              <FaFire />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f97316" }}>In Clay Tandoor & Dum Pot Simmering (Active)</div>
              <div style={{ fontSize: "0.8rem", color: "#a1a1aa" }}>Cooked on slow embers for intense authentic aroma</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start", opacity: 0.45 }}>
            <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "#27272a", color: "#a1a1aa", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>
              <FaMotorcycle />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#ffffff" }}>Thermal Sealed & Dispatched with Rider</div>
              <div style={{ fontSize: "0.8rem", color: "#71717a" }}>Packed in insulated heat bag above 65°C</div>
            </div>
          </div>
        </div>

        {/* Call Chef Support */}
        <div
          style={{
            marginTop: "2rem",
            padding: "1rem",
            background: "#27272a",
            borderRadius: "14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ fontSize: "1.75rem" }}>👨‍🍳</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#ffffff" }}>
                Executive Chef: Chef Arvind Rao
              </div>
              <div style={{ fontSize: "0.75rem", color: "#a1a1aa" }}>
                Central Cloud Kitchen Desk • Station 4
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => showToast("info", "Connecting to Kitchen Desk (+91 80-4567-8901)...")}
            style={{
              background: "#f97316",
              color: "#ffffff",
              border: "none",
              padding: "0.55rem 1.1rem",
              borderRadius: "10px",
              fontSize: "0.8rem",
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <FaPhoneAlt /> Call Kitchen Desk
          </button>
        </div>
      </div>

      {/* 3. Action Buttons */}
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
        <Link
          to={storePrefix}
          style={{
            background: "#f97316",
            color: "#ffffff",
            padding: "0.9rem 2rem",
            borderRadius: "12px",
            fontWeight: 800,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 4px 20px rgba(249, 115, 22, 0.35)",
            fontSize: "0.85rem",
          }}
        >
          <FaUtensils /> Order Another Craving
        </Link>

        <Link
          to={`${storePrefix}/profile`}
          style={{
            background: "#27272a",
            color: "#ffffff",
            border: "1.5px solid #3f3f46",
            padding: "0.9rem 2rem",
            borderRadius: "12px",
            fontWeight: 800,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "0.85rem",
          }}
        >
          View Foodie Profile & Orders <FaArrowRight />
        </Link>
      </div>
    </div>
  );
};

export default FoodlyThankYou;
