import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import OrderTracker from "../../Components/OrderTracker/OrderTracker";
import "./ThankYou.css";
import { FaShoppingBag, FaArrowRight } from "react-icons/fa";

interface ThankYouLocationState {
  orderId?: number;
  paymentId?: string;
}

const ThankYou: React.FC = () => {
  const navigate = useNavigate();
  const { storeSlug } = useParams<{ storeSlug?: string }>();
  const currentStoreSlug = storeSlug || "dukaanonline";
  const location = useLocation();
  const state = location.state as ThankYouLocationState | null;
  const orderId = state?.orderId;
  const paymentId = state?.paymentId;

  return (
    <main className="thank-you" aria-labelledby="thank-you-title" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem 1rem" }}>
      <div className="thank-you__glow thank-you__glow--one" />
      <div className="thank-you__glow thank-you__glow--two" />
      <div className="thank-you__confetti" aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <span key={index} style={{ "--confetti-index": index } as React.CSSProperties} />
        ))}
      </div>

      <section className="thank-you__card" style={{ marginBottom: "2rem" }}>
        <div className="thank-you__checkmark" aria-hidden="true">
          <svg viewBox="0 0 52 52" role="presentation">
            <circle cx="26" cy="26" r="24" />
            <path d="m15 27 7 7 15-16" />
          </svg>
        </div>
        <p className="thank-you__eyebrow">Payment Complete & Verified</p>
        <h1 id="thank-you-title">Thank you for your order!</h1>
        <p className="thank-you__message">
          Your payment has been verified and your order has been received by the merchant. We will notify you at every step of delivery.
        </p>

        {orderId && (
          <div
            style={{
              backgroundColor: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "8px",
              padding: "0.75rem 1rem",
              margin: "1rem auto 1.5rem",
              maxWidth: "400px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: "0.85rem", color: "#166534" }}>Order Confirmation #:</span>
            <strong style={{ fontSize: "1.05rem", color: "#14532d", letterSpacing: "0.04em" }}>#{orderId}</strong>
          </div>
        )}

        {paymentId && (
          <p className="thank-you__reference">
            Payment reference <strong>••••{paymentId.slice(-8)}</strong>
          </p>
        )}

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap", marginTop: "1.5rem" }}>
          <button className="thank-you__button" onClick={() => navigate(`/store/${currentStoreSlug}`)}>
            <FaShoppingBag style={{ marginRight: "6px" }} /> Continue Shopping
          </button>
          <button
            type="button"
            className="thank-you__button"
            style={{ backgroundColor: "#ffffff", color: "#1e293b", border: "1px solid #cbd5e1" }}
            onClick={() => navigate(`/profile`)}
          >
            View All Orders <FaArrowRight style={{ marginLeft: "6px" }} />
          </button>
        </div>
      </section>

      {/* ── Real-Time Order Tracking Timeline Component ── */}
      {orderId && (
        <section
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
            padding: "1.5rem",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
          }}
        >
          <OrderTracker orderId={orderId} />
        </section>
      )}
    </main>
  );
};

export default ThankYou;
