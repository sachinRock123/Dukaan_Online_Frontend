import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTenant } from "../../../Context/TenantContext";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import "./FashorNavFooter.css";

export const FashorFooter: React.FC = () => {
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();
  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const isStyleThread =
    currentSlug === "style-thread" ||
    tenant?.slug === "style-thread" ||
    tenant?.storeName?.toLowerCase().includes("stylethread");
  const brandName = tenant?.storeName || (isStyleThread ? "StyleThread" : "Fashor");
  const brandSubtitle = tenant?.settings?.heroSubtitle || (isStyleThread ? "Threads That Define Your Style" : "Luxe Atelier");
  const brandLogo = tenant?.settings?.logoUrl || (isStyleThread ? "/assets/brands/stylethread/stylethread-icon-white.png" : null);
  const storePrefix = `/store/${currentSlug}`;
  const currentYear = new Date().getFullYear();

  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes("@")) {
      showToast("success", `Welcome to ${brandName} VIP! Use code FIRSTBUY for 10% off.`);
      setEmail("");
    } else {
      showToast("error", "Please provide a valid email address.");
    }
  };

  return (
    <footer className="fsh-footer-root" role="contentinfo">
      {/* 1. VIP Circle Newsletter Banner */}
      <div className="fsh-footer-newsletter">
        <div className="fsh-newsletter-inner">
          <h3 className="fsh-newsletter-title">
            Join The {brandName} VIP Club
          </h3>
          <p className="fsh-newsletter-sub">
            Subscribe for exclusive access to seasonal fashion previews, private sales, and enjoy <strong>10% OFF</strong> your first order.
          </p>
          <form className="fsh-newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              className="fsh-newsletter-input"
              placeholder="Enter your email address..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="fsh-newsletter-btn">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* 2. Main Columns */}
      <div className="fsh-footer-main">
        {/* Heritage Column */}
        <div className="fsh-footer-col">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "1rem" }}>
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={brandName}
                style={{ height: 42, width: "auto", objectFit: "contain" }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            ) : (
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  backgroundColor: "rgba(255,255,255,0.15)",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  letterSpacing: "1px",
                  border: "1px solid rgba(255,255,255,0.25)",
                }}
              >
                {brandName.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Cinzel, serif", fontSize: "1.35rem", fontWeight: 800, color: "#ffffff", letterSpacing: "0.1em" }}>
                {brandName.toUpperCase()}
              </span>
              <span style={{ fontSize: "0.62rem", color: "#fbbf24", letterSpacing: "0.15em", textTransform: "uppercase" }}>
                {brandSubtitle}
              </span>
            </div>
          </div>
          <p className="fsh-footer-heritage-p">
            {tenant?.settings?.heroSubtitle ||
              (isStyleThread
                ? "Crafted for the modern connoisseur of refined contemporary menswear. We celebrate pure Normandy linen, Kojima Japanese selvedge denim, Italian wool tailoring, and luxury everyday essentials."
                : "Crafted for the modern connoisseur of Indian ethnic and contemporary silhouettes. We celebrate handloom weaves, intricate zari embroidery, and pure natural fabrics.")}
          </p>
          <div className="fsh-guarantee-badge">
            <span>⚜️</span>
            <span>{isStyleThread ? "100% Normandy Linen & Japanese Selvedge" : "100% Certified Authentic Fabrics"}</span>
          </div>
        </div>

        {/* Collections */}
        <div className="fsh-footer-col">
          <h4>Curated Edits</h4>
          {isStyleThread ? (
            <ul>
              <li><Link to={`${storePrefix}?search=linen`}>Pure Normandy Linen Shirts</Link></li>
              <li><Link to={`${storePrefix}?search=denim`}>Japanese Raw Selvedge Denim</Link></li>
              <li><Link to={`${storePrefix}?search=tee`}>Heavyweight Combed Tees</Link></li>
              <li><Link to={`${storePrefix}?search=blazer`}>Italian Wool Blend Blazers</Link></li>
              <li><Link to={`${storePrefix}?search=athletic`}>AeroTech Performance Wear</Link></li>
              <li><Link to={`${storePrefix}?search=sneakers`}>Nappa Leather Sneakers</Link></li>
            </ul>
          ) : (
            <ul>
              <li><Link to={`${storePrefix}?search=kurta`}>Embroidered Anarkali Sets</Link></li>
              <li><Link to={`${storePrefix}?search=saree`}>Chanderi &amp; Banarasi Sarees</Link></li>
              <li><Link to={`${storePrefix}?search=dress`}>Contemporary Fusion Gowns</Link></li>
              <li><Link to={`${storePrefix}?search=festive`}>Festive &amp; Bridal Trousseau</Link></li>
              <li><Link to={`${storePrefix}?search=coord`}>Silk Co-ord Sets</Link></li>
              <li><Link to={`${storePrefix}?search=accessories`}>Artisanal Clutches &amp; Potlis</Link></li>
            </ul>
          )}
        </div>

        {/* Flagship Boutiques */}
        <div className="fsh-footer-col">
          <h4>Boutique Stores</h4>
          <ul>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>Bengaluru:</span> 100ft Road, Indiranagar</li>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>Mumbai:</span> Linking Road, Bandra West</li>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>New Delhi:</span> Khan Market, Central</li>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>Hyderabad:</span> Road No. 36, Jubilee Hills</li>
            <li><Link to={`${storePrefix}/about`}>Book Private Styling Session &rarr;</Link></li>
          </ul>
        </div>

        {/* Concierge & Support */}
        <div className="fsh-footer-col">
          <h4>Luxe Concierge</h4>
          <ul>
            <li><Link to={`${storePrefix}/about`}>Size &amp; Fit Measurement Guide</Link></li>
            <li><Link to={`${storePrefix}/profile`}>Track My Couture Order</Link></li>
            <li><Link to={`${storePrefix}/about`}>7-Day Easy Home Pickup Returns</Link></li>
            <li><Link to={`${storePrefix}/about`}>Custom Tailoring &amp; Alterations</Link></li>
            <li><Link to="/contact">Contact DukaanOnline Platform</Link></li>
          </ul>
        </div>
      </div>

      {/* 3. Bottom Bar */}
      <div className="fsh-footer-bottom">
        <p>
          &copy; {currentYear} {brandName}. Handcrafted in India. Powered by DukaanOnline Multi-Tenant Platform.
        </p>
      </div>
    </footer>
  );
};

export default FashorFooter;
