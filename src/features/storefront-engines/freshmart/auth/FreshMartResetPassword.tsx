import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import "./FreshMartAuth.css";

export const FreshMartResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "freshmart";
  const storePrefix = `/store/${currentSlug}`;

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !newPassword) {
      showToast("error", "Please provide the recovery code and your new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("error", "Passwords do not match.");
      return;
    }

    showToast("success", "Password reset successfully! You can now sign in.");
    navigate(`${storePrefix}/signin`);
  };

  return (
    <div className="fm-auth-container">
      <div className="fm-auth-card" style={{ maxWidth: 640, gridTemplateColumns: "1fr" }}>
        <div className="fm-auth-form-panel">
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <span style={{ fontSize: "2.5rem" }}>🔒</span>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 900, color: "#0f172a", margin: "0.5rem 0" }}>
              Set New Grocery Password
            </h2>
            <p style={{ fontSize: "0.825rem", color: "#64748b" }}>
              Enter the recovery code sent to your mobile/email and choose a new password.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="fm-form-group">
              <label className="fm-form-label">Recovery Code / OTP</label>
              <input
                type="text"
                className="fm-form-input"
                placeholder="6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>

            <div className="fm-form-group">
              <label className="fm-form-label">New Password</label>
              <input
                type="password"
                className="fm-form-input"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="fm-form-group">
              <label className="fm-form-label">Confirm New Password</label>
              <input
                type="password"
                className="fm-form-input"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="fm-auth-submit-btn">
              Update Password &amp; Sign In
            </button>

            <div className="fm-auth-helper-text">
              Remember password? <Link to={`${storePrefix}/signin`}>Sign In &rarr;</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FreshMartResetPassword;
