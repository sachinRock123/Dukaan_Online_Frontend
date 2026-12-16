import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import "./FreshMartAuth.css";

export const FreshMartForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "freshmart";
  const storePrefix = `/store/${currentSlug}`;

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast("error", "Please provide your registered grocery account email.");
      return;
    }
    setSubmitted(true);
    showToast("success", "Password reset instructions dispatched!");
  };

  return (
    <div className="fm-auth-container">
      <div className="fm-auth-card" style={{ maxWidth: 640, gridTemplateColumns: "1fr" }}>
        <div className="fm-auth-form-panel">
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <span style={{ fontSize: "2.5rem" }}>🔑</span>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 900, color: "#0f172a", margin: "0.5rem 0" }}>
              Recover FreshMart Password
            </h2>
            <p style={{ fontSize: "0.825rem", color: "#64748b" }}>
              Enter your registered mobile or email to reset your grocery credentials.
            </p>
          </div>

          {submitted ? (
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "1.25rem", borderRadius: "16px", textAlign: "center" }}>
              <span style={{ color: "#16a34a", fontWeight: 800, fontSize: "0.9rem", display: "block", marginBottom: "0.5rem" }}>
                ✓ Verification Link Dispatched!
              </span>
              <p style={{ fontSize: "0.8rem", color: "#166534", marginBottom: "1rem" }}>
                We've sent a 6-digit recovery code and reset link to <strong>{email}</strong>.
              </p>
              <button
                type="button"
                className="fm-auth-submit-btn"
                onClick={() => navigate(`${storePrefix}/reset-password`)}
              >
                Proceed to Enter OTP / New Password
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="fm-form-group">
                <label className="fm-form-label">Registered Email or Mobile</label>
                <input
                  type="text"
                  className="fm-form-input"
                  placeholder="ramesh@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="fm-auth-submit-btn">
                Send Reset Code
              </button>

              <div className="fm-auth-helper-text">
                Remember your password? <Link to={`${storePrefix}/signin`}>Sign In &rarr;</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default FreshMartForgotPassword;
