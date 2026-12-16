import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { setStoredAuth } from "../../../../Utils/Helper/authHelpers";
import "./FoodlyAuth.css";

export const FoodlySignUp: React.FC = () => {
  const navigate = useNavigate();
  const { setToken } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const storePrefix = `/store/${currentSlug}`;

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    deliveryApartment: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.firstName) {
      showToast("error", "Please provide all required fields.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName || "Foodie",
        email: formData.email,
        phoneNumber: formData.phoneNumber || "9876543210",
        address: formData.deliveryApartment || "Flat 402, Royal Residency, Indiranagar",
        password: formData.password,
      };

      const res = await axios.post(`/api/store/${currentSlug}/auth/register`, payload);
      if (res.data?.success && res.data?.content) {
        showToast("success", "Welcome to FOODLY!");
        const tokenString = typeof res.data.content === "string" ? res.data.content : res.data.content?.token;
        if (tokenString) {
          setStoredAuth(tokenString, currentSlug);
          setToken(tokenString);
        }
        navigate(storePrefix);
      } else {
        showToast("error", res.data?.message || "Sign up failed.");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message || "Could not register foodie account.";
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fd-auth-container">
      <div className="fd-auth-card">
        {/* Left Foodie Dark Panel */}
        <div className="fd-auth-side-panel">
          <div>
            <span className="fd-auth-badge">🍕 Secret Chef Perks</span>
            <h2 className="fd-auth-title">Free Delivery on Your 1st Gourmet Meal</h2>
            <p className="fd-auth-desc">
              Create an account for 1-click meal reorders, live GPS rider tracking, and tamper-proof thermal packaging delivery till 2:00 AM.
            </p>
          </div>
          <div className="fd-auth-security-box">
            <strong>✓ 100% Contactless Delivery</strong>
            <span>Direct to your apartment door or security desk.</span>
          </div>
        </div>

        {/* Right Form */}
        <div className="fd-auth-form-panel">
          <div className="fd-auth-tabs">
            <Link to={`${storePrefix}/signin`} className="fd-auth-tab">
              Foodie Sign In
            </Link>
            <span className="fd-auth-tab active">New Hungry Foodie</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div className="fd-form-group">
                <label className="fd-form-label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="fd-form-input"
                  placeholder="Vikram"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="fd-form-group">
                <label className="fd-form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  className="fd-form-input"
                  placeholder="Malhotra"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="fd-form-group">
              <label className="fd-form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className="fd-form-input"
                placeholder="vikram@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="fd-form-group">
              <label className="fd-form-label">Mobile Number (For Rider SMS/Call)</label>
              <input
                type="tel"
                name="phoneNumber"
                className="fd-form-input"
                placeholder="+91 98765-43210"
                value={formData.phoneNumber}
                onChange={handleChange}
              />
            </div>

            <div className="fd-form-group">
              <label className="fd-form-label">Apartment / Floor / Gate Instructions</label>
              <input
                type="text"
                name="deliveryApartment"
                className="fd-form-input"
                placeholder="Flat 402, Royal Residency, Gate Code #4812"
                value={formData.deliveryApartment}
                onChange={handleChange}
              />
            </div>

            <div className="fd-form-group">
              <label className="fd-form-label">Password *</label>
              <input
                type="password"
                name="password"
                className="fd-form-input"
                placeholder="Create password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="fd-auth-submit-btn" disabled={loading}>
              {loading ? "Joining..." : "Create Account & Unlock Free Delivery"}
            </button>

            <div className="fd-auth-helper">
              Already have a foodie profile? <Link to={`${storePrefix}/signin`}>Sign In &rarr;</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FoodlySignUp;
