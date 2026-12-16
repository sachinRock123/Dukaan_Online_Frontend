import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import "./FoodlyAuth.css";

export const FoodlyResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !newPassword) {
      showToast("error", "Please provide all recovery details.");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("error", "Passwords do not match.");
      return;
    }

    showToast("success", "Password updated! You can now sign in.");
    navigate(`${storePrefix}/signin`);
  };

  return (
    <div className="fd-auth-container">
      <div className="fd-auth-card" style={{ maxWidth: 640, gridTemplateColumns: "1fr" }}>
        <div className="fd-auth-form-panel">
          <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
            <span style={{ fontSize: "2.5rem" }}>🔒</span>
            <h2 className="fd-auth-title" style={{ fontSize: "1.75rem", margin: "0.5rem 0" }}>
              Set New Foodie Password
            </h2>
            <p className="fd-auth-desc">
              Enter your recovery code and choose a new password.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="fd-form-group">
              <label className="fd-form-label">Recovery Code</label>
              <input
                type="text"
                className="fd-form-input"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>

            <div className="fd-form-group">
              <label className="fd-form-label">New Password</label>
              <input
                type="password"
                className="fd-form-input"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="fd-form-group">
              <label className="fd-form-label">Confirm Password</label>
              <input
                type="password"
                className="fd-form-input"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="fd-auth-submit-btn">
              Update Password &amp; Sign In
            </button>

            <div className="fd-auth-helper">
              Remember password? <Link to={`${storePrefix}/signin`}>Sign In &rarr;</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FoodlyResetPassword;
