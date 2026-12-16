import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import apiClient from "../../../../Services/apiClient";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { setStoredAuth } from "../../../../Utils/Helper/authHelpers";
import "./FashorAuth.css";

const SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];

export const FashorSignUp: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setToken } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const brandName = tenant?.storeName || (currentSlug === "style-thread" ? "StyleThread" : "Fashor");
  const brandLogo = tenant?.settings?.logoUrl || (currentSlug === "style-thread" ? "/assets/brands/stylethread/stylethread-logo.png" : null);
  const storePrefix = `/store/${currentSlug}`;
  const searchParams = new URLSearchParams(location.search);
  const redirectTarget = searchParams.get("redirect") || storePrefix;

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
    preferredSize: "M",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password || !formData.firstName) {
      showToast("error", "Please provide all required details.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        firstName: formData.firstName,
        lastName: formData.lastName || "Connoisseur",
        email: formData.email,
        phoneNumber: formData.phoneNumber || "9876543210",
        address: "100ft Road, Indiranagar, Bengaluru",
        password: formData.password,
      };

      let res: any = null;
      try {
        res = await apiClient.post(`/api/store/${currentSlug}/auth/register`, payload);
      } catch (firstErr: any) {
        try {
          res = await apiClient.post(
            "/api/Auth/register",
            { Entity: payload },
            { headers: { "X-Tenant-Slug": currentSlug } }
          );
        } catch (secondErr: any) {
          res = await apiClient.post(
            "/api/User/Register",
            { Entity: payload },
            { headers: { "X-Tenant-Slug": currentSlug } }
          );
        }
      }

      if (res.data?.success && res.data?.content) {
        showToast("success", `Welcome to ${brandName} VIP Circle!`);
        const tokenString = typeof res.data.content === "string" ? res.data.content : res.data.content?.token;
        if (tokenString) {
          setStoredAuth(tokenString, currentSlug);
          setToken(tokenString);
        }
        navigate(redirectTarget);
      } else {
        showToast("error", res.data?.message || "Registration failed.");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message || "Could not register member.";
      showToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fsh-auth-container">
      <div className="fsh-auth-card">
        {/* Left Haute Couture Panel */}
        <div className="fsh-auth-side-panel">
          <div>
            {brandLogo && (
              <img
                src={brandLogo}
                alt={brandName}
                style={{ height: 42, width: "auto", objectFit: "contain", marginBottom: "1rem" }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            )}
            <span className="fsh-auth-atelier-tag">{brandName.toUpperCase()} MEMBERSHIP</span>
            <h2 className="fsh-auth-title">Experience Couture Like Never Before</h2>
            <p className="fsh-auth-desc">
              Join the {brandName} VIP Club for complimentary styling concierge sessions, custom tailoring adjustments, and <strong>10% OFF</strong> your first order.
            </p>
          </div>
          <div className="fsh-auth-vip-box">
            <strong>⚜️ 100% Certified Authentic</strong>
            <span>Handcrafted artisanal fabrics, master tailoring &amp; direct concierge support.</span>
          </div>
        </div>

        {/* Right Sign Up Form */}
        <div className="fsh-auth-form-panel">
          <div className="fsh-auth-tabs">
            <Link to={`${storePrefix}/signin${location.search}`} className="fsh-auth-tab">
              VIP Sign In
            </Link>
            <span className="fsh-auth-tab active">Join Luxe Circle</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div className="fsh-form-group">
                <label className="fsh-form-label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="fsh-form-input"
                  placeholder="Ananya"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="fsh-form-group">
                <label className="fsh-form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  className="fsh-form-input"
                  placeholder="Roy"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="fsh-form-group">
              <label className="fsh-form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className="fsh-form-input"
                placeholder="ananya@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "0.75rem" }}>
              <div className="fsh-form-group">
                <label className="fsh-form-label">Mobile Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  className="fsh-form-input"
                  placeholder="+91 98765-43210"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                />
              </div>
              <div className="fsh-form-group">
                <label className="fsh-form-label">Preferred Sizing</label>
                <select
                  name="preferredSize"
                  value={formData.preferredSize}
                  onChange={handleChange}
                  className="fsh-form-input"
                >
                  {SIZES.map((sz) => (
                    <option key={sz} value={sz}>
                      Size {sz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="fsh-form-group">
              <label className="fsh-form-label">Password *</label>
              <input
                type="password"
                name="password"
                className="fsh-form-input"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="fsh-auth-submit-btn" disabled={loading}>
              {loading ? "Registering..." : "Join VIP Circle & Unlock 10%"}
            </button>

            <div className="fsh-auth-helper">
              Already a VIP member? <Link to={`${storePrefix}/signin${location.search}`}>Sign In &rarr;</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FashorSignUp;
