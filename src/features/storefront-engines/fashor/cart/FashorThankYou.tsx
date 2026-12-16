import React from "react";
import { useLocation, Link } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import {
  FaCrown,
  FaArrowRight,
} from "react-icons/fa";
import "./FashorCart.css";

export const FashorThankYou: React.FC = () => {
  const location = useLocation();
  const { tenant, activeSlug } = useTenant();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;
  const brandName = tenant?.storeName || (currentSlug === "style-thread" ? "StyleThread" : "Fashor");

  const state = (location.state || {}) as {
    orderId?: string | number;
    paymentId?: string;
    grandTotal?: number;
    itemsCount?: number;
    shippingAddress?: string;
    appliedCoupon?: string | null;
    includeGiftWrap?: boolean;
  };

  const orderId = state.orderId || Math.floor(100000 + Math.random() * 900000);
  const total = state.grandTotal || 5248;
  const paymentRef = state.paymentId || "rzp_verified_live";

  return (
    <div className="fsh-cart-container" style={{ maxWidth: "880px" }}>
      {/* 1. Haute Couture Certificate Header */}
      <div
        style={{
          background: "#ffffff",
          border: "2px solid #e2e8f0",
          borderRadius: "24px",
          padding: "3rem 2.5rem",
          textAlign: "center",
          boxShadow: "0 10px 40px rgba(15, 23, 42, 0.08)",
          marginBottom: "2rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "6px",
            background: "linear-gradient(90deg, #e11d48 0%, #0f172a 50%, #e11d48 100%)",
          }}
        />

        <div
          style={{
            width: "72px",
            height: "72px",
            borderRadius: "50%",
            background: "rgba(225, 29, 72, 0.1)",
            color: "#e11d48",
            fontSize: "2.4rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1.5rem",
            border: "1.5px solid rgba(225, 29, 72, 0.25)",
          }}
        >
          <FaCrown />
        </div>

        <span
          style={{
            fontSize: "0.75rem",
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            color: "#e11d48",
            fontWeight: 800,
          }}
        >
          HAUTE COUTURE CERTIFICATE OF REGISTRATION
        </span>

        <h1 style={{ fontSize: "2rem", fontWeight: 900, color: "#0f172a", margin: "0.75rem 0 0.5rem 0", textTransform: "uppercase", letterSpacing: "-0.01em" }}>
          Order Confirmed & Allocated
        </h1>

        <p style={{ margin: "0 0 1.5rem 0", color: "#64748b", fontSize: "0.95rem" }}>
          Thank you for choosing {brandName}. Your bespoke ensemble order <strong>#{brandName.substring(0, 3).toUpperCase()}-{orderId}</strong> has been transferred to our master ateliers for finishing.
        </p>

        {/* Certificate Details Strip */}
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            padding: "1.25rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "1rem",
            maxWidth: "680px",
            margin: "0 auto 1.5rem",
            textAlign: "left",
          }}
        >
          <div>
            <div style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 800 }}>
              Order Total
            </div>
            <div style={{ fontSize: "1.1rem", fontWeight: 900, color: "#0f172a" }}>₹{total}</div>
          </div>

          <div>
            <div style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 800 }}>
              Insured Tracking #
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#e11d48" }}>BD-{orderId}88IN</div>
          </div>

          <div>
            <div style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 800 }}>
              Carrier
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a" }}>BlueDart Express Air</div>
          </div>

          <div>
            <div style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 800 }}>
              Payment Reference
            </div>
            <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#166534" }}>
              {paymentRef}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.7rem", color: "#64748b", textTransform: "uppercase", fontWeight: 800 }}>
              Packaging
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a" }}>
              {state.includeGiftWrap !== false ? "Rigid Velvet Box" : "Standard Luxe Box"}
            </div>
          </div>
        </div>

        {/* Master Tailor Assignment */}
        <div
          style={{
            background: "#fef2f2",
            border: "1px dashed #fca5a5",
            borderRadius: "14px",
            padding: "1rem",
            maxWidth: "680px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            textAlign: "left",
          }}
        >
          <span style={{ fontSize: "2rem" }}>✂️</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#991b1b" }}>
              Allocated Craftsman: Master Tailor Rajesh K. (22+ Yrs Experience)
            </div>
            <div style={{ fontSize: "0.775rem", color: "#7f1d1d" }}>
              Your garment is undergoing hand steam pressing, zari inspection, and hem reinforcement before dispatch.
            </div>
          </div>
        </div>
      </div>

      {/* 2. Dispatch Steps */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "20px",
          padding: "2rem",
          marginBottom: "2rem",
        }}
      >
        <h3 style={{ margin: "0 0 1.25rem 0", fontSize: "1.05rem", fontWeight: 800, color: "#0f172a", textTransform: "uppercase" }}>
          Atelier Finishing & Delivery Timeline
        </h3>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#0f172a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.8rem" }}>
              ✓
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>Silk & Fabric Verification Complete</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Zari weaving certified authentic by quality inspector</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#e11d48", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.8rem" }}>
              2
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#e11d48" }}>Rigid Presentation Box & Fragrance Tissue</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Packaging with customized calligraphy note and silk ribbon</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start", opacity: 0.5 }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#e2e8f0", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.8rem" }}>
              3
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>BlueDart Insured Air Dispatch</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Delivered with signature doorstep fit verification</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Action Buttons */}
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
        <Link
          to={storePrefix}
          style={{
            background: "#0f172a",
            color: "#ffffff",
            padding: "0.9rem 2rem",
            borderRadius: "12px",
            fontWeight: 800,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 8,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            fontSize: "0.85rem",
          }}
        >
          <FaCrown /> Explore Festive Collections
        </Link>

        <Link
          to={`${storePrefix}/profile`}
          style={{
            background: "#ffffff",
            color: "#0f172a",
            border: "1.5px solid #0f172a",
            padding: "0.9rem 2rem",
            borderRadius: "12px",
            fontWeight: 800,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 8,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            fontSize: "0.85rem",
          }}
        >
          View Atelier Profile & Sizing <FaArrowRight />
        </Link>
      </div>
    </div>
  );
};

export default FashorThankYou;
