import React, { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import {
  FaCheckCircle,
  FaShoppingBasket,
  FaPhoneAlt,
  FaArrowRight,
} from "react-icons/fa";
import "./FreshMartCart.css";

export const FreshMartThankYou: React.FC = () => {
  const location = useLocation();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "freshmart";
  const storePrefix = `/store/${currentSlug}`;

  const state = (location.state || {}) as {
    orderId?: number;
    grandTotal?: number;
    deliverySlot?: string;
    address?: string;
    itemCount?: number;
    paymentMethod?: string;
  };

  const orderId = state.orderId || Math.floor(100000 + Math.random() * 900000);
  const total = state.grandTotal || 167;

  // Real-time ticking 15-minute countdown (e.g. 14:52)
  const [secondsLeft, setSecondsLeft] = useState(882); // 14 mins 42 secs

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;

  return (
    <div className="fm-cart-container" style={{ maxWidth: "860px" }}>
      {/* 1. Thank You Header Card */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "24px",
          padding: "2.5rem 2rem",
          textAlign: "center",
          boxShadow: "0 10px 40px rgba(0, 0, 0, 0.05)",
          marginBottom: "2rem",
        }}
      >
        <div
          style={{
            width: "68px",
            height: "68px",
            borderRadius: "50%",
            background: "#dcfce7",
            color: "#16a34a",
            fontSize: "2.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1.25rem",
          }}
        >
          <FaCheckCircle />
        </div>

        <span
          style={{
            background: "#f0fdf4",
            color: "#15803d",
            padding: "4px 14px",
            borderRadius: 9999,
            fontSize: "0.8rem",
            fontWeight: 800,
            letterSpacing: "0.04em",
          }}
        >
          ⚡ DARK STORE ORDER CONFIRMED
        </span>

        <h1 style={{ fontSize: "1.85rem", fontWeight: 900, color: "#0f172a", margin: "0.75rem 0 0.5rem 0" }}>
          Thank You for Shopping Fresh!
        </h1>
        <p style={{ margin: "0 0 1.5rem 0", color: "#64748b", fontSize: "0.95rem" }}>
          Your farm produce order <strong>#FM-{orderId}</strong> is being packed at the Indiranagar Mandi Hub.
        </p>

        {/* 15-Minute Countdown Display */}
        <div
          style={{
            background: "linear-gradient(135deg, #15803d 0%, #166534 100%)",
            color: "#ffffff",
            borderRadius: "20px",
            padding: "1.5rem",
            maxWidth: "480px",
            margin: "0 auto 1.5rem",
            boxShadow: "0 8px 25px rgba(21, 128, 61, 0.25)",
          }}
        >
          <div style={{ fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#a7f3d0" }}>
            ESTIMATED DELIVERY COUNTDOWN
          </div>
          <div style={{ fontSize: "3rem", fontWeight: 900, fontFamily: "monospace", margin: "4px 0" }}>
            {formattedTime}
          </div>
          <div style={{ fontSize: "0.85rem", color: "#d1fae5" }}>
            ⚡ Dark Store Rider is picking your order right now
          </div>
        </div>

        {/* Details Pill Strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "1.5rem",
            flexWrap: "wrap",
            padding: "1rem",
            background: "#f8fafc",
            borderRadius: "14px",
            maxWidth: "600px",
            margin: "0 auto",
            fontSize: "0.85rem",
            color: "#334155",
          }}
        >
          <div>
            Amount Paid: <strong>₹{total}</strong>
          </div>
          <div>•</div>
          <div>
            Slot: <strong>15-Min Express</strong>
          </div>
          <div>•</div>
          <div>
            Items: <strong>{state.itemCount || 3} fresh packs</strong>
          </div>
        </div>
      </div>

      {/* 2. Dark Store Packing & Dispatch Tracker */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "20px",
          padding: "2rem",
          marginBottom: "2rem",
        }}
      >
        <h3 style={{ margin: "0 0 1.25rem 0", fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>
          Live Fulfillment Progress
        </h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#22c55e", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.8rem" }}>
              ✓
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>Order Received & Stock Reserved</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Farm produce allocated from direct grower crates</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#15803d", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.8rem", animation: "pulse 1.5s infinite" }}>
              ⚡
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#15803d" }}>Ozone Sanitization & Quality Weighed</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Certified packers checking crispness and weighing precisely</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start", opacity: 0.5 }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#e2e8f0", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.8rem" }}>
              3
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>Out for Express Delivery</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Rider on EV scooter departing Indiranagar Hub</div>
            </div>
          </div>
        </div>

        {/* Rider / Hub Contact */}
        <div
          style={{
            marginTop: "1.75rem",
            padding: "1rem",
            background: "#f0fdf4",
            borderRadius: "14px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.75rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span style={{ fontSize: "1.75rem" }}>🛵</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#166534" }}>
                Delivery Partner: Ramesh V. (4.9⭐)
              </div>
              <div style={{ fontSize: "0.75rem", color: "#15803d" }}>
                Dark Store Dispatch Assistant • Direct Mandi Van
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => showToast("info", "Connecting to Dark Store Dispatcher (+91 80-2345-6789)...")}
            style={{
              background: "#15803d",
              color: "#ffffff",
              border: "none",
              padding: "0.5rem 1rem",
              borderRadius: "10px",
              fontSize: "0.8rem",
              fontWeight: 800,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <FaPhoneAlt /> Call Hub Dispatch
          </button>
        </div>
      </div>

      {/* 3. Action Buttons */}
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
        <Link
          to={storePrefix}
          style={{
            background: "#15803d",
            color: "#ffffff",
            padding: "0.85rem 1.75rem",
            borderRadius: "12px",
            fontWeight: 800,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 4px 15px rgba(21, 128, 61, 0.25)",
          }}
        >
          <FaShoppingBasket /> Order More Mandi Groceries
        </Link>

        <Link
          to={`${storePrefix}/profile`}
          style={{
            background: "#ffffff",
            color: "#0f172a",
            border: "1.5px solid #cbd5e1",
            padding: "0.85rem 1.75rem",
            borderRadius: "12px",
            fontWeight: 800,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          View Mandi Profile & Orders <FaArrowRight />
        </Link>
      </div>
    </div>
  );
};

export default FreshMartThankYou;
