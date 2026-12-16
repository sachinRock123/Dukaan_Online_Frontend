import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./LandingPage.css";
import {
  FaRocket,
  FaShieldAlt,
  FaStore,
  FaArrowRight,
  FaCreditCard,
  FaBoxes,
  FaUsersCog,
  FaSearch,
  FaFileInvoiceDollar,
  FaCalendarAlt,
  FaAppleAlt,
  FaTshirt,
  FaUtensils,
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";

export const LandingPage: React.FC = () => {
  const [activeCategoryTab, setActiveCategoryTab] = useState<"kirana" | "fashion" | "food">("kirana");
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const categories = [
    {
      id: "kirana" as const,
      name: "Kirana & Grocery",
      icon: <FaAppleAlt />,
      color: "#15803d",
      badge: "FreshMart Pattern",
      tagline: "Same-Day Delivery & Unit-Based Daily Essentials",
      description:
        "Designed specifically for local grocery, supermarket, and provision stores. Features unit pricing (per kg, gram, litre, packet), quick-add shopping without full-page reloads, daily harvest spotlights, and local delivery slot management.",
      features: [
        "Unit-based pricing (₹ / kg, litre, packet, piece)",
        "Instant quick-add stepper [- 1 +] on product cards",
        "Popular category bubbles (Fresh Veg, Dairy, Bakery, Beverages)",
        "Today's Fresh Picks & Weekly Best-Sellers shelves",
        "Local delivery time slot selection (Morning / Evening)",
      ],
      sampleStore: "FreshMart Daily Kirana",
      sampleUrl: "/store/fresh-mart",
    },
    {
      id: "fashion" as const,
      name: "Clothing & Fashion",
      icon: <FaTshirt />,
      color: "#d97706",
      badge: "FASHOR Pattern",
      tagline: "Lookbook Storefronts with Size & Color Matrices",
      description:
        "Engineered for boutique clothing designers, apparel shops, and Indian ethnic wear brands. Delivers high-res lifestyle imagery, promotional marquee tickers, on-card size selection chips (XS to 5XL), interactive size charts, and faceted fabric/style filters.",
      features: [
        "Direct on-card size selection chips (S, M, L, XL, 2XL, 3XL)",
        "Faceted sidebar filters (Style, Fabric, Fit, Neckline, Sleeve)",
        "High-contrast discount tags and strikethrough original MRP",
        "Dynamic customer wishlist & product lookbook gallery",
        "Multi-angle model photography with hover image flip",
      ],
      sampleStore: "Fashor Boutique & Trends",
      sampleUrl: "/store/fashor-boutique",
    },
    {
      id: "food" as const,
      name: "Food & Restaurant",
      icon: <FaUtensils />,
      color: "#ef4444",
      badge: "FOODLY Pattern",
      tagline: "Dish Customization & Sticky Live Order POS",
      description:
        "Tailored for independent restaurants, cloud kitchens, and cafes. Replaces third-party commission apps with direct ordering, visual Veg/Non-Veg indicators, portion sizes (380g, 480g), interactive ingredient add-ons, and a sticky live POS side-cart.",
      features: [
        "Dietary indicators (Green Veg dot, Red Non-Veg triangle, Vegan)",
        "Portion size selection chips (Half/Full, 380g/560g)",
        "'Build Your Meal' interactive add-on checkboxes with live pricing",
        "Sticky live POS side-cart drawer with instant 'Confirm Order'",
        "Kitchen preparation time & operating hours schedule enforcement",
      ],
      sampleStore: "Foodly Cloud Kitchen & Bistro",
      sampleUrl: "/store/foodly-kitchen",
    },
  ];

  const faqs = [
    {
      q: "Do I need any technical or coding knowledge to get my online store?",
      a: "None at all. DukaanOnline is designed specifically for offline shopkeepers and local business owners. Our Super Admin team helps review your application, recommends the right storefront template, and provisions your ready-to-use store. All you do is add products and start selling.",
    },
    {
      q: "How is DukaanOnline different from selling on Amazon or Swiggy?",
      a: "On marketplaces like Amazon or Swiggy, you compete directly with thousands of other sellers, surrender 15% to 35% in commissions, and you do not own your customer data. On DukaanOnline, you get your own independent, branded website (e.g. yourstore.in) where all customers, branding, and profit margins belong 100% to you.",
    },
    {
      q: "Can I use my own custom domain name (e.g. www.myshop.com)?",
      a: "Yes! Every store starts with a free platform subdomain (e.g. yourstore.dukaanonline.com). On our Growth and Enterprise plans, you can connect your own custom domain (e.g. www.yourshop.in) with free managed SSL security.",
    },
    {
      q: "How does payment collection work for my customers?",
      a: "Your store connects seamlessly with Razorpay to accept payments via UPI (Google Pay, PhonePe, Paytm), RuPay/Visa/MasterCard debit and credit cards, and NetBanking. You can also offer Cash on Delivery (COD) if you prefer.",
    },
    {
      q: "What happens during the demo consultation call with the Super Admin?",
      a: "After you submit your store application, you can schedule a 1-on-1 consultation call. Our Super Admin team will walk you through the platform, understand your product catalog, and demonstrate the exact storefront template (Kirana, Fashion, or Food) best suited for your business.",
    },
  ];

  const currentCategory = categories.find((c) => c.id === activeCategoryTab) || categories[0];

  return (
    <div className="landing-page-root">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="landing-container">
          <div className="hero-badge">
            <FaRocket /> Turnkey Multi-Tenant SaaS E-Commerce
          </div>
          <h1 className="hero-title">
            Take Your Offline Business Online With{" "}
            <span className="hero-highlight">Dukaan</span>
            <span className="hero-accent">Online</span>
          </h1>
          <p className="hero-subtitle">
            Get your own professional, isolated online website tailored specifically
            for your industry. Built for Kirana grocery stores, fashion boutiques,
            restaurants, and local retailers across India.
          </p>

          <div className="hero-cta-group">
            <Link to="/apply" className="btn-hero-primary">
              <span>Apply for Your Store</span>
              <FaArrowRight />
            </Link>
            <Link to="/apply/status" className="btn-hero-secondary">
              <FaSearch />
              <span>Track Existing Application</span>
            </Link>
          </div>

          <div className="hero-stats-bar">
            <div className="hero-stat-card">
              <div className="hero-stat-number">99.98%</div>
              <div className="hero-stat-label">Platform Uptime</div>
            </div>
            <div className="hero-stat-card">
              <div className="hero-stat-number">&lt; 24 Hrs</div>
              <div className="hero-stat-label">Fast Consultation</div>
            </div>
            <div className="hero-stat-card">
              <div className="hero-stat-number">100%</div>
              <div className="hero-stat-label">Tenant Isolation</div>
            </div>
            <div className="hero-stat-card">
              <div className="hero-stat-number">3 Dedicated</div>
              <div className="hero-stat-label">Industry Engines</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Industry-Specific Storefront Engines Showcase */}
      <section className="features-section" style={{ backgroundColor: "#f8fafc", paddingTop: "4rem" }}>
        <div className="landing-container">
          <div className="section-header">
            <span className="section-tag">Category-Specific Excellence</span>
            <h2 className="section-title">We Don't Believe in One-Size-Fits-All</h2>
            <p className="section-desc">
              A grocery store needs unit pricing; a clothing boutique needs size chips; a restaurant needs dish add-ons. 
              Our Super Admin assigns the exact storefront engine crafted for your trade.
            </p>
          </div>

          {/* Category Tabs */}
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginBottom: "2.5rem", flexWrap: "wrap" }}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategoryTab(cat.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  padding: "0.75rem 1.75rem",
                  borderRadius: "9999px",
                  fontWeight: 600,
                  fontSize: "1rem",
                  border: activeCategoryTab === cat.id ? `2px solid ${cat.color}` : "2px solid #e2e8f0",
                  backgroundColor: activeCategoryTab === cat.id ? cat.color : "#ffffff",
                  color: activeCategoryTab === cat.id ? "#ffffff" : "#475569",
                  cursor: "pointer",
                  transition: "all 0.2s ease-in-out",
                  boxShadow: activeCategoryTab === cat.id ? "0 4px 14px rgba(0,0,0,0.12)" : "none",
                }}
              >
                {cat.icon}
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {/* Active Category Highlight Card */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "1.25rem",
              padding: "2.5rem",
              border: "1px solid #e2e8f0",
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "2.5rem",
              alignItems: "center",
            }}
          >
            <div>
              <span
                style={{
                  display: "inline-block",
                  padding: "0.35rem 0.85rem",
                  borderRadius: "9999px",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  backgroundColor: `${currentCategory.color}15`,
                  color: currentCategory.color,
                  marginBottom: "1rem",
                }}
              >
                {currentCategory.badge}
              </span>
              <h3 style={{ fontSize: "1.85rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.75rem" }}>
                {currentCategory.tagline}
              </h3>
              <p style={{ color: "#64748b", lineHeight: 1.7, fontSize: "1.05rem", marginBottom: "1.5rem" }}>
                {currentCategory.description}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2rem" }}>
                {currentCategory.features.map((feat, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#334155" }}>
                    <FaCheckCircle style={{ color: currentCategory.color, flexShrink: 0 }} />
                    <span style={{ fontSize: "0.95rem", fontWeight: 500 }}>{feat}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                <Link
                  to="/apply"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    backgroundColor: currentCategory.color,
                    color: "#ffffff",
                    padding: "0.75rem 1.5rem",
                    borderRadius: "0.5rem",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  <span>Apply for this Template</span>
                  <FaArrowRight size={12} />
                </Link>
                <Link
                  to={currentCategory.sampleUrl}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    backgroundColor: "#f8fafc",
                    color: currentCategory.color,
                    border: `1.5px solid ${currentCategory.color}`,
                    padding: "0.75rem 1.25rem",
                    borderRadius: "0.5rem",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  <FaStore size={13} />
                  <span>Explore Live Store Demo</span>
                </Link>
                <Link
                  to="/contact"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    color: "#475569",
                    fontWeight: 600,
                    padding: "0.75rem 1rem",
                    textDecoration: "none",
                  }}
                >
                  <FaCalendarAlt />
                  <span>Book Consultation Call</span>
                </Link>
              </div>
            </div>

            {/* Visual Feature Highlights Container */}
            <div
              style={{
                backgroundColor: `${currentCategory.color}08`,
                border: `2px dashed ${currentCategory.color}40`,
                borderRadius: "1rem",
                padding: "2rem",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "72px",
                  height: "72px",
                  borderRadius: "50%",
                  backgroundColor: currentCategory.color,
                  color: "#ffffff",
                  fontSize: "2rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1.5rem",
                }}
              >
                {currentCategory.icon}
              </div>
              <h4 style={{ fontSize: "1.35rem", fontWeight: 700, color: "#1e293b", marginBottom: "0.5rem" }}>
                {currentCategory.name} Architecture
              </h4>
              <p style={{ color: "#64748b", fontSize: "0.95rem", maxWidth: "360px", margin: "0 auto 1.5rem" }}>
                Designed around the user journey of {currentCategory.name.toLowerCase()} shoppers, ensuring high conversion and zero friction.
              </p>
              <div
                style={{
                  display: "inline-block",
                  padding: "0.5rem 1rem",
                  backgroundColor: "#ffffff",
                  borderRadius: "0.5rem",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#334155",
                }}
              >
                Expanding soon to: Electronics, Pharmacies, Hardware & Services
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Platform Pillars */}
      <section className="features-section">
        <div className="landing-container">
          <div className="section-header">
            <span className="section-tag">Enterprise SaaS Core</span>
            <h2 className="section-title">Built for Real Offline Merchants</h2>
            <p className="section-desc">
              Everything you need to run a thriving, independent e-commerce business without technical headaches.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <FaShieldAlt />
              </div>
              <h3 className="feature-title">Strict Tenant Isolation</h3>
              <p className="feature-text">
                Your products, inventory, customers, and orders are strictly isolated. No competitor can access your business data.
              </p>
            </div>

            <div className="feature-card orange">
              <div className="feature-icon-wrapper">
                <FaStore />
              </div>
              <h3 className="feature-title">Your Own Brand & Domain</h3>
              <p className="feature-text">
                Upload your logo, choose your colors, and use your own custom domain (www.yourstore.in) with free managed SSL security.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <FaCreditCard />
              </div>
              <h3 className="feature-title">UPI & Card Payments</h3>
              <p className="feature-text">
                Accept Google Pay, PhonePe, Paytm, RuPay, Visa, and NetBanking through seamless Indian payment integration with instant settlements.
              </p>
            </div>

            <div className="feature-card orange">
              <div className="feature-icon-wrapper">
                <FaBoxes />
              </div>
              <h3 className="feature-title">Real Profit & Margin Tracking</h3>
              <p className="feature-text">
                Track actual product purchase costs (COGS) to calculate your true Net Profit and Profit Margins rather than just gross turnover.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-wrapper">
                <FaUsersCog />
              </div>
              <h3 className="feature-title">Dedicated Seller Portal</h3>
              <p className="feature-text">
                Process orders, print packing slips, update stock, and manage returns from your own private Seller management console.
              </p>
            </div>

            <div className="feature-card orange">
              <div className="feature-icon-wrapper">
                <FaFileInvoiceDollar />
              </div>
              <h3 className="feature-title">Transparent Platform Invoicing</h3>
              <p className="feature-text">
                Receive clear subscription invoices with 18% GST compliance, pay online via UPI, and download official tax receipts anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 4-Step Onboarding Workflow */}
      <section className="roadmap-section">
        <div className="landing-container">
          <div className="section-header">
            <span className="section-tag">How It Works</span>
            <h2 className="section-title">From Application to Live Store in 4 Simple Steps</h2>
            <p className="section-desc">
              Our streamlined onboarding process pairs you with our Super Admin team for a personalized, turnkey experience.
            </p>
          </div>

          <div className="roadmap-grid">
            <div className="roadmap-step-card">
              <div className="roadmap-step-number">1</div>
              <h3 className="roadmap-step-title">Submit Application</h3>
              <p className="roadmap-step-text">
                Fill our 3-minute form with basic business details, store category, and your desired website name.
              </p>
            </div>

            <div className="roadmap-step-card">
              <div className="roadmap-step-number">2</div>
              <h3 className="roadmap-step-title">Schedule Consultation Demo</h3>
              <p className="roadmap-step-text">
                Book a 1-on-1 demo call with our Super Admin to discuss your product requirements and view templates.
              </p>
            </div>

            <div className="roadmap-step-card">
              <div className="roadmap-step-number">3</div>
              <h3 className="roadmap-step-title">Store Configuration</h3>
              <p className="roadmap-step-text">
                Our team approves your application, assigns your industry storefront template, and provisions your store.
              </p>
            </div>

            <div className="roadmap-step-card">
              <div className="roadmap-step-number">4</div>
              <h3 className="roadmap-step-title">Start Selling & Scaling</h3>
              <p className="roadmap-step-text">
                Receive your seller login credentials, add your products with our simple forms, and share your link with customers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Frequently Asked Questions */}
      <section style={{ padding: "4.5rem 0", backgroundColor: "#ffffff", borderTop: "1px solid #e2e8f0" }}>
        <div className="landing-container" style={{ maxWidth: "800px" }}>
          <div className="section-header">
            <span className="section-tag">Got Questions?</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-desc">
              Everything offline shopkeepers need to know about starting an online store with DukaanOnline.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.75rem",
                  overflow: "hidden",
                  backgroundColor: activeFaq === idx ? "#f8fafc" : "#ffffff",
                }}
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "1.25rem 1.5rem",
                    border: "none",
                    backgroundColor: "transparent",
                    textAlign: "left",
                    fontWeight: 700,
                    fontSize: "1.05rem",
                    color: "#1e293b",
                    cursor: "pointer",
                  }}
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? <FaChevronUp size={14} color="#0d9488" /> : <FaChevronDown size={14} color="#94a3b8" />}
                </button>
                {activeFaq === idx && (
                  <div style={{ padding: "0 1.5rem 1.25rem", color: "#64748b", lineHeight: 1.7, fontSize: "0.95rem" }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Call To Action Banner */}
      <section className="cta-banner-section">
        <div className="landing-container">
          <h2 className="cta-banner-title">Ready to Take Your Shop Online?</h2>
          <p className="cta-banner-text">
            Join independent merchants and retailers thriving on DukaanOnline.
            Submit your store application today or schedule a consultation with our team.
          </p>
          <div className="hero-cta-group" style={{ marginBottom: 0 }}>
            <Link to="/apply" className="btn-hero-primary">
              <span>Apply for an Online Store</span>
              <FaArrowRight />
            </Link>
            <Link to="/pricing" className="btn-hero-secondary">
              <span>View Subscription Plans</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
