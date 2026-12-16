import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import "./FashorAuth.css";

export const FashorForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showToast("error", "Please provide your member email.");
      return;
    }
    setSubmitted(true);
    showToast("success", "VIP recovery link dispatched to your inbox.");
  };

  return (
    <div className="fsh-auth-container">
      <div className="fsh-auth-card" style={{ maxWidth: 660, gridTemplateColumns: "1fr" }}>
        <div className="fsh-auth-form-panel">
          <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
            <span style={{ fontSize: "2.5rem" }}>👑</span>
            <h2 className="fsh-auth-title" style={{ fontSize: "1.75rem", color: "#0f172a", margin: "0.5rem 0" }}>
              VIP Access Recovery
            </h2>
            <p className="fsh-auth-desc" style={{ color: "#64748b" }}>
              Enter your registered member email address to receive couture password recovery assistance.
            </p>
          </div>

          {submitted ? (
            <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", padding: "1.5rem", borderRadius: "16px", textAlign: "center" }}>
              <span style={{ color: "#9f1239", fontWeight: 800, fontSize: "0.95rem", display: "block", marginBottom: "0.5rem" }}>
                ✓ Recovery Token Dispatched
              </span>
              <p style={{ fontSize: "0.825rem", color: "#881337", marginBottom: "1.25rem" }}>
                We've sent styling concierge recovery credentials to <strong>{email}</strong>.
              </p>
              <button
                type="button"
                className="fsh-auth-submit-btn"
                onClick={() => navigate(`${storePrefix}/reset-password`)}
              >
                Proceed to Enter Token
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="fsh-form-group">
                <label className="fsh-form-label">Member Email</label>
                <input
                  type="email"
                  className="fsh-form-input"
                  placeholder="vip@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="fsh-auth-submit-btn">
                Send Recovery Instructions
              </button>

              <div className="fsh-auth-helper">
                Remember your password? <Link to={`${storePrefix}/signin`}>VIP Sign In &rarr;</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default FashorForgotPassword;
