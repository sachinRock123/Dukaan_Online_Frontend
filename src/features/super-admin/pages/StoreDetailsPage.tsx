import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import "./SuperAdminPages.css";
import {
  getAllTenants,
  getCurrentTenant,
  updateCurrentTenantSettings,
  getTenantMemberships,
  assignTenantRole,
  revokeTenantRole,
  getTenantAuditLogs,
  getEligibleAdmins,
  setTenantHoldStatus,
  verifyCustomDomain,
} from "../../../Services/tenantService";
import {
  Tenant,
  TenantMembership,
  TenantAuditLogDto,
  EligibleAdminDto,
  UpdateTenantSettingsRequest,
  TenantStatus,
  IndustryType,
} from "../../../Types/Interface/ITenant";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import {
  FaArrowLeft,
  FaPalette,
  FaUsersCog,
  FaHistory,
  FaSave,
  FaExternalLinkAlt,
  FaUserPlus,
  FaTrash,
  FaSpinner,
  FaTimes,
  FaCheck,
  FaPauseCircle,
  FaPlayCircle,
  FaExclamationTriangle,
  FaGlobe,
  FaCheckCircle,
} from "react-icons/fa";

export const StoreDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [memberships, setMemberships] = useState<TenantMembership[]>([]);
  const [auditLogs, setAuditLogs] = useState<TenantAuditLogDto[]>([]);
  const [admins, setAdmins] = useState<EligibleAdminDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);

  // Settings form
  const [branding, setBranding] = useState<UpdateTenantSettingsRequest>({
    primaryColor: "#0f766e",
    accentColor: "#ea580c",
    supportEmail: "",
    supportPhone: "",
    heroTitle: "",
    heroSubtitle: "",
  });
  const [customDomain, setCustomDomain] = useState<string>("");
  const [verifyingDomain, setVerifyingDomain] = useState<boolean>(false);

  // Assign Role Modal
  const [showAssignModal, setShowAssignModal] = useState<boolean>(false);
  const [assignData, setAssignData] = useState({ email: "", role: "StoreAdmin" });
  const [assigning, setAssigning] = useState<boolean>(false);

  // Hold / Reactivate Modal
  const [showHoldModal, setShowHoldModal] = useState<boolean>(false);
  const [holdAction, setHoldAction] = useState<"hold" | "reactivate">("hold");
  const [holdReason, setHoldReason] = useState<string>("Overdue Platform Subscription Invoice");
  const [holdNotes, setHoldNotes] = useState<string>("");
  const [submittingHold, setSubmittingHold] = useState<boolean>(false);

  const { showToast } = useToast();

  const loadStoreData = async () => {
    try {
      setLoading(true);
      const all = await getAllTenants();
      const target = all.find((t) => String(t.tenantId) === id);
      if (!target) {
        showToast("error", "Store not found.");
        navigate("/super-admin/stores");
        return;
      }
      setTenant(target);
      setCustomDomain(target.customDomain || "");

      // Load full settings for this tenant
      try {
        const fullTenant = await getCurrentTenant(target.slug);
        setBranding({
          storeName: fullTenant.storeName || target.storeName || "",
          logoUrl: fullTenant.settings?.logoUrl || "",
          faviconUrl: fullTenant.settings?.faviconUrl || "",
          primaryColor: fullTenant.settings?.primaryColor || "#0f766e",
          accentColor: fullTenant.settings?.accentColor || "#ea580c",
          supportEmail: fullTenant.settings?.supportEmail || "",
          supportPhone: fullTenant.settings?.supportPhone || "",
          heroTitle: fullTenant.settings?.heroTitle || "",
          heroSubtitle: fullTenant.settings?.heroSubtitle || "",
        });
      } catch {
        // Fallback to basic tenant props
        setBranding({
          storeName: target.storeName || "",
          primaryColor: "#0f766e",
          accentColor: "#ea580c",
        });
      }

      // Load memberships, audit logs, and eligible admins
      const [mList, logs, eligible] = await Promise.all([
        getTenantMemberships(target.tenantId).catch(() => []),
        getTenantAuditLogs(target.tenantId).catch(() => ({ items: [] })),
        getEligibleAdmins().catch(() => []),
      ]);

      setMemberships(Array.isArray(mList) ? mList : []);
      setAuditLogs(Array.isArray(logs) ? logs : ((logs as any)?.items || []));
      setAdmins(Array.isArray(eligible) ? eligible : []);
    } catch (err: any) {
      showToast("error", "Failed to load store details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStoreData();
  }, [id]);

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenant) return;
    try {
      setSavingSettings(true);
      await updateCurrentTenantSettings(branding, tenant.slug);
      showToast("success", "Store settings and branding updated successfully!");
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to update store settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenant || !assignData.email) return;
    try {
      setAssigning(true);
      await assignTenantRole(tenant.tenantId, {
        email: assignData.email,
        role: assignData.role,
      });
      showToast("success", `Role ${assignData.role} assigned to ${assignData.email}.`);
      setShowAssignModal(false);
      setAssignData({ email: "", role: "StoreAdmin" });
      const mList = await getTenantMemberships(tenant.tenantId);
      setMemberships(mList);
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to assign role.");
    } finally {
      setAssigning(false);
    }
  };

  const handleRevokeRole = async (email: string, role: string) => {
    if (!tenant) return;
    if (!window.confirm(`Revoke ${role} access from ${email}?`)) return;
    try {
      await revokeTenantRole(tenant.tenantId, { email, role });
      showToast("success", `Revoked ${role} role from ${email}.`);
      const mList = await getTenantMemberships(tenant.tenantId);
      setMemberships(mList);
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to revoke role.");
    }
  };

  const handleVerifyCustomDomain = async () => {
    if (!tenant) return;
    if (!customDomain.trim()) {
      showToast("warning", "Please provide a custom domain to verify.");
      return;
    }
    try {
      setVerifyingDomain(true);
      const updated = await verifyCustomDomain(tenant.tenantId, customDomain.trim());
      setTenant(updated);
      showToast(
        updated.isCnameVerified ? "success" : "warning",
        updated.dnsVerificationDetails || "Domain verification check complete."
      );
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to verify custom domain.");
    } finally {
      setVerifyingDomain(false);
    }
  };

  const openHoldModal = (action: "hold" | "reactivate") => {
    setHoldAction(action);
    setHoldReason(
      action === "hold" ? "Overdue Platform Subscription Invoice" : "Account audit cleared and active billing restored"
    );
    setHoldNotes("");
    setShowHoldModal(true);
  };

  const handleConfirmHoldToggle = async () => {
    if (!tenant) return;
    if (holdAction === "hold" && !holdReason.trim()) {
      showToast("error", "A mandatory hold reason must be provided.");
      return;
    }

    try {
      setSubmittingHold(true);
      await setTenantHoldStatus(tenant.tenantId, {
        putOnHold: holdAction === "hold",
        reason: holdReason.trim(),
        notes: holdNotes.trim() || undefined,
      });

      showToast(
        "success",
        holdAction === "hold"
          ? `Store "${tenant.storeName}" placed ON HOLD. Storefront 503 active.`
          : `Store "${tenant.storeName}" reactivated successfully!`
      );
      setShowHoldModal(false);
      await loadStoreData();
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to update store status.");
    } finally {
      setSubmittingHold(false);
    }
  };

  if (loading || !tenant) {
    return (
      <div style={{ textAlign: "center", padding: "4rem" }}>
        <FaSpinner className="fa-spin" size={32} style={{ color: "#0d9488" }} />
        <p style={{ color: "#64748b", marginTop: "1rem" }}>Loading store details...</p>
      </div>
    );
  }

  return (
    <div className="sa-page-container">
      {/* Header */}
      <div className="sa-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link to="/super-admin/stores" className="btn-sa-secondary btn-sa-sm">
            <FaArrowLeft />
            <span>Store Directory</span>
          </Link>
          <div className="sa-page-title-group" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {branding.logoUrl && (
              <img
                src={branding.logoUrl}
                alt={branding.storeName || tenant.storeName}
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "8px",
                  objectFit: "contain",
                  background: "#ffffff",
                  padding: "3px",
                  border: "1px solid #cbd5e1",
                  flexShrink: 0,
                }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
            )}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <h1>{branding.storeName || tenant.storeName}</h1>
                {tenant.industryType === IndustryType.KiranaGrocery ? (
                <span className="sa-badge" style={{ background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" }}>
                  FreshMart (Kirana)
                </span>
              ) : tenant.industryType === IndustryType.FoodRestaurant ? (
                <span className="sa-badge" style={{ background: "#fff7ed", color: "#9a3412", border: "1px solid #fed7aa" }}>
                  FOODLY (Restaurant)
                </span>
              ) : (
                <span className="sa-badge" style={{ background: "#f5f3ff", color: "#5b21b6", border: "1px solid #ddd6fe" }}>
                  FASHOR (Clothing)
                </span>
              )}
              {tenant.status === TenantStatus.OnHold ? (
                <span className="sa-badge status-rejected" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <FaExclamationTriangle size={10} /> ON HOLD (503)
                </span>
              ) : tenant.status === TenantStatus.Active ? (
                <span className="sa-badge status-approved">
                  <FaCheck size={10} /> ACTIVE
                </span>
              ) : (
                <span className="sa-badge status-draft">INACTIVE</span>
              )}
            </div>
            <p>
              Tenant ID #{tenant.tenantId} &bull; Slug: <code>/{tenant.slug}</code>
            </p>
          </div>
        </div>
      </div>
      <div className="sa-header-actions">
          {tenant.status === TenantStatus.OnHold ? (
            <button
              className="btn-sa-primary"
              style={{ background: "#059669", borderColor: "#059669" }}
              onClick={() => openHoldModal("reactivate")}
            >
              <FaPlayCircle />
              <span>Reactivate Store</span>
            </button>
          ) : (
            <button
              className="btn-sa-secondary"
              style={{ color: "#d97706", borderColor: "#fde68a", background: "#fffbeb" }}
              onClick={() => openHoldModal("hold")}
            >
              <FaPauseCircle />
              <span>Put on Hold</span>
            </button>
          )}
          <a
            href={`/store/${tenant.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sa-secondary"
          >
            <FaExternalLinkAlt size={11} />
            <span>View Live Storefront</span>
          </a>
        </div>
      </div>

      {/* Website Hold Alert Banner */}
      {tenant.status === TenantStatus.OnHold && (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "12px",
            padding: "16px 20px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "flex-start",
            gap: "14px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
          }}
        >
          <FaExclamationTriangle size={24} style={{ color: "#d97706", flexShrink: 0, marginTop: "2px" }} />
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: "0 0 4px 0", color: "#92400e", fontSize: "1rem", fontWeight: 700 }}>
              Website Currently On Hold
            </h3>
            <p style={{ margin: "0 0 6px 0", color: "#78350f", fontSize: "0.875rem" }}>
              <strong>Reason:</strong> {tenant.suspensionReason || "Administrative hold applied by Super Admin."}
              {tenant.suspendedAt && (
                <span> &bull; <strong>Initiated:</strong> {new Date(tenant.suspendedAt).toLocaleString()}</span>
              )}
            </p>
            <p style={{ margin: 0, color: "#92400e", fontSize: "0.8125rem", lineHeight: 1.5 }}>
              The customer storefront currently displays an HTTP 503 "Temporarily Unavailable" maintenance page, and new order placement is blocked. 
              <strong> The seller maintains dashboard access</strong> to review invoices and resolve billing or compliance matters.
            </p>
          </div>
          <button
            className="btn-sa-primary btn-sa-sm"
            style={{ background: "#059669", borderColor: "#059669", whiteSpace: "nowrap" }}
            onClick={() => openHoldModal("reactivate")}
          >
            <FaPlayCircle size={12} />
            <span>Reactivate Now</span>
          </button>
        </div>
      )}

      {/* Grid: Branding / Settings + Team Members */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "1.75rem" }}>
        {/* Branding & Store Settings Form */}
        <div className="sa-card">
          <div className="sa-card-header">
            <h2 className="sa-card-title">
              <FaPalette style={{ color: "#0d9488", marginRight: "0.5rem" }} />
              Store Branding & Settings
            </h2>
          </div>
          <form onSubmit={handleSaveBranding} className="sa-card-body" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Brand Storefront Name
                </label>
                <input
                  type="text"
                  value={branding.storeName || ""}
                  onChange={(e) => setBranding({ ...branding, storeName: e.target.value })}
                  style={{ width: "100%", padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.88rem" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Brand Logo URL
                </label>
                <input
                  type="text"
                  placeholder="https://... or /assets/brands/.../logo.png"
                  value={branding.logoUrl || ""}
                  onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
                  style={{ width: "100%", padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.88rem" }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Primary Color
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <input
                    type="color"
                    value={branding.primaryColor || "#0f766e"}
                    onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                    style={{ width: "42px", height: "42px", borderRadius: "8px", border: "1px solid #cbd5e1", cursor: "pointer" }}
                  />
                  <input
                    type="text"
                    value={branding.primaryColor || "#0f766e"}
                    onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                    style={{ flex: 1, padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontFamily: "monospace" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Accent Color
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <input
                    type="color"
                    value={branding.accentColor || "#ea580c"}
                    onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                    style={{ width: "42px", height: "42px", borderRadius: "8px", border: "1px solid #cbd5e1", cursor: "pointer" }}
                  />
                  <input
                    type="text"
                    value={branding.accentColor || "#ea580c"}
                    onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                    style={{ flex: 1, padding: "0.6rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.85rem", fontFamily: "monospace" }}
                  />
                </div>
              </div>
            </div>

            {/* Custom Domain & CNAME Verification Card */}
            <div style={{ background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 700, color: "#1e293b", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <FaGlobe style={{ color: "#2563eb" }} /> Custom Domain &amp; SSL Configuration
                </label>
                <span
                  className={`sa-badge ${
                    tenant.isCnameVerified
                      ? "badge-success"
                      : tenant.sslStatus === "Failed"
                      ? "badge-danger"
                      : "badge-warning"
                  }`}
                  style={{ fontSize: "0.75rem", padding: "2px 8px" }}
                >
                  {tenant.isCnameVerified
                    ? "✓ CNAME & SSL Active"
                    : tenant.sslStatus === "Failed"
                    ? "✕ DNS Lookup Failed"
                    : "⏳ Pending DNS Verification"}
                </span>
              </div>

              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
                <input
                  type="text"
                  placeholder="e.g. shop.urbanthreads.com"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  style={{ flex: 1, padding: "0.6rem", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "0.88rem" }}
                />
                <button
                  type="button"
                  className="sa-btn-secondary"
                  onClick={handleVerifyCustomDomain}
                  disabled={verifyingDomain}
                  style={{ padding: "0.5rem 0.85rem", fontSize: "0.82rem", whiteSpace: "nowrap" }}
                >
                  {verifyingDomain ? <FaSpinner className="fa-spin" /> : <FaCheckCircle />}
                  <span>{verifyingDomain ? "Checking DNS..." : "Verify DNS"}</span>
                </button>
              </div>

              <div style={{ fontSize: "0.78rem", color: "#64748b", background: "#ffffff", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px dashed #cbd5e1" }}>
                <span>CNAME Target: Point your domain to <code>{tenant.expectedCnameTarget || "domains.dukaanonline.com"}</code> with TTL 300.</span>
                {tenant.lastDnsCheckAt && (
                  <div style={{ marginTop: "0.25rem", color: "#475569" }}>
                    Last Checked: {new Date(tenant.lastDnsCheckAt).toLocaleString()}
                    {tenant.dnsVerificationDetails && (
                      <span style={{ display: "block", color: tenant.isCnameVerified ? "#059669" : "#dc2626", marginTop: "2px" }}>
                        {tenant.dnsVerificationDetails}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Support Email
                </label>
                <input
                  type="email"
                  value={branding.supportEmail || ""}
                  onChange={(e) => setBranding({ ...branding, supportEmail: e.target.value })}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Support Phone
                </label>
                <input
                  type="text"
                  value={branding.supportPhone || ""}
                  onChange={(e) => setBranding({ ...branding, supportPhone: e.target.value })}
                  style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-sa-primary"
              style={{ alignSelf: "flex-start", marginTop: "0.5rem" }}
              disabled={savingSettings}
            >
              {savingSettings ? <FaSpinner className="fa-spin" /> : <FaSave />}
              <span>Save Store Branding</span>
            </button>
          </form>
        </div>

        {/* Assigned Staff & Administrators */}
        <div className="sa-card">
          <div className="sa-card-header">
            <h2 className="sa-card-title">
              <FaUsersCog style={{ color: "#ea580c", marginRight: "0.5rem" }} />
              Assigned Staff ({memberships.length})
            </h2>
            <button
              className="btn-sa-primary btn-sa-sm"
              onClick={() => setShowAssignModal(true)}
            >
              <FaUserPlus size={11} />
              <span>Assign Staff</span>
            </button>
          </div>
          <div className="sa-table-responsive">
            <table className="sa-table">
              <thead>
                <tr>
                  <th>User Email</th>
                  <th>Role</th>
                  <th>Revoke</th>
                </tr>
              </thead>
              <tbody>
                {memberships.map((m) => (
                  <tr key={m.tenantUserMembershipId}>
                    <td>
                      <strong>{m.email}</strong>
                      {(m.firstName || m.lastName) && (
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                          {`${m.firstName || ""} ${m.lastName || ""}`.trim()}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="sa-badge info-required">{m.role}</span>
                    </td>
                    <td>
                      <button
                        className="btn-sa-secondary btn-sa-sm"
                        style={{ color: "#ef4444" }}
                        onClick={() => handleRevokeRole(m.email, m.role)}
                        title="Revoke Role"
                      >
                        <FaTrash size={10} />
                      </button>
                    </td>
                  </tr>
                ))}
                {memberships.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
                      No staff members directly assigned yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Store Audit Trail */}
      <div className="sa-card">
        <div className="sa-card-header">
          <h2 className="sa-card-title">
            <FaHistory style={{ color: "#64748b", marginRight: "0.5rem" }} />
            Store Activity Audit Trail
          </h2>
        </div>
        <div className="sa-table-responsive">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Operator</th>
                <th>Details</th>
                <th>IP Address</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.auditLogId}>
                  <td>
                    <strong style={{ color: "#0f766e" }}>{log.action}</strong>
                  </td>
                  <td>{log.actorEmail || "System"}</td>
                  <td style={{ fontSize: "0.825rem", color: "#475569" }}>{log.details || "—"}</td>
                  <td>
                    <span style={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                      {log.ipAddress || "—"}
                    </span>
                  </td>
                  <td>
                    {log.createdAt
                      ? new Date(log.createdAt).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
                    No audit records logged for this store.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Role Modal */}
      {showAssignModal && (
        <div className="sa-modal-overlay">
          <div className="sa-modal">
            <div className="sa-modal-header">
              <h3 className="sa-modal-title">Assign Store Role</h3>
              <button onClick={() => setShowAssignModal(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem" }}>
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleAssignRole}>
              <div className="sa-modal-body">
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Select User Email *
                  </label>
                  <input
                    type="email"
                    required
                    list="admin-email-options"
                    placeholder="e.g. admin@urbanthreads.com"
                    value={assignData.email}
                    onChange={(e) => setAssignData({ ...assignData, email: e.target.value })}
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                  />
                  <datalist id="admin-email-options">
                    {admins.map((adm) => (
                      <option key={adm.userId} value={adm.email}>
                        {`${adm.firstName || ""} ${adm.lastName || ""}`.trim() || adm.email}
                      </option>
                    ))}
                  </datalist>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Role to Grant *
                  </label>
                  <select
                    value={assignData.role}
                    onChange={(e) => setAssignData({ ...assignData, role: e.target.value })}
                    style={{ width: "100%", padding: "0.65rem", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "0.9rem" }}
                  >
                    <option value="StoreAdmin">Store Administrator (Full store control)</option>
                    <option value="StoreSeller">Store Seller (Products & Orders)</option>
                  </select>
                </div>
              </div>
              <div className="sa-modal-footer">
                <button type="button" className="btn-sa-secondary" onClick={() => setShowAssignModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-sa-primary" disabled={assigning}>
                  {assigning ? <FaSpinner className="fa-spin" /> : <FaCheck />}
                  <span>Assign Membership</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Hold / Reactivate Modal */}
      {showHoldModal && (
        <div className="sa-modal-overlay">
          <div className="sa-modal" style={{ maxWidth: "520px" }}>
            <div className="sa-modal-header">
              <h3 className="sa-modal-title">
                {holdAction === "hold" ? (
                  <span style={{ color: "#d97706", display: "inline-flex", alignItems: "center", gap: "8px" }}>
                    <FaPauseCircle /> Put Store on Hold
                  </span>
                ) : (
                  <span style={{ color: "#059669", display: "inline-flex", alignItems: "center", gap: "8px" }}>
                    <FaPlayCircle /> Reactivate Storefront
                  </span>
                )}
              </h3>
              <button
                onClick={() => setShowHoldModal(false)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem" }}
              >
                <FaTimes />
              </button>
            </div>

            <div className="sa-modal-body">
              {holdAction === "hold" ? (
                <>
                  <div
                    style={{
                      background: "#fffbeb",
                      border: "1px solid #fde68a",
                      borderRadius: "8px",
                      padding: "12px 14px",
                      color: "#92400e",
                      fontSize: "0.875rem",
                      lineHeight: "1.5",
                      marginBottom: "16px",
                    }}
                  >
                    <strong><FaExclamationTriangle /> Website Hold Impact:</strong>
                    <ul style={{ margin: "6px 0 0 18px", padding: 0 }}>
                      <li>Public storefront immediately displays HTTP 503 "Temporarily Unavailable" page.</li>
                      <li>Customers cannot browse products or place new orders.</li>
                      <li><strong>Seller portal access is preserved</strong> so the merchant can log in to view invoices, billing notices, and settle overdue fees.</li>
                      <li>Full audit trail is timestamped with your Super Admin credentials.</li>
                    </ul>
                  </div>

                  <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                      Mandatory Reason *
                    </label>
                    <select
                      value={holdReason}
                      onChange={(e) => setHoldReason(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.75rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                      }}
                    >
                      <option value="Overdue Platform Subscription Invoice">Overdue Platform Subscription Invoice</option>
                      <option value="Terms & Acceptable Use Policy Violation">Terms & Acceptable Use Policy Violation</option>
                      <option value="Under Administrative Compliance Review">Under Administrative Compliance Review</option>
                      <option value="Merchant Requested Temporary Hold">Merchant Requested Temporary Hold</option>
                      <option value="Other Compliance Matter">Other Compliance Matter</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: "14px" }}>
                    <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                      Internal Administrative Notes (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={holdNotes}
                      onChange={(e) => setHoldNotes(e.target.value)}
                      placeholder="e.g. Unpaid invoice #INV-2026-0045, notified on phone on 02-Nov."
                      style={{
                        width: "100%",
                        padding: "0.55rem 0.75rem",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                      }}
                    />
                  </div>
                </>
              ) : (
                <div style={{ padding: "8px 0" }}>
                  <p style={{ fontSize: "0.95rem", color: "#334155", margin: "0 0 12px 0" }}>
                    Are you sure you want to <strong>reactivate</strong> the website for{" "}
                    <strong>{tenant.storeName}</strong>?
                  </p>
                  <p style={{ fontSize: "0.875rem", color: "#64748b", margin: 0 }}>
                    The public storefront will immediately become accessible to visitors, allowing new customer orders and active shopping cart checkout.
                  </p>
                </div>
              )}
            </div>

            <div className="sa-modal-footer">
              <button
                type="button"
                className="btn-sa-secondary"
                onClick={() => setShowHoldModal(false)}
                disabled={submittingHold}
              >
                Cancel
              </button>
              <button
                type="button"
                className={holdAction === "hold" ? "btn-sa-danger" : "btn-sa-primary"}
                onClick={handleConfirmHoldToggle}
                disabled={submittingHold}
              >
                {submittingHold ? (
                  <FaSpinner className="fa-spin" />
                ) : holdAction === "hold" ? (
                  <FaPauseCircle />
                ) : (
                  <FaPlayCircle />
                )}
                <span>{holdAction === "hold" ? "Put Store on Hold" : "Reactivate Store"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoreDetailsPage;
