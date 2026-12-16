import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { clearStoredAuth, getStoredToken } from "../../../../Utils/Helper/authHelpers";
import apiClient from "../../../../Services/apiClient";
import {
  FaSignOutAlt,
  FaUndo,
  FaCalendarAlt,
  FaRuler,
  FaMapMarkerAlt,
  FaCrown,
  FaTimes,
  FaCheckCircle,
  FaShippingFast,
  FaHome,
  FaBriefcase,
  FaPlus,
  FaPencilAlt,
  FaTrash,
  FaStar,
  FaBuilding,
} from "react-icons/fa";
import "./FashorProfile.css";

interface BespokeMetrics {
  bust: string;
  waist: string;
  hips: string;
  height: string;
  shoulder: string;
  inseam: string;
}

const DEFAULT_METRICS: BespokeMetrics = {
  bust: "36 in",
  waist: "30 in",
  hips: "38 in",
  height: "5'6\"",
  shoulder: "15 in",
  inseam: "38 in",
};

export interface CustomerAddressItem {
  customerAddressId: number;
  customerId?: number;
  fullName: string;
  phone: string;
  pincode: string;
  locality: string;
  addressLine1: string;
  city: string;
  state: string;
  landmark?: string;
  alternatePhone?: string;
  locationTypeTag: "HOME" | "OFFICE" | "OTHER";
  isDefault: boolean;
}

const INITIAL_DEMO_ADDRESSES: CustomerAddressItem[] = [
  {
    customerAddressId: 101,
    fullName: "Aanya Sharma",
    phone: "9876543210",
    pincode: "560001",
    locality: "Central Business District",
    addressLine1: "Apt 12B, The Oberoi Residences, 100ft Road",
    city: "Bengaluru",
    state: "Karnataka",
    landmark: "Near Metro Pillar 140",
    alternatePhone: "9876543211",
    locationTypeTag: "HOME",
    isDefault: true,
  },
  {
    customerAddressId: 102,
    fullName: "Aanya Sharma (Couture Studio)",
    phone: "9876543210",
    pincode: "560038",
    locality: "Indiranagar 100ft Road",
    addressLine1: "Suite 402, Prestige Silicon Tower, 80ft Road",
    city: "Bengaluru",
    state: "Karnataka",
    landmark: "Opposite Atelier Hub",
    locationTypeTag: "OFFICE",
    isDefault: false,
  },
];

