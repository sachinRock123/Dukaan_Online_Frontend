import React from "react";
import { Link } from "react-router-dom";
import { useTenant } from "../../../Context/TenantContext";
import "./FreshMartNavFooter.css";

export const FreshMartFooter: React.FC = () => {
  const { tenant, activeSlug } = useTenant();
  const currentSlug = activeSlug || tenant?.slug || "freshmart";
  const brandName = tenant?.storeName || "FreshMart";
  const brandLogo = tenant?.settings?.logoUrl;
  const storePrefix = `/store/${currentSlug}`;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="fm-footer-root" role="contentinfo">
      {/* 1. Grocery Trust & Guarantee Strip */}
      <div className="fm-footer-trust-strip">
        <div className="fm-footer-trust-inner">
          <div className="fm-trust-card">
            <span className="fm-trust-icon">⚡</span>
            <div className="fm-trust-text">
              <h5>15-Minute Instant Delivery</h5>
              <p>Direct from our hyperlocal dark stores to your doorstep</p>
            </div>
          </div>
          <div className="fm-trust-card">
            <span className="fm-trust-icon">🌿</span>
            <div className="fm-trust-text">
              <h5>100% Ozone Washed &amp; Clean</h5>
              <p>Zero chemical residues, safe for whole family</p>
            </div>
          </div>
          <div className="fm-trust-card">
            <span className="fm-trust-icon">🔄</span>
            <div className="fm-trust-text">
              <h5>Doorstep Return &amp; Refund</h5>
              <p>Not satisfied with quality? Instant refund, no questions asked</p>
            </div>
          </div>
          <div className="fm-trust-card">
            <span className="fm-trust-icon">🏷️</span>
            <div className="fm-trust-text">
              <h5>Direct Mandi Prices</h5>
              <p>Eliminating middlemen so farmers get more &amp; you pay less</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Columns */}
      <div className="fm-footer-main">
        {/* Brand & FSSAI Info */}
        <div className="fm-footer-col">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={brandName}
                style={{ height: 32, width: "auto", objectFit: "contain" }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <span style={{ fontSize: "1.5rem" }}>🌱</span>
            )}
            <span style={{ fontSize: "1.25rem", fontWeight: 900, color: "#ffffff" }}>
              {brandName}
            </span>
          </div>
          <p className="fm-footer-brand-p">
            Your neighborhood instant supermarket. We curate the freshest seasonal fruits, vegetables, farm milk, bakery, and daily staples delivered in 15 minutes.
          </p>
          <div className="fm-fssai-badge">
            <span>🛡️</span>
            <span>FSSAI Lic. No: <strong>11224999000128</strong></span>
          </div>
        </div>

        {/* Grocery Departments */}
        <div className="fm-footer-col">
          <h4>Fresh Departments</h4>
          <ul>
            <li><Link to={`${storePrefix}?search=veggies`}>Fresh Vegetables &amp; Greens</Link></li>
            <li><Link to={`${storePrefix}?search=fruits`}>Farm Fresh Fruits</Link></li>
            <li><Link to={`${storePrefix}?search=dairy`}>A2 Milk, Curd &amp; Paneer</Link></li>
            <li><Link to={`${storePrefix}?search=atta`}>Organic Atta, Rice &amp; Dals</Link></li>
            <li><Link to={`${storePrefix}?search=oils`}>Cold Pressed Cooking Oils</Link></li>
            <li><Link to={`${storePrefix}?search=snacks`}>Munchies &amp; Tea Time Snacks</Link></li>
          </ul>
        </div>

        {/* Customer Care */}
        <div className="fm-footer-col">
          <h4>Customer Care</h4>
          <ul>
            <li><Link to={`${storePrefix}/about`}>Help &amp; FAQ Center</Link></li>
            <li><Link to={`${storePrefix}/profile`}>Track Live Order</Link></li>
            <li><Link to={`${storePrefix}/about`}>Doorstep Return Policy</Link></li>
            <li><Link to={`${storePrefix}/about`}>Pincode Serviceability Map</Link></li>
            <li><Link to={`${storePrefix}/about`}>Farmer Sourcing Clusters</Link></li>
            <li><Link to="/contact">Contact DukaanOnline Platform</Link></li>
          </ul>
        </div>

        {/* App & Accepted Payments */}
        <div className="fm-footer-col">
          <h4>Experience on Mobile</h4>
          <p style={{ fontSize: "0.75rem", color: "#94a3b8", marginBottom: "0.75rem" }}>
            Download the FreshMart quick-commerce app for lightning fast orders and daily discounts.
          </p>
          <div className="fm-app-badges">
            <button className="fm-app-badge-btn" type="button">
              <span>📱</span> Google Play
            </button>
            <button className="fm-app-badge-btn" type="button">
              <span>🍎</span> App Store
            </button>
          </div>
          <h4 style={{ marginTop: "1rem" }}>100% Safe Payments</h4>
          <div className="fm-payments-row">
            <span className="fm-pay-pill">UPI</span>
            <span className="fm-pay-pill">GPay</span>
            <span className="fm-pay-pill">PhonePe</span>
            <span className="fm-pay-pill">RuPay</span>
            <span className="fm-pay-pill">Visa</span>
            <span className="fm-pay-pill">Mastercard</span>
            <span className="fm-pay-pill">COD</span>
          </div>
        </div>
      </div>

      {/* 3. Bottom Bar */}
      <div className="fm-footer-bottom">
        <p>
          &copy; {currentYear} {brandName} hyperlocal grocery network. Powered by DukaanOnline Multi-Tenant Platform. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default FreshMartFooter;
