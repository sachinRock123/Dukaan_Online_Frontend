import React from "react";
import { Link } from "react-router-dom";
import { useTenant } from "../../../Context/TenantContext";
import "./FoodlyNavFooter.css";

export const FoodlyFooter: React.FC = () => {
  const { tenant, activeSlug } = useTenant();
  const currentSlug = activeSlug || tenant?.slug || "foodly";
  const brandName = tenant?.storeName || "Foodly";
  const brandLogo = tenant?.settings?.logoUrl;
  const storePrefix = `/store/${currentSlug}`;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="fd-footer-root" role="contentinfo">
      {/* 1. Late Night Delivery & Hygiene Promise Strip */}
      <div className="fd-footer-promise-strip">
        <div className="fd-promise-inner">
          <div className="fd-promise-card">
            <span className="fd-promise-icon">🌙</span>
            <div className="fd-promise-text">
              <h5>Late-Night Craving Delivery</h5>
              <p>Hot, oven-fresh kitchen deliveries operational till 2:00 AM daily</p>
            </div>
          </div>
          <div className="fd-promise-card">
            <span className="fd-promise-icon">🛵</span>
            <div className="fd-promise-text">
              <h5>Insulated Thermal Bags</h5>
              <p>Meals arrive piping hot with tamper-evident safety seals</p>
            </div>
          </div>
          <div className="fd-promise-card">
            <span className="fd-promise-icon">🥗</span>
            <div className="fd-promise-text">
              <h5>100% Fresh Daily Prep</h5>
              <p>Artisanal sauces, hand-kneaded pasta dough, zero preservatives</p>
            </div>
          </div>
          <div className="fd-promise-card">
            <span className="fd-promise-icon">⭐</span>
            <div className="fd-promise-text">
              <h5>FSSAI 5-Star Hygiene Rated</h5>
              <p>Triple sanitization protocols across all 14 city cloud kitchens</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Columns */}
      <div className="fd-footer-main">
        {/* Brand Column */}
        <div className="fd-footer-col">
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
              <span style={{ fontSize: "1.5rem" }}>🍕</span>
            )}
            <span style={{ fontSize: "1.25rem", fontWeight: 900, color: "#ffffff" }}>
              {brandName}
            </span>
          </div>
          <p className="fd-footer-p">
            Gourmet cloud kitchen network serving handcrafted stone-baked pizzas, slow-simmered pastas, street delicacies, and artisan desserts straight to your doorstep.
          </p>
          <div className="fd-hygiene-badge">
            <span>🛡️</span>
            <span>FSSAI Hygiene Certified: <strong>5 / 5 Rating</strong></span>
          </div>
        </div>

        {/* Signature Menus */}
        <div className="fd-footer-col">
          <h4>Signature Dishes</h4>
          <ul>
            <li><Link to={`${storePrefix}?search=pasta`}>Rotini Delight &amp; Pesto</Link></li>
            <li><Link to={`${storePrefix}?search=pizza`}>Truffle Mushroom Pizza</Link></li>
            <li><Link to={`${storePrefix}?search=bowl`}>Quinoa &amp; Avocado Bowls</Link></li>
            <li><Link to={`${storePrefix}?search=burger`}>Double Smashed Brioche Burgers</Link></li>
            <li><Link to={`${storePrefix}?search=dessert`}>Warm Lava Cakes &amp; Gelato</Link></li>
            <li><Link to={`${storePrefix}?search=shakes`}>Thick Artisan Milkshakes</Link></li>
          </ul>
        </div>

        {/* Kitchen Hubs */}
        <div className="fd-footer-col">
          <h4>Kitchen Hubs</h4>
          <ul>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>Indiranagar:</span> 12th Main Hub (25m)</li>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>Koramangala:</span> 5th Block Central (28m)</li>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>HSR Layout:</span> Sector 4 Kitchen (30m)</li>
            <li><span style={{ color: "#ffffff", fontWeight: 600 }}>Whitefield:</span> ITPL Cloud Center (35m)</li>
            <li><Link to={`${storePrefix}/about`}>Kitchen Safety &amp; Live Cam &rarr;</Link></li>
          </ul>
        </div>

        {/* Kitchen Partnerships & Dietary */}
        <div className="fd-footer-col">
          <h4>Dietary &amp; Fleet</h4>
          <ul>
            <li><Link to={`${storePrefix}/about`}>Allergen &amp; Nutrition Disclosures</Link></li>
            <li><Link to={`${storePrefix}/profile`}>Live Rider GPS Tracking</Link></li>
            <li><Link to={`${storePrefix}/about`}>Partner as a Guest Chef</Link></li>
            <li><Link to={`${storePrefix}/about`}>Join our Delivery Rider Fleet</Link></li>
            <li><Link to="/contact">Contact DukaanOnline Platform</Link></li>
          </ul>
        </div>
      </div>

      {/* 3. Bottom Bar */}
      <div className="fd-footer-bottom">
        <p>
          &copy; {currentYear} {brandName} Gourmet Cloud Kitchens. Powered by DukaanOnline Multi-Tenant Platform.
        </p>
      </div>
    </footer>
  );
};

export default FoodlyFooter;
