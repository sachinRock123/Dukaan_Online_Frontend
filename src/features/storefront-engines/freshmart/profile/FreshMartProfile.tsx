import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { clearStoredAuth } from "../../../../Utils/Helper/authHelpers";
import {
  FaBolt,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaSignOutAlt,
} from "react-icons/fa";
import "./FreshMartProfile.css";

export const FreshMartProfile: React.FC = () => {
  const navigate = useNavigate();
  const { logout, email, userId } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "freshmart";
  const storePrefix = `/store/${currentSlug}`;

  const handleSignOut = () => {
    clearStoredAuth(currentSlug);
    logout();
    showToast("info", "Signed out of FreshMart.");
    navigate(storePrefix);
  };

  const handleReorderStaple = (itemName: string) => {
    showToast("success", `Added ${itemName} to your fresh mandi basket!`);
  };

  return (
    <div className="fm-prof-container">
      {/* 1. FreshMart User Profile Hero */}
      <div className="fm-prof-hero">
        <div className="fm-prof-user-left">
          <div className="fm-prof-avatar">👨‍🌾</div>
          <div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 900, margin: 0 }}>
                {email ? email.split("@")[0] : "Grocery Customer"}
              </h2>
              <span className="fm-prof-badge">FreshPass VIP</span>
            </div>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.825rem", color: "#a7f3d0" }}>
              {email || "ramesh.sharma@example.com"} • Customer ID: #{userId || "8821"}
            </p>
            <p style={{ margin: "6px 0 0 0", fontSize: "0.775rem", color: "#d1fae5" }}>
              Mandi Wallet Balance: <strong>₹240</strong> (Instant refund credits)
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="button"
            onClick={handleSignOut}
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              color: "#ffffff",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              padding: "0.6rem 1rem",
              borderRadius: "10px",
              fontSize: "0.775rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <FaSignOutAlt /> Sign Out (FreshMart)
          </button>
        </div>
      </div>

      {/* 2. Main Profile Content */}
      <div className="fm-prof-grid">
        {/* Left Column: Live 15-Min Order & Weekly Staples */}
        <div>
          {/* Live Order Card */}
          <div className="fm-prof-card fm-prof-live-card">
            <div className="fm-prof-card-title">
              <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#15803d" }}>
                <FaBolt /> Live Delivery • Order #FM-88219
              </span>
              <span style={{ background: "#dcfce7", color: "#166534", padding: "2px 8px", borderRadius: 9999, fontSize: "0.7rem", fontWeight: 800 }}>
                Arriving in 9 mins
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div>
                <h4 style={{ margin: "0 0 4px 0", fontSize: "0.95rem", fontWeight: 800 }}>
                  Delivery Partner: Ravi Kumar 🛵
                </h4>
                <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>
                  Dispatched from Indiranagar Hyperlocal Dark Store
                </p>
              </div>
              <a
                href="tel:+919876543210"
                style={{
                  background: "#16a34a",
                  color: "#ffffff",
                  textDecoration: "none",
                  padding: "0.45rem 0.9rem",
                  borderRadius: "10px",
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <FaPhoneAlt /> Call Partner
              </a>
            </div>
            <div style={{ background: "#f1f5f9", height: 8, borderRadius: 9999, overflow: "hidden" }}>
              <div style={{ background: "#16a34a", height: "100%", width: "70%" }} />
            </div>
          </div>

          {/* Weekly Pantry Staples 1-Click Reorder */}
          <div className="fm-prof-card">
            <div className="fm-prof-card-title">
              <span>Weekly Pantry Staples</span>
              <span style={{ fontSize: "0.75rem", color: "#16a34a", textTransform: "none" }}>
                1-Click Quick Reorder
              </span>
            </div>
            <div className="fm-prof-staples-grid">
              <div className="fm-staple-item">
                <span style={{ fontSize: "2rem", display: "block" }}>🥛</span>
                <span style={{ fontSize: "0.8rem", fontWeight: 800, display: "block" }}>A2 Whole Milk</span>
                <span style={{ fontSize: "0.7rem", color: "#64748b" }}>₹64 • 1 Litre</span>
                <button
                  type="button"
                  className="fm-staple-btn"
                  onClick={() => handleReorderStaple("A2 Whole Milk")}
                >
                  + Add to Basket
                </button>
              </div>

              <div className="fm-staple-item">
                <span style={{ fontSize: "2rem", display: "block" }}>🍅</span>
                <span style={{ fontSize: "0.8rem", fontWeight: 800, display: "block" }}>Hybrid Tomatoes</span>
                <span style={{ fontSize: "0.7rem", color: "#64748b" }}>₹38 • 1 kg Pack</span>
                <button
                  type="button"
                  className="fm-staple-btn"
                  onClick={() => handleReorderStaple("Hybrid Tomatoes")}
                >
                  + Add to Basket
                </button>
              </div>

              <div className="fm-staple-item">
                <span style={{ fontSize: "2rem", display: "block" }}>🧅</span>
                <span style={{ fontSize: "0.8rem", fontWeight: 800, display: "block" }}>Red Onions</span>
                <span style={{ fontSize: "0.7rem", color: "#64748b" }}>₹56 • 2 kg Pack</span>
                <button
                  type="button"
                  className="fm-staple-btn"
                  onClick={() => handleReorderStaple("Red Onions")}
                >
                  + Add to Basket
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Address Book & Delivery Instructions */}
        <div>
          <div className="fm-prof-card">
            <div className="fm-prof-card-title">
              <span>Delivery Addresses</span>
              <button
                type="button"
                onClick={() => showToast("info", "Address editor opened")}
                style={{ background: "none", border: "none", color: "#16a34a", fontWeight: 800, fontSize: "0.75rem", cursor: "pointer" }}
              >
                + Add Address
              </button>
            </div>

            <div className="fm-address-item active">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#15803d" }}>
                  <FaMapMarkerAlt style={{ marginRight: 4 }} /> 🏠 Home (Default)
                </span>
                <span style={{ fontSize: "0.65rem", background: "#dcfce7", color: "#166534", padding: "1px 6px", borderRadius: 9999, fontWeight: 700 }}>
                  15-Min Fast Zone
                </span>
              </div>
              <p style={{ fontSize: "0.75rem", color: "#475569", margin: "4px 0 0 0" }}>
                Flat 302, Green Glen Layout, Indiranagar, Bengaluru - 560038
              </p>
              <span style={{ fontSize: "0.7rem", color: "#16a34a", display: "block", marginTop: 4 }}>
                Instruction: Leave with security guard, don't ring doorbell
              </span>
            </div>

            <div className="fm-address-item">
              <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "#334155" }}>
                <FaMapMarkerAlt style={{ marginRight: 4 }} /> 🏢 Office
              </span>
              <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "4px 0 0 0" }}>
                Embassy Tech Village, Block 4B, Outer Ring Road, Bengaluru
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FreshMartProfile;
