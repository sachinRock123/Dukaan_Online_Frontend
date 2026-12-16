import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { setStoredAuth } from "../../../../Utils/Helper/authHelpers";
import "./FreshMartAuth.css";

export const FreshMartSignUp: React.FC = () => {
  const navigate = useNavigate();
  const { setToken } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "freshmart";
  const storePrefix = `/store/${currentSlug}`;

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    address: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.firstName) {
      showToast("error", "Please fill in all required fields.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName || "Customer",
        email: formData.email,
        phoneNumber: formData.phoneNumber || "9876543210",
        address: formData.address || "Indiranagar, Bengaluru, 560038",
        password: formData.password,
      };

      const res = await axios.post(`/api/store/${currentSlug}/auth/register`, payload);
      if (res.data?.success && res.data?.content) {
        showToast("success", "Welcome to FreshMart!");
        const tokenString = typeof res.data.content === "string" ? res.data.content : res.data.content?.token;
        if (tokenString) {
          setStoredAuth(tokenString, currentSlug);
          setToken(tokenString);
        }
        navigate(storePrefix);
      } else {
        showToast("error", res.data?.message || "Registration failed.");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message || "Could not register. Please try again.";
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fm-auth-container">
      <div className="fm-auth-card">
        {/* Left Grocery Visual Banner */}
        <div className="fm-auth-side-panel">
          <div>
            <span className="fm-auth-badge">🎁 First Order Perk</span>
            <h2 className="fm-auth-side-title">Get ₹100 Off Your First Fresh Harvest</h2>
            <p className="fm-auth-side-desc">
              Join thousands of families who enjoy pesticide-free farm produce, A2 organic milk, and cold-pressed flours delivered in 15 minutes.
            </p>
          </div>
          <div className="fm-auth-security-pill">
            <strong>✓ Free 15-Min Delivery</strong>
            <span>Direct from hyperlocal dark stores to your doorstep.</span>
          </div>
        </div>

        {/* Right Sign Up Form */}
        <div className="fm-auth-form-panel">
          <div className="fm-auth-tabs">
            <Link to={`${storePrefix}/signin`} className="fm-auth-tab-link">
              Sign In
            </Link>
            <span className="fm-auth-tab-link active">Create Account</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div className="fm-form-group">
                <label className="fm-form-label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="fm-form-input"
                  placeholder="Ramesh"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="fm-form-group">
                <label className="fm-form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  className="fm-form-input"
                  placeholder="Sharma"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="fm-form-group">
              <label className="fm-form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className="fm-form-input"
                placeholder="ramesh@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="fm-form-group">
              <label className="fm-form-label">Mobile Number (For 15-Min Rider Alerts)</label>
              <input
                type="tel"
                name="phoneNumber"
                className="fm-form-input"
                placeholder="+91 98765-43210"
                value={formData.phoneNumber}
                onChange={handleChange}
              />
            </div>

            <div className="fm-form-group">
              <label className="fm-form-label">Delivery Address &amp; Pincode</label>
              <input
                type="text"
                name="address"
                className="fm-form-input"
                placeholder="Flat/House, Street, Indiranagar, 560038"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="fm-form-group">
              <label className="fm-form-label">Password *</label>
              <input
                type="password"
                name="password"
                className="fm-form-input"
                placeholder="Create a secure password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="fm-auth-submit-btn" disabled={loading}>
              {loading ? "Creating Account..." : "Create Grocery Account & Claim ₹100"}
            </button>

            <div className="fm-auth-helper-text">
              Already have an account? <Link to={`${storePrefix}/signin`}>Sign In &rarr;</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FreshMartSignUp;