export const FashorProfile: React.FC = () => {
  const navigate = useNavigate();
  const { logout, email, userId, token } = useAuth();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;
  const brandName = tenant?.storeName || (currentSlug === "style-thread" ? "StyleThread" : "Fashor");
  const scopedToken = getStoredToken(currentSlug);
  const isLoggedIn = !!scopedToken || !!token;

  // Enforce customer authentication
  useEffect(() => {
    if (!isLoggedIn) {
      showToast("info", "Please sign in to access your bespoke profile.");
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(`${storePrefix}/profile`)}`);
    }
  }, [isLoggedIn, navigate, storePrefix, showToast]);

  // Bespoke Measurements State
  const [metrics, setMetrics] = useState<BespokeMetrics>(() => {
    try {
      const saved = localStorage.getItem(`fashor_metrics_${currentSlug}`);
      return saved ? JSON.parse(saved) : DEFAULT_METRICS;
    } catch {
      return DEFAULT_METRICS;
    }
  });

  // Modal States for Metrics & Stylist
  const [isEditingMetrics, setIsEditingMetrics] = useState(false);
  const [tempMetrics, setTempMetrics] = useState<BespokeMetrics>(metrics);

  const [isBookingStylist, setIsBookingStylist] = useState(false);
  const [stylistForm, setStylistForm] = useState({
    boutique: "Bengaluru: 100ft Road, Indiranagar",
    date: "2026-11-14",
    timeSlot: "4:00 PM - 5:30 PM",
    occasion: "Festive & Bridal Trousseau",
    notes: "Looking for pure Chanderi silk with antique gold zari embroidery.",
  });

  const [isRequestingExchange, setIsRequestingExchange] = useState(false);
  const [exchangeForm, setExchangeForm] = useState({
    garment: "Handcrafted Zardozi Banarasi Anarkali Set (#FSH-8841)",
    reason: "Size adjustment required (prefer slightly relaxed bust)",
    targetSize: "L (40 in)",
    pickupAddress: "Apt 12B, The Oberoi Residences, MG Road, Bengaluru - 560001",
  });

  // =========================================================================
  // ADDRESS MANAGEMENT STATE & ACTIONS
  // =========================================================================
  const [addresses, setAddresses] = useState<CustomerAddressItem[]>(() => {
    try {
      const saved = localStorage.getItem(`fashor_addresses_${currentSlug}`);
      return saved ? JSON.parse(saved) : INITIAL_DEMO_ADDRESSES;
    } catch {
      return INITIAL_DEMO_ADDRESSES;
    }
  });

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);

  const initialAddressFormState = {
    fullName: "",
    phone: "",
    pincode: "",
    locality: "",
    addressLine1: "",
    city: "Bengaluru",
    state: "Karnataka",
    landmark: "",
    alternatePhone: "",
    locationTypeTag: "HOME" as "HOME" | "OFFICE" | "OTHER",
    isDefault: false,
  };

  const [addressForm, setAddressForm] = useState(initialAddressFormState);

  // Sync addresses with backend API on mount
  useEffect(() => {
    if (scopedToken || token) {
      apiClient
        .get("/api/CustomerAddresses")
        .then((res) => {
          if (res.data?.success && Array.isArray(res.data.content) && res.data.content.length > 0) {
            setAddresses(res.data.content);
            try {
              localStorage.setItem(`fashor_addresses_${currentSlug}`, JSON.stringify(res.data.content));
            } catch {}
          }
        })
        .catch(() => {
          // Fall back gracefully to localStorage state
        });
    }
  }, [scopedToken, token, currentSlug]);

  const saveAddressesToStorage = (updated: CustomerAddressItem[]) => {
    setAddresses(updated);
    try {
      localStorage.setItem(`fashor_addresses_${currentSlug}`, JSON.stringify(updated));
    } catch {}
  };

  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      ...initialAddressFormState,
      fullName: email ? email.split("@")[0].replace(/[._-]/g, " ").toUpperCase() : "",
      isDefault: addresses.length === 0,
    });
    setIsAddressModalOpen(true);
  };

  const handleOpenEditAddress = (item: CustomerAddressItem) => {
    setEditingAddressId(item.customerAddressId);
    setAddressForm({
      fullName: item.fullName,
      phone: item.phone,
      pincode: item.pincode,
      locality: item.locality,
      addressLine1: item.addressLine1,
      city: item.city,
      state: item.state,
      landmark: item.landmark || "",
      alternatePhone: item.alternatePhone || "",
      locationTypeTag: (item.locationTypeTag?.toUpperCase() === "OFFICE" || item.locationTypeTag?.toUpperCase() === "WORK")
        ? "OFFICE"
        : (item.locationTypeTag?.toUpperCase() === "OTHER" ? "OTHER" : "HOME"),
      isDefault: item.isDefault,
    });
    setIsAddressModalOpen(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!addressForm.fullName.trim()) {
      showToast("error", "Please provide recipient full name.");
      return;
    }
    if (!addressForm.phone.trim() || addressForm.phone.trim().length < 10) {
      showToast("error", "Please provide a valid 10-digit contact number.");
      return;
    }
    if (!addressForm.pincode.trim() || addressForm.pincode.trim().length !== 6) {
      showToast("error", "Please enter a valid 6-digit postal pincode.");
      return;
    }
    if (!addressForm.addressLine1.trim() || !addressForm.locality.trim()) {
      showToast("error", "Please provide full street address and locality.");
      return;
    }

    try {
      if (editingAddressId !== null) {
        // Edit existing address
        const updatedList = addresses.map((addr) => {
          if (addr.customerAddressId === editingAddressId) {
            return {
              ...addr,
              ...addressForm,
              customerAddressId: editingAddressId,
            };
          }
          // If the edited address was made default, unset others
          if (addressForm.isDefault) {
            return { ...addr, isDefault: false };
          }
          return addr;
        });

        saveAddressesToStorage(updatedList);
        apiClient.put(`/api/CustomerAddresses/${editingAddressId}`, addressForm).catch(() => {});
        showToast("success", "Delivery address updated successfully.");
      } else {
        // Create new address
        const newId = Date.now();
        const shouldBeDefault = addressForm.isDefault || addresses.length === 0;

        const newAddrItem: CustomerAddressItem = {
          ...addressForm,
          customerAddressId: newId,
          isDefault: shouldBeDefault,
        };

        const updatedList = shouldBeDefault
          ? [...addresses.map((a) => ({ ...a, isDefault: false })), newAddrItem]
          : [...addresses, newAddrItem];

        saveAddressesToStorage(updatedList);
        apiClient.post("/api/CustomerAddresses", newAddrItem).catch(() => {});
        showToast("success", `New delivery address saved to ${brandName} Atelier profile.`);
      }

      setIsAddressModalOpen(false);
    } catch (err: any) {
      showToast("error", "Unable to save address. Please verify your inputs.");
    }
  };

  const handleDeleteAddress = async (addressId: number) => {
    const target = addresses.find((a) => a.customerAddressId === addressId);
    if (!target) return;

    const remaining = addresses.filter((a) => a.customerAddressId !== addressId);
    // If the deleted address was default, promote first remaining to default
    if (target.isDefault && remaining.length > 0) {
      remaining[0].isDefault = true;
    }

    saveAddressesToStorage(remaining);
    apiClient.delete(`/api/CustomerAddresses/${addressId}`).catch(() => {});
    showToast("info", "Delivery address removed.");
  };

  const handleSetDefaultAddress = async (addressId: number) => {
    const updated = addresses.map((a) => ({
      ...a,
      isDefault: a.customerAddressId === addressId,
    }));

    saveAddressesToStorage(updated);
    apiClient.put(`/api/CustomerAddresses/${addressId}/default`).catch(() => {});
    showToast("success", "Default delivery address updated.");
  };

  const handleSignOut = () => {
    clearStoredAuth(currentSlug);
    logout();
    showToast("info", `Signed out of ${brandName} Luxe Atelier.`);
    navigate(storePrefix);
  };

  const handleSaveMetrics = (e: React.FormEvent) => {
    e.preventDefault();
    setMetrics(tempMetrics);
    try {
      localStorage.setItem(`fashor_metrics_${currentSlug}`, JSON.stringify(tempMetrics));
    } catch (err) {
      console.warn("Could not persist metrics to localStorage", err);
    }
    setIsEditingMetrics(false);
    showToast("success", "Bespoke tailoring measurements saved! AI fit recommendations updated.");
  };

  const handleConfirmStylist = (e: React.FormEvent) => {
    e.preventDefault();
    setIsBookingStylist(false);
    showToast(
      "success",
      `Styling consultation reserved at ${stylistForm.boutique.split(":")[0]} Boutique for ${stylistForm.date} at ${stylistForm.timeSlot}. Concierge will WhatsApp you confirmation.`
    );
  };

  const handleConfirmExchange = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRequestingExchange(false);
    showToast(
      "success",
      `Exchange scheduled! BlueDart courier will arrive at your address with Size ${exchangeForm.targetSize} for doorstep fitting.`
    );
  };

  if (!isLoggedIn) {
    return (
      <div className="fsh-prof-container" style={{ textAlign: "center", padding: "6rem 1.5rem" }}>
        <p style={{ color: "#64748b" }}>Redirecting to {brandName} VIP Sign-In...</p>
      </div>
    );
  }

  const memberName = email
    ? email.split("@")[0].replace(/[._-]/g, " ").toUpperCase()
    : "VIP CONNOISSEUR";

  return (
    <div className="fsh-prof-container">
      {/* 1. Haute Couture Hero Banner */}
      <div className="fsh-prof-hero">
        <div style={{ display: "flex", alignItems: "center", gap: "1.75rem", zIndex: 1 }}>
          <div className="fsh-prof-avatar">👑</div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "4px" }}>
              <span className="fsh-vip-pill">
                <FaCrown /> DIAMOND COUTURE MEMBER
              </span>
              <span style={{ fontSize: "0.75rem", color: "#fda4af", fontWeight: 700 }}>
                1,450 Atelier Credits
              </span>
            </div>
            <h1 className="fsh-prof-title">{memberName}</h1>
            <p style={{ margin: "2px 0 0 0", fontSize: "0.85rem", color: "#cbd5e1" }}>
              {email || "customer@dukaanonline.com"} • Member Pass SKU: #FSH-{userId || "9921"} • Registered Atelier Client
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", zIndex: 1 }}>
          <button
            type="button"
            onClick={() => setIsBookingStylist(true)}
            style={{
              background: "#be123c",
              color: "#ffffff",
              border: "none",
              padding: "0.75rem 1.4rem",
              borderRadius: "12px",
              fontSize: "0.8rem",
              fontWeight: 800,
              cursor: "pointer",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 4px 14px rgba(190, 18, 60, 0.4)",
              transition: "all 0.2s ease",
            }}
          >
            <FaCalendarAlt /> Book Personal Stylist
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              color: "#fda4af",
              border: "1px solid rgba(253, 164, 175, 0.4)",
              padding: "0.75rem 1.25rem",
              borderRadius: "12px",
              fontSize: "0.8rem",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              transition: "all 0.2s ease",
            }}
          >
            <FaSignOutAlt /> Sign Out
          </button>
        </div>
      </div>

      {/* 2. Main Profile Grid */}
      <div className="fsh-prof-grid">
        {/* Left Column: Sizing Metrics & Couture Order Timeline */}
        <div>
          {/* Bespoke Sizing Profile */}
          <div className="fsh-prof-card">
            <div className="fsh-prof-card-title">
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <FaRuler style={{ color: "#be123c" }} /> Bespoke Sizing &amp; Measurement Profile
              </span>
              <button
                type="button"
                onClick={() => {
                  setTempMetrics(metrics);
                  setIsEditingMetrics(true);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#be123c",
                  fontWeight: 800,
                  fontSize: "0.775rem",
                  cursor: "pointer",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                Edit Measurements &rarr;
              </button>
            </div>

            <div className="fsh-size-metric-grid">
              <div className="fsh-size-metric-item">
                <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>
                  Bust
                </span>
                <span style={{ fontSize: "1.35rem", fontWeight: 900, color: "#0f172a" }}>{metrics.bust}</span>
              </div>
              <div className="fsh-size-metric-item">
                <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>
                  Waist
                </span>
                <span style={{ fontSize: "1.35rem", fontWeight: 900, color: "#0f172a" }}>{metrics.waist}</span>
              </div>
              <div className="fsh-size-metric-item">
                <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>
                  Hips
                </span>
                <span style={{ fontSize: "1.35rem", fontWeight: 900, color: "#0f172a" }}>{metrics.hips}</span>
              </div>
              <div className="fsh-size-metric-item">
                <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", fontWeight: 700, display: "block" }}>
                  Height
                </span>
                <span style={{ fontSize: "1.35rem", fontWeight: 900, color: "#0f172a" }}>{metrics.height}</span>
              </div>
            </div>

            <div style={{ marginTop: "1.25rem", background: "#fffaf5", border: "1px solid #fed7aa", padding: "1rem 1.25rem", borderRadius: "14px", fontSize: "0.825rem", color: "#9a3412", display: "flex", alignItems: "flex-start", gap: 10 }}>
              <span style={{ fontSize: "1.25rem" }}>✨</span>
              <div>
                <strong>Atelier AI Size Recommendation:</strong> Based on your saved proportions, we recommend <strong>Size M (38 in)</strong> for Tailored Anarkali Kurtas and <strong>Size L (40 in)</strong> for Straight Fusion Silhouettes.
              </div>
            </div>
          </div>

          {/* Active Couture Order & Craftsmanship Timeline */}
          <div className="fsh-prof-card">
            <div className="fsh-prof-card-title">
              <span>Active Order: Handcrafted Zardozi Banarasi Anarkali Set</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: "0.75rem", color: "#be123c", textTransform: "none", fontWeight: 800 }}>
                  #FSH-884102
                </span>
                <Link
                  to={`${storePrefix}/orders/FSH-884102`}
                  style={{
                    background: "#881337",
                    color: "#ffffff",
                    padding: "3px 8px",
                    borderRadius: "6px",
                    fontSize: "0.7rem",
                    fontWeight: 800,
                    textDecoration: "none",
                  }}
                >
                  Live Tracking &amp; Invoice →
                </Link>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
              <div>
                <p style={{ fontSize: "0.825rem", color: "#475569", margin: "0 0 4px 0" }}>
                  Insured Carrier: <strong>BlueDart Air Express</strong> • Tracking ID: <code style={{ color: "#881337", fontWeight: 700 }}>BD-884102IN</code>
                </p>
                <p style={{ fontSize: "0.775rem", color: "#64748b", margin: 0 }}>
                  Razorpay Verified Payment Ref: <code style={{ color: "#166534" }}>pay_rzp_live884102</code> • Total: <strong>₹3,499</strong>
                </p>
              </div>

              <div style={{ background: "#f0fdf4", border: "1px solid #86efac", color: "#166534", padding: "4px 10px", borderRadius: "8px", fontSize: "0.75rem", fontWeight: 800 }}>
                ✓ Allocated to Master Tailor
              </div>
            </div>

            {/* 4-Stage Haute Couture Craftsmanship Timeline */}
            <div className="fsh-order-timeline">
              <div className="fsh-timeline-step completed">
                <FaCheckCircle style={{ marginBottom: 4 }} /><br />
                <strong>Fabric Cut</strong><br />
                <span style={{ fontSize: "0.65rem" }}>Pure Chanderi Silk</span>
              </div>
              <div className="fsh-timeline-step completed">
                <FaCheckCircle style={{ marginBottom: 4 }} /><br />
                <strong>Hand Zari</strong><br />
                <span style={{ fontSize: "0.65rem" }}>Resham Needlework</span>
              </div>
              <div className="fsh-timeline-step active">
                <FaRuler style={{ marginBottom: 4 }} /><br />
                <strong>Master Tailoring</strong><br />
                <span style={{ fontSize: "0.65rem" }}>In Atelier (Final Stitch)</span>
              </div>
              <div className="fsh-timeline-step pending">
                <FaShippingFast style={{ marginBottom: 4 }} /><br />
                <strong>BlueDart Dispatch</strong><br />
                <span style={{ fontSize: "0.65rem" }}>Express Air Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Saved Delivery Addresses & Concierge Exchanges */}
        <div>
          {/* Saved Delivery Addresses Module */}
          <div className="fsh-prof-card">
            <div className="fsh-prof-card-title">
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <FaMapMarkerAlt style={{ color: "#be123c" }} /> Saved Delivery Addresses
              </span>
              <button
                type="button"
                onClick={handleOpenAddAddress}
                style={{
                  background: "#be123c",
                  color: "#ffffff",
                  border: "none",
                  padding: "0.4rem 0.9rem",
                  borderRadius: "8px",
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  letterSpacing: "0.05em",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  boxShadow: "0 2px 8px rgba(190, 18, 60, 0.3)",
                }}
              >
                <FaPlus size={10} /> Add Address
              </button>
            </div>

            {addresses.length === 0 ? (
              <div style={{ textAlign: "center", padding: "2rem 1rem", color: "#64748b" }}>
                <p style={{ margin: "0 0 1rem 0", fontSize: "0.85rem" }}>No saved addresses found. Add one for rapid couture checkout.</p>
                <button
                  type="button"
                  onClick={handleOpenAddAddress}
                  style={{
                    background: "none",
                    border: "1.5px solid #be123c",
                    color: "#be123c",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: "0.8rem",
                  }}
                >
                  + Add First Address
                </button>
              </div>
            ) : (
              <div className="fsh-address-list">
                {addresses.map((addr) => {
                  const tagType = addr.locationTypeTag?.toLowerCase() || "home";
                  return (
                    <div
                      key={addr.customerAddressId}
                      className={`fsh-address-card ${addr.isDefault ? "is-default" : ""}`}
                    >
                      <div className="fsh-address-header">
                        <div className="fsh-address-tags-group">
                          <span className={`fsh-address-tag ${tagType}`}>
                            {tagType === "home" ? (
                              <FaHome size={10} />
                            ) : tagType === "office" || tagType === "work" ? (
                              <FaBriefcase size={10} />
                            ) : (
                              <FaBuilding size={10} />
                            )}
                            {addr.locationTypeTag || "HOME"}
                          </span>

                          {addr.isDefault && (
                            <span className="fsh-address-default-badge">
                              <FaStar size={8} style={{ marginRight: 3 }} /> Default
                            </span>
                          )}
                        </div>

                        <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 600 }}>
                          PIN: {addr.pincode}
                        </span>
                      </div>

                      <h4 className="fsh-address-name">{addr.fullName}</h4>

                      <p className="fsh-address-body">
                        {addr.addressLine1}, {addr.locality}, {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                        {addr.landmark && (
                          <span style={{ display: "block", color: "#64748b", marginTop: 2, fontSize: "0.8rem" }}>
                            Landmark: {addr.landmark}
                          </span>
                        )}
                      </p>

                      <div className="fsh-address-contact">
                        📞 Phone: <strong>+91 {addr.phone}</strong>
                        {addr.alternatePhone && (
                          <span style={{ marginLeft: 10, color: "#94a3b8" }}>
                            Alt: +91 {addr.alternatePhone}
                          </span>
                        )}
                      </div>

                      <div className="fsh-address-actions">
                        <button
                          type="button"
                          className="fsh-btn-action edit"
                          onClick={() => handleOpenEditAddress(addr)}
                        >
                          <FaPencilAlt size={11} /> Edit
                        </button>

                        <button
                          type="button"
                          className="fsh-btn-action delete"
                          onClick={() => handleDeleteAddress(addr.customerAddressId)}
                        >
                          <FaTrash size={11} /> Delete
                        </button>

                        {!addr.isDefault && (
                          <button
                            type="button"
                            className="fsh-btn-action default"
                            onClick={() => handleSetDefaultAddress(addr.customerAddressId)}
                          >
                            Set as Default
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Concierge & 7-Day Doorstep Trial */}
          <div className="fsh-prof-card">
            <div className="fsh-prof-card-title">
              <span>Concierge &amp; Doorstep Fitting</span>
            </div>

            <p style={{ fontSize: "0.825rem", color: "#475569", lineHeight: 1.6, marginBottom: "1.25rem" }}>
              Every {brandName} ensemble includes complimentary doorstep trial. If your handloom garment requires slight fitting or a size change, our concierge coordinates free reverse pickup and immediate replacement.
            </p>

            <button
              type="button"
              onClick={() => setIsRequestingExchange(true)}
              style={{
                width: "100%",
                background: "#ffffff",
                color: "#be123c",
                border: "1.5px solid #be123c",
                padding: "0.85rem",
                borderRadius: "12px",
                fontSize: "0.825rem",
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.2s ease",
              }}
            >
              <FaUndo /> Request 7-Day Doorstep Trial Exchange
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: Edit Bespoke Measurements                                        */}
      {/* ========================================================================= */}
      {isEditingMetrics && (
        <div className="fsh-modal-overlay">
          <div className="fsh-modal-card">
            <div className="fsh-modal-header">
              <h3>Bespoke Sizing Profile</h3>
              <button
                type="button"
                className="fsh-modal-close"
                onClick={() => setIsEditingMetrics(false)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveMetrics}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="fsh-modal-field">
                  <label>Bust Circumference</label>
                  <input
                    type="text"
                    value={tempMetrics.bust}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, bust: e.target.value })}
                    placeholder="e.g. 36 in"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Waist</label>
                  <input
                    type="text"
                    value={tempMetrics.waist}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, waist: e.target.value })}
                    placeholder="e.g. 30 in"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Hips</label>
                  <input
                    type="text"
                    value={tempMetrics.hips}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, hips: e.target.value })}
                    placeholder="e.g. 38 in"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Height</label>
                  <input
                    type="text"
                    value={tempMetrics.height}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, height: e.target.value })}
                    placeholder="e.g. 5'6&quot;"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Shoulder Width</label>
                  <input
                    type="text"
                    value={tempMetrics.shoulder}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, shoulder: e.target.value })}
                    placeholder="e.g. 15 in"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Trouser Inseam</label>
                  <input
                    type="text"
                    value={tempMetrics.inseam}
                    onChange={(e) => setTempMetrics({ ...tempMetrics, inseam: e.target.value })}
                    placeholder="e.g. 38 in"
                    required
                  />
                </div>
              </div>

              <div className="fsh-modal-footer">
                <button
                  type="button"
                  className="fsh-modal-cancel-btn"
                  onClick={() => setIsEditingMetrics(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="fsh-modal-save-btn">
                  Save Measurements
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: Add or Edit Customer Address                                     */}
      {/* ========================================================================= */}
      {isAddressModalOpen && (
        <div className="fsh-modal-overlay">
          <div className="fsh-modal-card" style={{ maxWidth: "620px" }}>
            <div className="fsh-modal-header">
              <h3>{editingAddressId ? "Edit Delivery Address" : "Add New Delivery Address"}</h3>
              <button
                type="button"
                className="fsh-modal-close"
                onClick={() => setIsAddressModalOpen(false)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveAddress}>
              {/* Address Tag Selector: Home / Office / Other */}
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>
                  Address Type Tag
                </label>
                <div className="fsh-tag-selector">
                  <button
                    type="button"
                    className={`fsh-tag-btn ${addressForm.locationTypeTag === "HOME" ? "active" : ""}`}
                    onClick={() => setAddressForm({ ...addressForm, locationTypeTag: "HOME" })}
                  >
                    <FaHome /> Home
                  </button>
                  <button
                    type="button"
                    className={`fsh-tag-btn ${addressForm.locationTypeTag === "OFFICE" ? "active" : ""}`}
                    onClick={() => setAddressForm({ ...addressForm, locationTypeTag: "OFFICE" })}
                  >
                    <FaBriefcase /> Office
                  </button>
                  <button
                    type="button"
                    className={`fsh-tag-btn ${addressForm.locationTypeTag === "OTHER" ? "active" : ""}`}
                    onClick={() => setAddressForm({ ...addressForm, locationTypeTag: "OTHER" })}
                  >
                    <FaBuilding /> Other
                  </button>
                </div>
              </div>

              {/* Recipient Name and Phone */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="fsh-modal-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    value={addressForm.fullName}
                    onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                    placeholder="e.g. Aanya Sharma"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>10-Digit Mobile Number *</label>
                  <input
                    type="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </div>
              </div>

              {/* Pincode & Locality */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "1rem" }}>
                <div className="fsh-modal-field">
                  <label>Pincode *</label>
                  <input
                    type="text"
                    value={addressForm.pincode}
                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                    placeholder="e.g. 560001"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Locality / Area / Sector *</label>
                  <input
                    type="text"
                    value={addressForm.locality}
                    onChange={(e) => setAddressForm({ ...addressForm, locality: e.target.value })}
                    placeholder="e.g. Indiranagar 100ft Road"
                    required
                  />
                </div>
              </div>

              {/* Flat / Street Address */}
              <div className="fsh-modal-field">
                <label>Flat, House No., Building, Apartment, Street *</label>
                <input
                  type="text"
                  value={addressForm.addressLine1}
                  onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}
                  placeholder="e.g. Apt 12B, The Oberoi Residences"
                  required
                />
              </div>

              {/* City and State */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="fsh-modal-field">
                  <label>City / District *</label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    placeholder="e.g. Bengaluru"
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>State *</label>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    placeholder="e.g. Karnataka"
                    required
                  />
                </div>
              </div>

              {/* Landmark & Alternate Contact */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="fsh-modal-field">
                  <label>Landmark (Optional)</label>
                  <input
                    type="text"
                    value={addressForm.landmark}
                    onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                    placeholder="e.g. Near Metro Pillar 140"
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Alternate Phone (Optional)</label>
                  <input
                    type="tel"
                    value={addressForm.alternatePhone}
                    onChange={(e) => setAddressForm({ ...addressForm, alternatePhone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                    placeholder="e.g. 9876543211"
                  />
                </div>
              </div>

              {/* Default Address Checkbox */}
              <label className="fsh-default-checkbox-row">
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                />
                <span>Set this as my default delivery address</span>
              </label>

              <div className="fsh-modal-footer">
                <button
                  type="button"
                  className="fsh-modal-cancel-btn"
                  onClick={() => setIsAddressModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="fsh-modal-save-btn">
                  {editingAddressId ? "Update Address" : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: Book Personal Stylist Consultation                               */}
      {/* ========================================================================= */}
      {isBookingStylist && (
        <div className="fsh-modal-overlay">
          <div className="fsh-modal-card">
            <div className="fsh-modal-header">
              <h3>Private Atelier Styling Session</h3>
              <button
                type="button"
                className="fsh-modal-close"
                onClick={() => setIsBookingStylist(false)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleConfirmStylist}>
              <div className="fsh-modal-field">
                <label>Select Flagship Boutique</label>
                <select
                  value={stylistForm.boutique}
                  onChange={(e) => setStylistForm({ ...stylistForm, boutique: e.target.value })}
                >
                  <option value="Bengaluru: 100ft Road, Indiranagar">Bengaluru: 100ft Road, Indiranagar</option>
                  <option value="Mumbai: Linking Road, Bandra West">Mumbai: Linking Road, Bandra West</option>
                  <option value="New Delhi: Khan Market, Central">New Delhi: Khan Market, Central</option>
                  <option value="Hyderabad: Road No. 36, Jubilee Hills">Hyderabad: Road No. 36, Jubilee Hills</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="fsh-modal-field">
                  <label>Preferred Date</label>
                  <input
                    type="date"
                    value={stylistForm.date}
                    onChange={(e) => setStylistForm({ ...stylistForm, date: e.target.value })}
                    required
                  />
                </div>

                <div className="fsh-modal-field">
                  <label>Time Slot</label>
                  <select
                    value={stylistForm.timeSlot}
                    onChange={(e) => setStylistForm({ ...stylistForm, timeSlot: e.target.value })}
                  >
                    <option value="11:30 AM - 1:00 PM">11:30 AM - 1:00 PM</option>
                    <option value="2:00 PM - 3:30 PM">2:00 PM - 3:30 PM</option>
                    <option value="4:00 PM - 5:30 PM">4:00 PM - 5:30 PM (VIP)</option>
                    <option value="6:00 PM - 7:30 PM">6:00 PM - 7:30 PM</option>
                  </select>
                </div>
              </div>

              <div className="fsh-modal-field">
                <label>Occasion / Wardrobe Need</label>
                <input
                  type="text"
                  value={stylistForm.occasion}
                  onChange={(e) => setStylistForm({ ...stylistForm, occasion: e.target.value })}
                  placeholder="e.g. Sister's Sangeet, Festive Gala"
                  required
                />
              </div>

              <div className="fsh-modal-field">
                <label>Notes for Senior Stylist</label>
                <textarea
                  rows={3}
                  value={stylistForm.notes}
                  onChange={(e) => setStylistForm({ ...stylistForm, notes: e.target.value })}
                  placeholder="Tell us about colors, embroidery preferences, or body silhouettes you love..."
                />
              </div>

              <div className="fsh-modal-footer">
                <button
                  type="button"
                  className="fsh-modal-cancel-btn"
                  onClick={() => setIsBookingStylist(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="fsh-modal-save-btn">
                  Confirm Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: 7-Day Doorstep Trial & Exchange                                 */}
      {/* ========================================================================= */}
      {isRequestingExchange && (
        <div className="fsh-modal-overlay">
          <div className="fsh-modal-card">
            <div className="fsh-modal-header">
              <h3>7-Day Doorstep Trial Exchange</h3>
              <button
                type="button"
                className="fsh-modal-close"
                onClick={() => setIsRequestingExchange(false)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleConfirmExchange}>
              <div className="fsh-modal-field">
                <label>Selected Ensemble</label>
                <input
                  type="text"
                  value={exchangeForm.garment}
                  disabled
                  style={{ background: "#f8fafc", color: "#64748b" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "1rem" }}>
                <div className="fsh-modal-field">
                  <label>Exchange Reason</label>
                  <select
                    value={exchangeForm.reason}
                    onChange={(e) => setExchangeForm({ ...exchangeForm, reason: e.target.value })}
                  >
                    <option value="Size adjustment required">Size adjustment required</option>
                    <option value="Prefer different silhouette">Prefer different silhouette</option>
                    <option value="Sleeve/Inseam tailoring request">Sleeve/Inseam tailoring request</option>
                    <option value="Color nuance exchange">Color nuance exchange</option>
                  </select>
                </div>

                <div className="fsh-modal-field">
                  <label>Desired Replacement Size</label>
                  <select
                    value={exchangeForm.targetSize}
                    onChange={(e) => setExchangeForm({ ...exchangeForm, targetSize: e.target.value })}
                  >
                    <option value="S (36 in)">S (36 in)</option>
                    <option value="M (38 in)">M (38 in)</option>
                    <option value="L (40 in)">L (40 in)</option>
                    <option value="XL (42 in)">XL (42 in)</option>
                    <option value="2XL (44 in)">2XL (44 in)</option>
                  </select>
                </div>
              </div>

              <div className="fsh-modal-field">
                <label>Courier Pickup &amp; Doorstep Trial Address</label>
                <textarea
                  rows={2}
                  value={exchangeForm.pickupAddress}
                  onChange={(e) => setExchangeForm({ ...exchangeForm, pickupAddress: e.target.value })}
                  required
                />
              </div>

              <div className="fsh-modal-footer">
                <button
                  type="button"
                  className="fsh-modal-cancel-btn"
                  onClick={() => setIsRequestingExchange(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="fsh-modal-save-btn">
                  Schedule BlueDart Courier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FashorProfile;
