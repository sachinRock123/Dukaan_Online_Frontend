import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import "./FoodlyAuth.css";

export const FoodlyForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast("error", "Please enter your foodie account email.");
      return;
    }
    setSubmitted(true);
    showToast("success", "Password recovery code sent!");
  };

  return (
    <div className="fd-auth-container">
      <div className="fd-auth-card" style={{ maxWidth: 640, gridTemplateColumns: "1fr" }}>
        <div className="fd-auth-form-panel">
          <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
            <span style={{ fontSize: "2.5rem" }}>🍕</span>
            <h2 className="fd-auth-title" style={{ fontSize: "1.75rem", margin: "0.5rem 0" }}>
              Recover Foodie Access
            </h2>
            <p className="fd-auth-desc">
              Enter your email address to reset your FOODLY kitchen credentials.
            </p>
          </div>

          {submitted ? (
            <div style={{ background: "rgba(249, 115, 22, 0.1)", border: "1px solid rgba(249, 115, 22, 0.3)", padding: "1.5rem", borderRadius: "16px", textAlign: "center" }}>
              <span style={{ color: "#f97316", fontWeight: 800, fontSize: "0.95rem", display: "block", marginBottom: "0.5rem" }}>
                ✓ Recovery Token Dispatched
              </span>
              <p style={{ fontSize: "0.825rem", color: "#fdba74", marginBottom: "1.25rem" }}>
                We've sent a 6-digit recovery code to <strong>{email}</strong>.
              </p>
              <button
                type="button"
                className="fd-auth-submit-btn"
                onClick={() => navigate(`${storePrefix}/reset-password`)}
              >
                Proceed to Enter Token
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="fd-form-group">
                <label className="fd-form-label">Registered Foodie Email</label>
                <input
                  type="email"
                  className="fd-form-input"
                  placeholder="foodie@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="fd-auth-submit-btn">
                Send Recovery Code
              </button>

              <div className="fd-auth-helper">
                Remember password? <Link to={`${storePrefix}/signin`}>Sign In &rarr;</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodlyForgotPassword;
