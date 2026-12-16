import React, { useEffect, useState } from "react";
import "./StoreAdminPages.css";
import { useTenant } from "../../../Context/TenantContext";
import { UpdateTenantSettingsRequest } from "../../../Types/Interface/ITenant";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import fashionService, { FALLBACK_FASHION_CATEGORIES } from "../../../Services/fashionService";
import { FashionCategory } from "../../../Types/Interface/IFashionMarketplace";
import {
  FaPalette,
  FaSave,
  FaBullhorn,
  FaShippingFast,
  FaExternalLinkAlt,
  FaSpinner,
  FaImage,
  FaStore,
  FaEye,
  FaTags,
  FaCheckCircle,
} from "react-icons/fa";

export const StoreAdminSettingsPage: React.FC = () => {
  const { tenant, settings, activeSlug, updateSettings } = useTenant();
  const { showToast } = useToast();
  const [saving, setSaving] = useState<boolean>(false);

  const [formData, setFormData] = useState<UpdateTenantSettingsRequest>({
    logoUrl: "",
    faviconUrl: "",
    bannerImageUrl: "",
    primaryColor: "#0f766e",
    accentColor: "#ea580c",
    backgroundColor: "#ffffff",
    supportEmail: "",
    supportPhone: "",
    heroTitle: "",
    heroSubtitle: "",
    instagramUrl: "",
    facebookUrl: "",
    freeShippingThreshold: 999,
    defaultShippingFee: 50,
    taxPercentage: 0,
    currency: "INR",
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        logoUrl: settings.logoUrl || "",
        faviconUrl: settings.faviconUrl || "",
        bannerImageUrl: settings.bannerImageUrl || "",
        primaryColor: settings.primaryColor || "#0f766e",
        accentColor: settings.accentColor || "#ea580c",
        backgroundColor: settings.backgroundColor || "#ffffff",
        supportEmail: settings.supportEmail || "",
        supportPhone: settings.supportPhone || "",
        heroTitle: settings.heroTitle || "",
        heroSubtitle: settings.heroSubtitle || "",
        instagramUrl: settings.instagramUrl || "",
        facebookUrl: settings.facebookUrl || "",
        freeShippingThreshold: settings.freeShippingThreshold ?? 999,
        defaultShippingFee: settings.defaultShippingFee ?? 50,
        taxPercentage: settings.taxPercentage ?? 0,
        currency: settings.currency || "INR",
      });
    }
  }, [settings]);

  // Selling Categories Management State (Unified Fashion Marketplace)
  const [fashionCategories, setFashionCategories] = useState<FashionCategory[]>(FALLBACK_FASHION_CATEGORIES);
  const [storeCategoryIds, setStoreCategoryIds] = useState<number[]>([1, 7]);
  const [savingCategories, setSavingCategories] = useState<boolean>(false);

  useEffect(() => {
    fashionService.getFashionCategories().then((res) => {
      if (res && res.length > 0) setFashionCategories(res);
    });

    if (tenant?.tenantId) {
      fashionService.getStoreSellingCategories(tenant.tenantId).then((res) => {
        if (res?.categoryIds && res.categoryIds.length > 0) {
          setStoreCategoryIds(res.categoryIds);
        }
      });
    }
  }, [tenant]);

  const toggleStoreCategory = (categoryId: number) => {
    setStoreCategoryIds((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );
  };

  const handleSaveSellingCategories = async () => {
    if (!tenant?.tenantId) {
      showToast("error", "Tenant ID not available.");
      return;
    }
    if (storeCategoryIds.length === 0) {
      showToast("error", "Please select at least one selling category.");
      return;
    }
    try {
      setSavingCategories(true);
      await fashionService.updateStoreSellingCategories(tenant.tenantId, storeCategoryIds);
      showToast(
        "success",
        "Store selling categories updated successfully! Your products and storefront will now appear in these marketplace sections."
      );
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to update selling categories.");
    } finally {
      setSavingCategories(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateSettings(formData);
      showToast("success", "Store settings and branding saved successfully!");
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to update settings.");
    } finally {
      setSaving(false);
    }
  };

  const effectiveSlug = activeSlug || "style-thread";
  const storeName = tenant?.storeName || "My Storefront";

  return (
    <div className="store-admin-page-container">
      <div className="store-admin-page-header">
        <div className="store-admin-page-title-group">
          <h1>Store Branding & Operational Settings</h1>
          <p>
            Configure visual assets, color palettes, hero announcements, tax rates, and delivery fulfillment policies for <strong>{storeName}</strong>.
          </p>
        </div>
        <div className="store-admin-header-actions">
          <a
            href={`/store/${effectiveSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sa-secondary"
          >
            <FaExternalLinkAlt size={11} />
            <span>Preview Live Storefront</span>
          </a>
        </div>
      </div>

      {/* Live Storefront Header Preview */}
      <div className="store-admin-card" style={{ marginBottom: "1.75rem", overflow: "hidden", border: `2px solid ${formData.primaryColor || "#0f766e"}` }}>
        <div className="store-admin-card-header" style={{ background: "#f8fafc", padding: "0.75rem 1.25rem", borderBottom: "1px solid #e2e8f0" }}>
          <h3 style={{ fontSize: "0.85rem", fontWeight: 700, margin: 0, color: "#475569", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <FaEye style={{ color: "#0d9488" }} /> Live Branding Preview
          </h3>
          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Interactive Mockup</span>
        </div>
        <div style={{ backgroundColor: formData.primaryColor || "#0f766e", padding: "0.9rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", color: "#ffffff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {formData.logoUrl ? (
              <img
                src={formData.logoUrl}
                alt="Logo"
                style={{ height: "36px", maxHeight: "36px", objectFit: "contain", borderRadius: "4px" }}
                onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
              />
            ) : (
              <div style={{ width: "36px", height: "36px", borderRadius: "6px", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>
                {storeName.charAt(0)}
              </div>
            )}
            <span style={{ fontSize: "1.1rem", fontWeight: 800, letterSpacing: "-0.01em" }}>
              {storeName}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.85rem" }}>
            <span style={{ opacity: 0.9 }}>Free Delivery on Orders &gt; ₹{formData.freeShippingThreshold || 999}</span>
            <button
              type="button"
              style={{
                backgroundColor: formData.accentColor || "#ea580c",
                color: "#ffffff",
                border: "none",
                borderRadius: "6px",
                padding: "0.4rem 0.85rem",
                fontWeight: 700,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              Shop Now
            </button>
          </div>
        </div>

        {/* Hero Banner Preview */}
        <div
          style={{
            padding: "2rem 1.5rem",
            backgroundColor: formData.backgroundColor || "#ffffff",
            backgroundImage: formData.bannerImageUrl ? `url(${formData.bannerImageUrl})` : "none",
            backgroundSize: "cover",
            backgroundPosition: "center",
            position: "relative",
          }}
        >
          <div style={{ maxWidth: "600px", background: "rgba(255,255,255,0.85)", backdropFilter: "blur(4px)", padding: "1.25rem", borderRadius: "8px" }}>
            <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0f172a", margin: "0 0 0.4rem 0" }}>
              {formData.heroTitle || "Fresh, Premium Essentials Delivered Daily"}
            </h2>
            <p style={{ fontSize: "0.875rem", color: "#475569", margin: 0 }}>
              {formData.heroSubtitle || "Explore handcrafted catalog items curated for your lifestyle."}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        {/* Section 1: Visual Brand Assets */}
        <div className="store-admin-card">
          <div className="store-admin-card-header">
            <h2 className="store-admin-card-title">
              <FaImage style={{ color: "#0d9488", marginRight: "0.5rem" }} />
              Visual Branding Assets (Logo, Favicon & Banner)
            </h2>
          </div>
          <div className="store-admin-card-body" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Store Logo Image URL
              </label>
              <input
                type="url"
                placeholder="https://example.com/logo.png"
                value={formData.logoUrl || ""}
                onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Recommended height: 40px–60px (PNG or SVG preferred)</span>
              {formData.logoUrl && (
                <div style={{ marginTop: "0.5rem", padding: "0.5rem", background: "#f8fafc", borderRadius: "6px", display: "inline-block" }}>
                  <img
                    src={formData.logoUrl}
                    alt="Logo Preview"
                    style={{ height: "40px", objectFit: "contain" }}
                    onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
                  />
                </div>
              )}
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Hero Banner Background Image URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/photo-..."
                value={formData.bannerImageUrl || ""}
                onChange={(e) => setFormData({ ...formData, bannerImageUrl: e.target.value })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Large hero backdrop for landing header (1920x600 recommended)</span>
              {formData.bannerImageUrl && (
                <div style={{ marginTop: "0.5rem", padding: "0.5rem", background: "#f8fafc", borderRadius: "6px", display: "inline-block" }}>
                  <img
                    src={formData.bannerImageUrl}
                    alt="Banner Preview"
                    style={{ height: "40px", width: "120px", objectFit: "cover", borderRadius: "4px" }}
                    onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
                  />
                </div>
              )}
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Favicon / Browser Tab Icon URL
              </label>
              <input
                type="url"
                placeholder="https://example.com/favicon.ico"
                value={formData.faviconUrl || ""}
                onChange={(e) => setFormData({ ...formData, faviconUrl: e.target.value })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Square 32x32 or 64x64 PNG/ICO icon</span>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Storefront Background Tone
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="color"
                  value={formData.backgroundColor || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                  style={{ width: "42px", height: "42px", borderRadius: "8px", border: "1px solid #cbd5e1", cursor: "pointer" }}
                />
                <input
                  type="text"
                  value={formData.backgroundColor || "#ffffff"}
                  onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                  style={{ flex: 1, padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontFamily: "monospace" }}
                />
              </div>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Main page canvas tone (default: #ffffff)</span>
            </div>
          </div>
        </div>

        {/* Section: Unified Fashion Marketplace Selling Categories */}
        <div className="store-admin-card" style={{ border: "2px solid #fda4af", backgroundColor: "#fff1f2" }}>
          <div className="store-admin-card-header" style={{ borderBottom: "1px solid #fecdd3" }}>
            <h2 className="store-admin-card-title" style={{ color: "#9f1239" }}>
              <FaTags style={{ color: "#e11d48", marginRight: "0.5rem" }} />
              Selling Categories (Unified Fashion Marketplace)
            </h2>
            <span style={{ fontSize: "0.8rem", color: "#881337", fontWeight: 600 }}>
              {storeCategoryIds.length} Categories Enabled
            </span>
          </div>
          <div className="store-admin-card-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <p style={{ fontSize: "0.88rem", color: "#881337", margin: 0, lineHeight: 1.5 }}>
              Configure which categories your boutique offers. Your store and listed products will dynamically appear in these sections on the Unified Fashion Marketplace (<a href="/fashion" target="_blank" rel="noopener noreferrer" style={{ color: "#e11d48", fontWeight: 700, textDecoration: "underline" }}>/fashion</a>).
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "0.75rem" }}>
              {fashionCategories.map((cat) => {
                const isChecked = storeCategoryIds.includes(cat.categoryId);
                return (
                  <div
                    key={cat.categoryId}
                    onClick={() => toggleStoreCategory(cat.categoryId)}
                    style={{
                      padding: "0.75rem",
                      borderRadius: "0.5rem",
                      border: `2px solid ${isChecked ? "#e11d48" : "#cbd5e1"}`,
                      backgroundColor: isChecked ? "#ffffff" : "#f8fafc",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                      boxShadow: isChecked ? "0 2px 6px rgba(225, 29, 72, 0.1)" : "none",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                      <span style={{ fontSize: "1.2rem" }}>{cat.icon || "👗"}</span>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}} // handled by parent div
                        style={{ accentColor: "#e11d48", cursor: "pointer", width: 16, height: 16 }}
                      />
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.88rem", color: isChecked ? "#9f1239" : "#1e293b" }}>
                      {cat.categoryName}
                    </div>
                    {cat.subcategories && cat.subcategories.length > 0 && (
                      <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: "0.2rem" }}>
                        {cat.subcategories.slice(0, 3).map((s) => s.categoryName).join(", ")}
                        {cat.subcategories.length > 3 && ` +${cat.subcategories.length - 3}`}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.5rem" }}>
              <button
                type="button"
                onClick={handleSaveSellingCategories}
                disabled={savingCategories}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  backgroundColor: "#e11d48",
                  color: "#ffffff",
                  padding: "0.6rem 1.25rem",
                  borderRadius: "0.375rem",
                  border: "none",
                  fontWeight: 700,
                  fontSize: "0.88rem",
                  cursor: "pointer",
                }}
              >
                {savingCategories ? <FaSpinner className="fa-spin" /> : <FaCheckCircle />}
                <span>Update Selling Categories</span>
              </button>
            </div>
          </div>
        </div>

        {/* Section 2: Colors & Visual Theme */}
        <div className="store-admin-card">
          <div className="store-admin-card-header">
            <h2 className="store-admin-card-title">
              <FaPalette style={{ color: "#0d9488", marginRight: "0.5rem" }} />
              Theme Colors & Palette
            </h2>
          </div>
          <div className="store-admin-card-body" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Primary Brand Color
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="color"
                  value={formData.primaryColor || "#0f766e"}
                  onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                  style={{ width: "42px", height: "42px", borderRadius: "8px", border: "1px solid #cbd5e1", cursor: "pointer" }}
                />
                <input
                  type="text"
                  value={formData.primaryColor || "#0f766e"}
                  onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                  style={{ flex: 1, padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontFamily: "monospace" }}
                />
              </div>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Applied to navigation bar, category headers, and main actions</span>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Accent Color
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="color"
                  value={formData.accentColor || "#ea580c"}
                  onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                  style={{ width: "42px", height: "42px", borderRadius: "8px", border: "1px solid #cbd5e1", cursor: "pointer" }}
                />
                <input
                  type="text"
                  value={formData.accentColor || "#ea580c"}
                  onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                  style={{ flex: 1, padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontFamily: "monospace" }}
                />
              </div>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Applied to sale badges, price highlights, and primary CTAs</span>
            </div>
          </div>
        </div>

        {/* Section 3: Hero Banner & Social Presence */}
        <div className="store-admin-card">
          <div className="store-admin-card-header">
            <h2 className="store-admin-card-title">
              <FaBullhorn style={{ color: "#ea580c", marginRight: "0.5rem" }} />
              Hero Banner & Social Presence
            </h2>
          </div>
          <div className="store-admin-card-body" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Storefront Hero Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fresh Daily Kirana & Groceries"
                  value={formData.heroTitle || ""}
                  onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Storefront Hero Subtitle
                </label>
                <input
                  type="text"
                  placeholder="e.g. Farm fresh vegetables, grains, and kitchen essentials."
                  value={formData.heroSubtitle || ""}
                  onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Instagram Profile URL
                </label>
                <input
                  type="url"
                  placeholder="https://instagram.com/yourbrand"
                  value={formData.instagramUrl || ""}
                  onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Facebook Page URL
                </label>
                <input
                  type="url"
                  placeholder="https://facebook.com/yourbrand"
                  value={formData.facebookUrl || ""}
                  onChange={(e) => setFormData({ ...formData, facebookUrl: e.target.value })}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Operational, Delivery & Tax Policies */}
        <div className="store-admin-card">
          <div className="store-admin-card-header">
            <h2 className="store-admin-card-title">
              <FaShippingFast style={{ color: "#3b82f6", marginRight: "0.5rem" }} />
              Shipping, Taxes & Operational Policies
            </h2>
          </div>
          <div className="store-admin-card-body" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.25rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                min="0"
                value={formData.freeShippingThreshold ?? 999}
                onChange={(e) => setFormData({ ...formData, freeShippingThreshold: Number(e.target.value) })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Orders equal or exceeding this qualify for free delivery</span>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Default Shipping Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                value={formData.defaultShippingFee ?? 50}
                onChange={(e) => setFormData({ ...formData, defaultShippingFee: Number(e.target.value) })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Charged when subtotal is below threshold</span>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                GST / Tax Percentage (%)
              </label>
              <input
                type="number"
                min="0"
                max="28"
                step="0.5"
                value={formData.taxPercentage ?? 0}
                onChange={(e) => setFormData({ ...formData, taxPercentage: Number(e.target.value) })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>0% for fresh grocery; 5% for restaurant; 12% for apparel</span>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Currency Code
              </label>
              <select
                value={formData.currency || "INR"}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem", backgroundColor: "#ffffff" }}
              >
                <option value="INR">INR (₹ - Indian Rupee)</option>
                <option value="USD">USD ($ - US Dollar)</option>
              </select>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Storefront display and transaction currency</span>
            </div>
          </div>
        </div>

        {/* Section 5: Store Support & Contact Information */}
        <div className="store-admin-card">
          <div className="store-admin-card-header">
            <h2 className="store-admin-card-title">
              <FaStore style={{ color: "#0f766e", marginRight: "0.5rem" }} />
              Store Customer Support & Contact
            </h2>
          </div>
          <div className="store-admin-card-body" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Customer Support Email
              </label>
              <input
                type="email"
                placeholder="support@yourbrand.com"
                value={formData.supportEmail || ""}
                onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Displayed on invoice footers and order confirmations</span>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Support Phone / WhatsApp Helpline
              </label>
              <input
                type="text"
                placeholder="+91 9876543210"
                value={formData.supportPhone || ""}
                onChange={(e) => setFormData({ ...formData, supportPhone: e.target.value })}
                style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
              />
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Helpline for customer inquiries</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <button type="submit" className="btn-sa-primary" disabled={saving}>
            {saving ? <FaSpinner className="fa-spin" /> : <FaSave />}
            <span>Save Storefront Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default StoreAdminSettingsPage;
