import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import {
  FaCheckCircle,
  FaShippingFast,
  FaFileInvoice,
  FaPrint,
  FaTimes,
  FaCrown,
  FaTruck,
  FaMapMarkerAlt,
} from "react-icons/fa";
import "./FashorOrderTracking.css";

export const FashorOrderTracking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;
  const brandName = tenant?.storeName || (currentSlug === "style-thread" ? "StyleThread" : "Fashor");

  // Find order in local storage or create high-fidelity demo
  const [order] = useState(() => {
    try {
      const saved = localStorage.getItem(`fashor_orders_${currentSlug}`);
      if (saved) {
        const list = JSON.parse(saved);
        if (Array.isArray(list) && list.length > 0) {
          const matched = list.find((o: any) => o.orderId === id || String(o.orderId) === id);
          if (matched) return matched;
          return list[0];
        }
      }
    } catch {}

    return {
      orderId: id || "FSH-884102",
      paymentId: "pay_rzp_live884102",
      date: "14 Nov 2026, 04:30 PM",
      total: 3499,
      subtotal: 3499,
      discount: 0,
      status: "In Atelier (Quality & Zari Inspection)",
      carrier: "BlueDart Air Express",
      trackingId: "BD-884102IN",
      shippingAddress: "Apt 12B, The Oberoi Residences, 100ft Road, Bengaluru, Karnataka - 560001 (HOME)",
      paymentMethod: "Razorpay Secure Gateway (Prepaid)",
      items: [
        {
          id: 501,
          productId: 501,
          title: "Handcrafted Zardozi Banarasi Anarkali Set",
          fabric: "Pure Chanderi Silk with Organza Dupatta",
          size: "M",
          price: 2499,
          quantity: 1,
          imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&q=80",
        },
        {
          id: 902,
          productId: 902,
          title: "Artisanal Kundan Choker & Jhumka Set",
          fabric: "24K Gold Plated with Emerald Drops",
          size: "Free Size",
          price: 1000,
          quantity: 1,
          imageUrl: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=400&q=80",
        },
      ],
    };
  });

  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Craftsmanship Milestones
  const milestones = [
    {
      title: "Order Confirmed & Payment Verified",
      subtitle: `Verified via ${order.paymentMethod}`,
      date: "14 Nov 2026, 04:30 PM",
      state: "completed",
      icon: <FaCheckCircle />,
    },
    {
      title: "Pure Fabric Selection & Cutting",
      subtitle: "Pure Chanderi Silk fabric cut according to size specs",
      date: "14 Nov 2026, 06:15 PM",
      state: "completed",
      icon: <FaCheckCircle />,
    },
    {
      title: "Zari & Needlework Craftsmanship",
      subtitle: "Master embroiderer applied handloom gold zari borders",
      date: "15 Nov 2026, 11:00 AM",
      state: "completed",
      icon: <FaCheckCircle />,
    },
    {
      title: "Quality & Zari Inspection",
      subtitle: "Senior Atelier Quality Director inspecting stitch density",
      date: "In Progress Now",
      state: "active",
      icon: <FaCrown />,
    },
    {
      title: "Dispatched via BlueDart Air",
      subtitle: `Air AWB: ${order.trackingId}`,
      date: "Expected Tomorrow, 10:00 AM",
      state: "pending",
      icon: <FaTruck />,
    },
    {
      title: "Delivered to Customer Doorstep",
      subtitle: "Complimentary signature presentation packaging",
      date: "Expected 17 Nov 2026",
      state: "pending",
      icon: <FaShippingFast />,
    },
  ];

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="fsh-tracking-page">
      {/* 1. Breadcrumbs */}
      <nav className="fsh-tracking-breadcrumbs" aria-label="Breadcrumb">
        <Link to={storePrefix}>Home</Link>
        <span>/</span>
        <Link to={`${storePrefix}/profile`}>Atelier Profile</Link>
        <span>/</span>
        <span style={{ color: "#0f172a", fontWeight: 700 }}>Order Tracking #{order.orderId}</span>
      </nav>

      {/* 2. Top Header Strip */}
      <div className="fsh-tracking-header">
        <div>
          <span className="fsh-tracking-badge">LIVE ATELIER TRACKING</span>
          <h1 className="fsh-tracking-title">Couture Order #{order.orderId}</h1>
          <p className="fsh-tracking-subtitle">
            Placed on {order.date} • Current Status: <strong style={{ color: "#881337" }}>{order.status}</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="fsh-tracking-btn secondary"
            onClick={() => setInvoiceModalOpen(true)}
          >
            <FaFileInvoice /> View GST Tax Invoice
          </button>
          <button
            type="button"
            className="fsh-tracking-btn primary"
            onClick={() => {
              showToast("info", `Tracking reference ${order.trackingId} opened with BlueDart Express.`);
            }}
          >
            <FaTruck /> Track with BlueDart
          </button>
        </div>
      </div>

      {/* 3. Main Grid */}
      <div className="fsh-tracking-grid">
        {/* Left Column: 6-Stage Craftsmanship Stepper */}
        <div className="fsh-tracking-card">
          <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", textTransform: "uppercase", marginBottom: "1.5rem" }}>
            Atelier Milestone Progression
          </h2>

          <div className="fsh-stepper-container">
            {milestones.map((m, idx) => (
              <div key={idx} className={`fsh-stepper-item ${m.state}`}>
                <div className="fsh-stepper-icon-box">{m.icon}</div>
                <div className="fsh-stepper-content">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <strong style={{ fontSize: "0.95rem", color: "#0f172a" }}>{m.title}</strong>
                    <span style={{ fontSize: "0.75rem", color: m.state === "active" ? "#be123c" : "#64748b", fontWeight: 700 }}>
                      {m.date}
                    </span>
                  </div>
                  <p style={{ margin: "4px 0 0 0", fontSize: "0.825rem", color: "#64748b", lineHeight: 1.4 }}>
                    {m.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Order Items & Delivery Details */}
        <div>
          {/* Garments in this Order */}
          <div className="fsh-tracking-card">
            <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", textTransform: "uppercase", margin: "0 0 1rem 0" }}>
              Garments in Atelier ({order.items.length})
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {order.items.map((it: any, idx: number) => (
                <div key={idx} style={{ display: "flex", gap: "1rem", alignItems: "center", borderBottom: idx < order.items.length - 1 ? "1px solid #f1f5f9" : "none", paddingBottom: "1rem" }}>
                  <img
                    src={it.imageUrl}
                    alt={it.title}
                    style={{ width: "65px", height: "80px", objectFit: "cover", borderRadius: "8px", background: "#f8fafc" }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#881337", textTransform: "uppercase" }}>
                      {it.fabric}
                    </div>
                    <strong style={{ fontSize: "0.9rem", color: "#0f172a", display: "block" }}>
                      {it.title}
                    </strong>
                    <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: 2 }}>
                      Size: <strong>{it.size}</strong> • Qty: <strong>{it.quantity}</strong>
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>
                    ₹{it.price * (it.quantity || 1)}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ borderTop: "2px solid #0f172a", paddingTop: "0.75rem", marginTop: "1rem", display: "flex", justifyContent: "space-between", fontWeight: 900 }}>
              <span>Total Paid Amount</span>
              <span style={{ color: "#881337", fontSize: "1.1rem" }}>₹{order.total}</span>
            </div>
          </div>

          {/* Delivery & Carrier Info */}
          <div className="fsh-tracking-card" style={{ marginTop: "1.5rem" }}>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a", textTransform: "uppercase", margin: "0 0 1rem 0", display: "flex", alignItems: "center", gap: 8 }}>
              <FaMapMarkerAlt style={{ color: "#881337" }} /> Destination &amp; Insured Shipping
            </h3>
            <p style={{ margin: "0 0 0.75rem 0", fontSize: "0.85rem", color: "#475569", lineHeight: 1.5 }}>
              {order.shippingAddress}
            </p>
            <div style={{ background: "#f8fafc", padding: "0.75rem 1rem", borderRadius: "10px", fontSize: "0.8rem", color: "#334155" }}>
              <div>Carrier: <strong>{order.carrier}</strong></div>
              <div>AWB Tracking Ref: <code style={{ color: "#881337", fontWeight: 800 }}>{order.trackingId}</code></div>
              <div style={{ marginTop: 4, color: "#166534", fontWeight: 700 }}>✓ Covered by {brandName} 100% Transit Insurance</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. GST Tax Invoice Modal */}
      {invoiceModalOpen && (
        <div className="fsh-invoice-modal-overlay" onClick={() => setInvoiceModalOpen(false)}>
          <div className="fsh-invoice-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="fsh-invoice-actions-strip">
              <button type="button" className="fsh-invoice-action-btn" onClick={handlePrintInvoice}>
                <FaPrint /> Print Official Tax Invoice
              </button>
              <button
                type="button"
                onClick={() => setInvoiceModalOpen(false)}
                style={{ background: "none", border: "none", fontSize: "1.3rem", color: "#64748b", cursor: "pointer" }}
              >
                <FaTimes />
              </button>
            </div>

            {/* Formal Tax Invoice Document */}
            <div className="fsh-invoice-sheet" id="fsh-printable-invoice">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #0f172a", paddingBottom: "1.25rem", marginBottom: "1.5rem" }}>
                <div>
                  <h2 style={{ fontSize: "1.6rem", fontWeight: 900, letterSpacing: "-0.02em", margin: "0 0 4px 0", color: "#0f172a" }}>
                    {brandName.toUpperCase()} ATELIER
                  </h2>
                  <div style={{ fontSize: "0.8rem", color: "#475569" }}>A Division of DukaanOnline Platforms Pvt. Ltd.</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>100ft Road, Indiranagar, Bengaluru, Karnataka - 560038</div>
                  <div style={{ fontSize: "0.75rem", color: "#0f172a", marginTop: 4 }}>
                    <strong>GSTIN:</strong> 29AAACD1234F1Z5 • <strong>PAN:</strong> AAACD1234F
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ background: "#0f172a", color: "#ffffff", padding: "4px 12px", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase" }}>
                    TAX INVOICE
                  </div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 800, color: "#0f172a", marginTop: "8px" }}>
                    Invoice No: INV-{order.orderId}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Date: {order.date}</div>
                </div>
              </div>

              {/* Bill to & Ship to */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "1.5rem", fontSize: "0.8rem" }}>
                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px" }}>
                  <strong style={{ color: "#0f172a", textTransform: "uppercase", fontSize: "0.75rem", display: "block", marginBottom: 4 }}>
                    BILLED &amp; SHIPPED TO:
                  </strong>
                  <div style={{ fontWeight: 700, color: "#0f172a" }}>Aanya Sharma (VIP Connoisseur)</div>
                  <div style={{ color: "#475569", lineHeight: 1.4 }}>{order.shippingAddress}</div>
                  <div style={{ color: "#64748b", marginTop: 4 }}>State Code: 29 (Karnataka)</div>
                </div>

                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px" }}>
                  <strong style={{ color: "#0f172a", textTransform: "uppercase", fontSize: "0.75rem", display: "block", marginBottom: 4 }}>
                    PAYMENT &amp; CARRIER SPECIFICATION:
                  </strong>
                  <div>Payment Mode: <strong>{order.paymentMethod}</strong></div>
                  <div>Payment Reference: <code>{order.paymentId}</code></div>
                  <div>Insured Carrier: <strong>{order.carrier}</strong></div>
                  <div>Tracking AWB: <strong>{order.trackingId}</strong></div>
                </div>
              </div>

              {/* Items Table with HSN & Taxes */}
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem", marginBottom: "1.5rem" }}>
                <thead>
                  <tr style={{ background: "#0f172a", color: "#ffffff", textAlign: "left" }}>
                    <th style={{ padding: "8px 10px" }}>Item Description</th>
                    <th style={{ padding: "8px 10px" }}>HSN</th>
                    <th style={{ padding: "8px 10px" }}>Qty</th>
                    <th style={{ padding: "8px 10px" }}>Gross Rate</th>
                    <th style={{ padding: "8px 10px" }}>CGST (6%)</th>
                    <th style={{ padding: "8px 10px" }}>SGST (6%)</th>
                    <th style={{ padding: "8px 10px", textAlign: "right" }}>Amount (INR)</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((it: any, idx: number) => {
                    const gross = it.price * it.quantity;
                    const taxVal = Math.round(gross * 0.06);
                    return (
                      <tr key={idx} style={{ borderBottom: "1px solid #e2e8f0" }}>
                        <td style={{ padding: "10px" }}>
                          <strong>{it.title}</strong>
                          <div style={{ fontSize: "0.7rem", color: "#64748b" }}>{it.fabric} (Size: {it.size})</div>
                        </td>
                        <td style={{ padding: "10px" }}>6204</td>
                        <td style={{ padding: "10px" }}>{it.quantity}</td>
                        <td style={{ padding: "10px" }}>₹{it.price}</td>
                        <td style={{ padding: "10px" }}>₹{taxVal}</td>
                        <td style={{ padding: "10px" }}>₹{taxVal}</td>
                        <td style={{ padding: "10px", textAlign: "right", fontWeight: 800 }}>₹{gross}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Total & Signature */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "1rem" }}>
                <div style={{ fontSize: "0.75rem", color: "#64748b", maxWidth: "340px", lineHeight: 1.4 }}>
                  This is a computer generated invoice and does not require physical signature under Section 31 of CGST Act, 2017.
                </div>
                <div style={{ minWidth: "240px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "0.85rem", color: "#475569" }}>
                    <span>Subtotal:</span>
                    <span>₹{order.subtotal}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "0.85rem", color: "#16a34a" }}>
                    <span>Discount:</span>
                    <span>-₹{order.discount}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", fontSize: "0.85rem", color: "#475569" }}>
                    <span>Express Shipping:</span>
                    <span style={{ color: "#16a34a", fontWeight: 700 }}>FREE</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #0f172a", paddingTop: "8px", marginTop: "4px", fontSize: "1.1rem", fontWeight: 900, color: "#881337" }}>
                    <span>Invoice Grand Total:</span>
                    <span>₹{order.total}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FashorOrderTracking;
