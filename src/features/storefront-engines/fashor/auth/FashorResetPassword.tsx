import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import "./FashorAuth.css";

export const FashorResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !newPassword) {
      showToast("error", "Please fill in all recovery fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("error", "Passwords do not match.");
      return;
    }

    showToast("success", "VIP password updated! You may now sign in.");
    navigate(`${storePrefix}/signin`);
  };

  return (
    <div className="fsh-auth-container">
      <div className="fsh-auth-card" style={{ maxWidth: 660, gridTemplateColumns: "1fr" }}>
        <div className="fsh-auth-form-panel">
          <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
            <span style={{ fontSize: "2.5rem" }}>⚜️</span>
            <h2 className="fsh-auth-title" style={{ fontSize: "1.75rem", color: "#0f172a", margin: "0.5rem 0" }}>
              Update Atelier Credentials
            </h2>
            <p className="fsh-auth-desc" style={{ color: "#64748b" }}>
              Provide your recovery token and define a new secure password.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="fsh-form-group">
              <label className="fsh-form-label">Recovery Token</label>
              <input
                type="text"
                className="fsh-form-input"
                placeholder="Enter token from email"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>

            <div className="fsh-form-group">
              <label className="fsh-form-label">New Password</label>
              <input
                type="password"
                className="fsh-form-input"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="fsh-form-group">
              <label className="fsh-form-label">Confirm New Password</label>
              <input
                type="password"
                className="fsh-form-input"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="fsh-auth-submit-btn">
              Update Password &amp; Sign In
            </button>

            <div className="fsh-auth-helper">
              Remember password? <Link to={`${storePrefix}/signin`}>VIP Sign In &rarr;</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FashorResetPassword;
