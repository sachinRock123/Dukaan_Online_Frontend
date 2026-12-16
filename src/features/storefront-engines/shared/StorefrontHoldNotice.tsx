import React from "react";
import { useNavigate } from "react-router-dom";
import { Tenant } from "../../../Types/Interface/ITenant";
import { FaPauseCircle, FaLock, FaStore, FaSignInAlt } from "react-icons/fa";

interface StorefrontHoldNoticeProps {
  tenant: Tenant | null;
}

export const StorefrontHoldNotice: React.FC<StorefrontHoldNoticeProps> = ({ tenant }) => {
  const navigate = useNavigate();

  const storeName = tenant?.storeName || "This Store";
  const reason =
    tenant?.suspensionReason ||
    "This storefront is undergoing scheduled administrative review or subscription billing settlement.";

  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "3rem 1.5rem",
        background: "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)",
      }}
    >
      <div
        style={{
          maxWidth: "580px",
          width: "100%",
          background: "#ffffff",
          borderRadius: "16px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)",
          padding: "2.5rem 2rem",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "#fffbeb",
            border: "2px solid #fde68a",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#d97706",
            fontSize: "1.75rem",
            marginBottom: "1.25rem",
          }}
        >
          <FaPauseCircle />
        </div>

        <div
          style={{
            display: "inline-block",
            background: "#fef3c7",
            color: "#92400e",
            fontSize: "0.75rem",
            fontWeight: 700,
            padding: "4px 12px",
            borderRadius: "9999px",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            marginBottom: "0.75rem",
          }}
        >
          HTTP 503 &bull; Storefront Temporarily On Hold
        </div>

        <h1
          style={{
            fontSize: "1.65rem",
            fontWeight: 800,
            color: "#0f172a",
            margin: "0 0 0.75rem 0",
          }}
        >
          {storeName} Is Currently Unavailable
        </h1>

        <p
          style={{
            fontSize: "0.95rem",
            color: "#64748b",
            lineHeight: 1.6,
            margin: "0 0 1.5rem 0",
          }}
        >
          Customer shopping, active cart additions, and order placements are temporarily paused.
        </p>

        {/* Reason Box */}
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "10px",
            padding: "1rem 1.25rem",
            textAlign: "left",
            marginBottom: "1.75rem",
          }}
        >
          <div
            style={{
              fontSize: "0.8rem",
              fontWeight: 700,
              color: "#92400e",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              marginBottom: "0.35rem",
            }}
          >
            Administrative Status Notice
          </div>
          <div style={{ fontSize: "0.875rem", color: "#78350f", lineHeight: 1.5 }}>
            {reason}
          </div>
          {tenant?.suspendedAt && (
            <div style={{ fontSize: "0.75rem", color: "#b45309", marginTop: "0.5rem" }}>
              Hold initiated: {new Date(tenant.suspendedAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          )}
        </div>

        {/* Merchant Callout */}
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "10px",
            padding: "1rem 1.25rem",
            fontSize: "0.85rem",
            color: "#475569",
            lineHeight: 1.5,
            marginBottom: "2rem",
            textAlign: "left",
          }}
        >
          <strong style={{ color: "#0f172a", display: "flex", alignItems: "center", gap: "6px" }}>
            <FaLock size={12} style={{ color: "#0d9488" }} /> Store Owner & Merchant Access
          </strong>
          <span style={{ display: "block", marginTop: "4px" }}>
            Store administrators retain full portal access. You may log in to review platform invoices, payment statements, and settle outstanding requirements to reactivate your public storefront.
          </span>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => navigate("/")}
            style={{
              padding: "0.65rem 1.25rem",
              borderRadius: "8px",
              background: "#ffffff",
              color: "#0f172a",
              border: "1px solid #cbd5e1",
              fontSize: "0.875rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <FaStore size={13} />
            <span>Platform Portal</span>
          </button>
          <button
            onClick={() => navigate("/admin/login")}
            style={{
              padding: "0.65rem 1.25rem",
              borderRadius: "8px",
              background: "#0f172a",
              color: "#ffffff",
              border: "none",
              fontSize: "0.875rem",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <FaSignInAlt size={13} />
            <span>Merchant / Admin Login</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StorefrontHoldNotice;
