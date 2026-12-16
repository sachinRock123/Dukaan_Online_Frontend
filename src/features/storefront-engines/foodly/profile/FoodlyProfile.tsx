import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { clearStoredAuth } from "../../../../Utils/Helper/authHelpers";
import {
  FaUtensils,
  FaFire,
  FaMotorcycle,
  FaPhoneAlt,
  FaSignOutAlt,
  FaCheck,
  FaLeaf,
  FaPepperHot,
} from "react-icons/fa";
import "./FoodlyProfile.css";

export const FoodlyProfile: React.FC = () => {
  const navigate = useNavigate();
  const { logout, email, userId } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;

  const [spiceLevel, setSpiceLevel] = useState<"mild" | "medium" | "spicy">("medium");
  const [noPlasticCutlery, setNoPlasticCutlery] = useState(true);
  const [pureVegOnly, setPureVegOnly] = useState(false);

  const handleSignOut = () => {
    clearStoredAuth(currentSlug);
    logout();
    showToast("info", "Signed out of Foodly Gourmet Kitchen.");
    navigate(storePrefix);
  };

  const handleReorder = (dishName: string) => {
    showToast("success", `Hot craving added! ${dishName} sent to your kitchen tray.`);
  };

  return (
    <div className="fd-prof-container">
      {/* 1. Gourmet Hero */}
      <div className="fd-prof-hero">
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <div className="fd-prof-avatar">👨‍🍳</div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <h2 className="fd-prof-title">
                {email ? email.split("@")[0] : "Gourmet Connoisseur"}
              </h2>
              <span className="fd-pill-badge">
                <FaFire /> Gold Foodie • Tier 3
              </span>
            </div>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", color: "#a1a1aa" }}>
              {email || "kabir.mehta@example.com"} • Foodie ID: #{userId || "9914"}
            </p>
            <p style={{ margin: "6px 0 0 0", fontSize: "0.8rem", color: "#fb923c" }}>
              Flame Points: <strong>1,420 Coins</strong> (Save ₹142 on your next meal)
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="button"
            onClick={handleSignOut}
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              color: "#f87171",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              padding: "0.65rem 1.25rem",
              borderRadius: "12px",
              fontSize: "0.8rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <FaSignOutAlt /> Sign Out (Foodly)
          </button>
        </div>
      </div>

      {/* 2. Main Profile Grid */}
      <div className="fd-prof-grid">
        {/* Left Column: Live Kitchen Order & Past Cravings */}
        <div>
          {/* Live Kitchen Order */}
          <div className="fd-prof-card fd-live-kitchen-card">
            <div className="fd-prof-card-title">
              <span style={{ display: "flex", alignItems: "center", gap: 8, color: "#f97316" }}>
                <FaFire /> Live Kitchen Tracker • Order #FD-99410
              </span>
              <span style={{ background: "#f97316", color: "#ffffff", padding: "3px 10px", borderRadius: 9999, fontSize: "0.7rem", fontWeight: 800 }}>
                In The Clay Tandoor 🔥
              </span>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <h4 style={{ margin: "0 0 4px 0", fontSize: "1.05rem", fontWeight: 800, color: "#ffffff" }}>
                Dum Gosht Biryani (Handi 750g) + Butter Garlic Naan (2 pcs)
              </h4>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "#a1a1aa" }}>
                Preparing at Foodly Central Cloud Kitchen • Clay Pot Dum Seal in progress
              </p>
            </div>

            {/* Stepper */}
            <div className="fd-tracker-stepper">
              <div className="fd-tracker-step done">
                <div className="fd-step-icon"><FaCheck /></div>
                <span>Order Placed</span>
              </div>
              <div className="fd-tracker-step active">
                <div className="fd-step-icon"><FaFire /></div>
                <span>Tandoor & Oven</span>
              </div>
              <div className="fd-tracker-step">
                <div className="fd-step-icon"><FaMotorcycle /></div>
                <span>Rider on Way</span>
              </div>
              <div className="fd-tracker-step">
                <div className="fd-step-icon"><FaUtensils /></div>
                <span>Served Hot</span>
              </div>
            </div>

            {/* Live Rider Info Bar */}
            <div style={{ background: "#27272a", borderRadius: "14px", padding: "0.85rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <span style={{ fontSize: "1.75rem" }}>🛵</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.85rem", color: "#ffffff" }}>
                    Arriving in ~14 mins (ETA 1:25 PM)
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a" }}>
                    Assigned Pilot: Vikram R. (4.9⭐ • Insulated Thermal Box)
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => showToast("info", "Connecting to Rider Vikram R. (+91 98765-43210)...")}
                style={{
                  background: "#10b981",
                  color: "#ffffff",
                  border: "none",
                  padding: "0.45rem 0.85rem",
                  borderRadius: "8px",
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <FaPhoneAlt /> Call Rider
              </button>
            </div>
          </div>

          {/* Past Cravings & 1-Click Reorder */}
          <div className="fd-prof-card">
            <div className="fd-prof-card-title">
              <span>Your Frequent Cravings & Quick Re-order</span>
              <span style={{ fontSize: "0.75rem", color: "#71717a", textTransform: "none" }}>Ordered 6+ times</span>
            </div>

            <div className="fd-dish-item">
              <div>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#ffffff", display: "flex", alignItems: "center", gap: 8 }}>
                  Truffle Mushroom Risotto Bowl
                  <span style={{ fontSize: "0.7rem", background: "rgba(34, 197, 94, 0.2)", color: "#4ade80", padding: "2px 6px", borderRadius: 4 }}>
                    <FaLeaf /> Veg
                  </span>
                </div>
                <div style={{ fontSize: "0.775rem", color: "#a1a1aa", marginTop: 2 }}>
                  Portion: 450g • Mild Herbs • Served with Garlic Breadcrumbs • ₹389
                </div>
              </div>
              <button
                type="button"
                className="fd-btn-reorder"
                onClick={() => handleReorder("Truffle Mushroom Risotto Bowl")}
              >
                <FaUtensils /> Crave Again
              </button>
            </div>

            <div className="fd-dish-item">
              <div>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#ffffff", display: "flex", alignItems: "center", gap: 8 }}>
                  Paneer Tikka Charcoal Kathi Roll (2 Pcs)
                  <span style={{ fontSize: "0.7rem", background: "rgba(34, 197, 94, 0.2)", color: "#4ade80", padding: "2px 6px", borderRadius: 4 }}>
                    <FaLeaf /> Veg
                  </span>
                </div>
                <div style={{ fontSize: "0.775rem", color: "#a1a1aa", marginTop: 2 }}>
                  Tandoori marinade, mint chutney, pickled onion rings • ₹279
                </div>
              </div>
              <button
                type="button"
                className="fd-btn-reorder"
                onClick={() => handleReorder("Paneer Tikka Charcoal Kathi Roll")}
              >
                <FaUtensils /> Crave Again
              </button>
            </div>

            <div className="fd-dish-item">
              <div>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#ffffff", display: "flex", alignItems: "center", gap: 8 }}>
                  Charcoal Smoked Butter Chicken Combo
                  <span style={{ fontSize: "0.7rem", background: "rgba(239, 68, 68, 0.2)", color: "#f87171", padding: "2px 6px", borderRadius: 4 }}>
                    Non-Veg
                  </span>
                </div>
                <div style={{ fontSize: "0.775rem", color: "#a1a1aa", marginTop: 2 }}>
                  Includes 2 Butter Naans, Jeera Rice & Sirka Onions • ₹449
                </div>
              </div>
              <button
                type="button"
                className="fd-btn-reorder"
                onClick={() => handleReorder("Charcoal Smoked Butter Chicken Combo")}
              >
                <FaUtensils /> Crave Again
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Culinary Preferences & Delivery Hotspots */}
        <div>
          {/* Dietary & Kitchen Preferences */}
          <div className="fd-prof-card">
            <div className="fd-prof-card-title">
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <FaPepperHot style={{ color: "#f97316" }} /> Kitchen Preferences
              </span>
            </div>

            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ display: "block", fontSize: "0.775rem", color: "#a1a1aa", marginBottom: "0.5rem", fontWeight: 700 }}>
                DEFAULT SPICE LEVEL
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
                {(["mild", "medium", "spicy"] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      setSpiceLevel(level);
                      showToast("info", `Default spice level updated to ${level.toUpperCase()}`);
                    }}
                    style={{
                      background: spiceLevel === level ? "#f97316" : "#27272a",
                      color: spiceLevel === level ? "#ffffff" : "#a1a1aa",
                      border: "1px solid",
                      borderColor: spiceLevel === level ? "#f97316" : "#3f3f46",
                      padding: "0.55rem 0.25rem",
                      borderRadius: "10px",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      textTransform: "capitalize",
                      cursor: "pointer",
                    }}
                  >
                    {level === "mild" ? "🌱 Mild" : level === "medium" ? "🌶️ Medium" : "🔥 Fiery"}
                  </button>
                ))}
              </div>
            </div>

            <div className="fd-preference-toggle">
              <div>
                <div style={{ fontWeight: 700, color: "#ffffff" }}>Eco Packaging (No Plastic Cutlery)</div>
                <div style={{ fontSize: "0.725rem", color: "#71717a" }}>Save trees & ocean waste 🌱</div>
              </div>
              <input
                type="checkbox"
                checked={noPlasticCutlery}
                onChange={(e) => {
                  setNoPlasticCutlery(e.target.checked);
                  showToast("info", e.target.checked ? "Cutlery disabled for future orders" : "Cutlery will be included");
                }}
                style={{ width: "18px", height: "18px", accentColor: "#f97316", cursor: "pointer" }}
              />
            </div>

            <div className="fd-preference-toggle">
              <div>
                <div style={{ fontWeight: 700, color: "#ffffff" }}>Strict Pure Veg Filter</div>
                <div style={{ fontSize: "0.725rem", color: "#71717a" }}>Hide egg & meat from menus</div>
              </div>
              <input
                type="checkbox"
                checked={pureVegOnly}
                onChange={(e) => {
                  setPureVegOnly(e.target.checked);
                  showToast("info", e.target.checked ? "Pure Veg filter activated" : "All menu items visible");
                }}
                style={{ width: "18px", height: "18px", accentColor: "#22c55e", cursor: "pointer" }}
              />
            </div>
          </div>

          {/* Saved Dining Hotspots */}
          <div className="fd-prof-card">
            <div className="fd-prof-card-title">
              <span>Saved Dining Hotspots</span>
            </div>

            <div style={{ padding: "0.85rem", background: "#27272a", borderRadius: "12px", marginBottom: "0.75rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 800, fontSize: "0.85rem", color: "#ffffff" }}>🏠 Home (Primary)</span>
                <span style={{ fontSize: "0.65rem", background: "#f97316", color: "#fff", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>DEFAULT</span>
              </div>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.75rem", color: "#a1a1aa" }}>
                Flat 402, Sunshine Heights, 100ft Road, Indiranagar
              </p>
              <p style={{ margin: "2px 0 0 0", fontSize: "0.7rem", color: "#f97316" }}>
                Gate Code: #4490 • "Ring doorbell once"
              </p>
            </div>

            <div style={{ padding: "0.85rem", background: "#27272a", borderRadius: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontWeight: 800, fontSize: "0.85rem", color: "#ffffff" }}>🏢 Office (Tech Park)</span>
              </div>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.75rem", color: "#a1a1aa" }}>
                Tower B, 5th Floor, Cyber City Tech Hub
              </p>
              <p style={{ margin: "2px 0 0 0", fontSize: "0.7rem", color: "#71717a" }}>
                Leave with Security Desk B
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
