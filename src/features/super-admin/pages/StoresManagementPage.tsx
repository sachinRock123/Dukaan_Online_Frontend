import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./SuperAdminPages.css";
import {
  getAllTenants,
  createTenant,
  setTenantHoldStatus,
} from "../../../Services/tenantService";
import {
  Tenant,
  TenantStatus,
  IndustryType,
  CreateTenantRequest,
} from "../../../Types/Interface/ITenant";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import {
  FaPlus,
  FaSearch,
  FaExternalLinkAlt,
  FaTimes,
  FaSpinner,
  FaCogs,
  FaPause,
  FaPlay,
  FaExclamationTriangle,
  FaAppleAlt,
  FaTshirt,
  FaUtensils,
  FaStore,
} from "react-icons/fa";

export const StoresManagementPage: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Create Store Modal
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);
  const [newStore, setNewStore] = useState<CreateTenantRequest>({
    storeName: "",
    slug: "",
    customDomain: "",
    primaryColor: "#0f766e",
    accentColor: "#ea580c",
    logoUrl: "",
  });

  // Hold / Reactivate Modal
  const [holdModalStore, setHoldModalStore] = useState<Tenant | null>(null);
  const [holdAction, setHoldAction] = useState<"hold" | "reactivate">("hold");
  const [holdReason, setHoldReason] = useState<string>("Overdue Platform Subscription Invoice");
  const [holdNotes, setHoldNotes] = useState<string>("");
  const [submittingHold, setSubmittingHold] = useState<boolean>(false);

  const { showToast } = useToast();

  const fetchTenants = async () => {
    try {
      setLoading(true);
      const data = await getAllTenants();
      setTenants(Array.isArray(data) ? data : []);
    } catch {
      showToast("error", "Failed to retrieve store directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStore.storeName || !newStore.slug) {
      showToast("error", "Store Name and Slug are required.");
      return;
    }
    try {
      setCreating(true);
      await createTenant(newStore);
      showToast("success", `Store "${newStore.storeName}" provisioned successfully!`);
      setShowCreateModal(false);
      setNewStore({
        storeName: "",
        slug: "",
        customDomain: "",
        primaryColor: "#0f766e",
        accentColor: "#ea580c",
        logoUrl: "",
      });
      fetchTenants();
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to create store.");
    } finally {
      setCreating(false);
    }
  };

  const openHoldModal = (store: Tenant, action: "hold" | "reactivate") => {
    setHoldModalStore(store);
    setHoldAction(action);
    setHoldReason(
      action === "hold" ? "Overdue Platform Subscription Invoice" : ""
    );
    setHoldNotes("");
  };

  const closeHoldModal = () => {
    setHoldModalStore(null);
  };

  const handleConfirmHoldToggle = async () => {
    if (!holdModalStore) return;
    if (holdAction === "hold" && !holdReason.trim()) {
      showToast("error", "A mandatory hold reason must be provided.");
      return;
    }

    try {
      setSubmittingHold(true);
      await setTenantHoldStatus(holdModalStore.tenantId, {
        putOnHold: holdAction === "hold",
        reason: holdReason.trim(),
        notes: holdNotes.trim() || undefined,
      });

      showToast(
        "success",
        holdAction === "hold"
          ? `Store "${holdModalStore.storeName}" placed ON HOLD. Storefront 503 active.`
          : `Store "${holdModalStore.storeName}" reactivated successfully!`
      );
      closeHoldModal();
      fetchTenants();
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to update store status.");
    } finally {
      setSubmittingHold(false);
    }
  };

  const filteredTenants = tenants.filter((t) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (t.storeName && t.storeName.toLowerCase().includes(q)) ||
      (t.slug && t.slug.toLowerCase().includes(q)) ||
      (t.customDomain && t.customDomain.toLowerCase().includes(q))
    );
  });

  const renderIndustryBadge = (ind?: IndustryType) => {
    switch (ind) {
      case IndustryType.KiranaGrocery:
        return (
          <span className="sa-badge vertical-kirana">
            <FaAppleAlt /> FreshMart (Kirana)
          </span>
        );
      case IndustryType.FoodRestaurant:
        return (
          <span className="sa-badge vertical-food">
            <FaUtensils /> FOODLY (Restaurant)
          </span>
        );
      case IndustryType.ClothingFashion:
      default:
        return (
          <span className="sa-badge vertical-fashion">
            <FaTshirt /> FASHOR (Apparel)
          </span>
        );
    }
  };

  return (
    <div className="sa-page-container">
      {/* Header */}
      <div className="sa-page-header">
        <div className="sa-page-title-group">
          <h1>Platform Store Directory</h1>
          <p>
            Manage all hosted storefronts, inspect tenant domains, enforce Website Hold,
            and provision new merchant stores.
          </p>
        </div>
        <div className="sa-header-actions">
          <button
            className="btn-sa-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus />
            <span>Direct Provision Store</span>
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="sa-card">
        <div className="sa-card-header">
          <h2 className="sa-card-title">Registered Storefronts ({filteredTenants.length})</h2>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "#f8fafc",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "0.4rem 0.75rem",
              minWidth: "260px",
            }}
          >
            <FaSearch style={{ color: "#94a3b8" }} />
            <input
              type="text"
              placeholder="Search by name, slug, domain..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: "none",
                background: "transparent",
                outline: "none",
                fontSize: "0.85rem",
                width: "100%",
              }}
            />
          </div>
        </div>

        <div className="sa-table-responsive">
          <table className="sa-table">
            <thead>
              <tr>
                <th className="col-store-id">ID</th>
                <th className="col-store-name">Storefront Name</th>
                <th>Pattern / Industry</th>
                <th className="col-store-slug">Slug URL</th>
                <th className="col-store-domain">Custom Domain</th>
                <th className="col-store-status">Status</th>
                <th className="col-store-actions" style={{ minWidth: "220px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map((t) => (
                <tr key={t.tenantId}>
                  <td data-label="ID" className="col-store-id">
                    <span style={{ fontFamily: "monospace", color: "#64748b" }}>
                      #{t.tenantId}
                    </span>
                  </td>
                  <td data-label="Storefront Name" className="col-store-name">
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {t.settings?.logoUrl ? (
                        <img
                          src={t.settings.logoUrl}
                          alt={t.storeName}
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "6px",
                            objectFit: "contain",
                            background: "#ffffff",
                            padding: "2px",
                            border: "1px solid #e2e8f0",
                            flexShrink: 0,
                          }}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "6px",
                            background: "#e2e8f0",
                            color: "#475569",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 800,
                            fontSize: "0.8rem",
                            flexShrink: 0,
                          }}
                        >
                          {t.storeName.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <strong>{t.storeName}</strong>
                        {t.status === TenantStatus.OnHold && (
                          <div style={{ fontSize: "0.75rem", color: "#b45309", marginTop: "2px" }}>
                            Reason: {t.suspensionReason || "Administrative Hold"}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td data-label="Pattern / Industry">
                    {renderIndustryBadge(t.industryType)}
                  </td>
                  <td data-label="Slug URL" className="col-store-slug">
                    <code style={{ color: "#0d9488" }}>/{t.slug}</code>
                  </td>
                  <td data-label="Custom Domain" className="col-store-domain">
                    {t.customDomain ? (
                      <code>{t.customDomain}</code>
                    ) : (
                      <span style={{ color: "#94a3b8" }}>{t.primaryDomain || `${t.slug}.dukaanonline.com`}</span>
                    )}
                  </td>
                  <td data-label="Status" className="col-store-status">
                    {t.status === TenantStatus.Active && (
                      <span className="sa-badge active">Active</span>
                    )}
                    {t.status === TenantStatus.OnHold && (
                      <span className="sa-badge on-hold" title={t.suspensionReason || "Storefront on hold"}>
                        <FaPause size={9} /> ON HOLD
                      </span>
                    )}
                    {t.status === TenantStatus.Suspended && (
                      <span className="sa-badge rejected">Suspended</span>
                    )}
                    {t.status === TenantStatus.SetupPending && (
                      <span className="sa-badge under-review">Setup Pending</span>
                    )}
                  </td>
                  <td data-label="Actions" className="col-store-actions">
                    <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", justifyContent: "flex-end" }}>
                      {/* Website Hold Toggle */}
                      {t.status === TenantStatus.OnHold ? (
                        <button
                          className="btn-sa-reactivate"
                          onClick={() => openHoldModal(t, "reactivate")}
                          title="Reactivate storefront access"
                        >
                          <FaPlay size={9} /> Unhold
                        </button>
                      ) : (
                        <button
                          className="btn-sa-hold"
                          onClick={() => openHoldModal(t, "hold")}
                          title="Put store website on hold"
                        >
                          <FaPause size={9} /> Hold
                        </button>
                      )}

                      <Link
                        to={`/super-admin/stores/${t.tenantId}`}
                        className="btn-sa-secondary btn-sa-sm"
                        title="Manage Store Details"
                      >
                        <FaCogs size={10} />
                        <span>Manage</span>
                      </Link>

                      <a
                        href={`/store/${t.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-sa-secondary btn-sa-sm"
                        title="View Storefront"
                      >
                        <FaExternalLinkAlt size={10} />
                        <span>Visit</span>
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTenants.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                    No stores found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Website Hold / Reactivate Modal */}
      {holdModalStore && (
        <div className="sa-modal-overlay">
          <div className="sa-modal" style={{ maxWidth: "520px" }}>
            <div className="sa-modal-header">
              <h3 className="sa-modal-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {holdAction === "hold" ? (
                  <>
                    <FaPause style={{ color: "#d97706" }} /> Put Store on Hold
                  </>
                ) : (
                  <>
                    <FaPlay style={{ color: "#059669" }} /> Reactivate Store Website
                  </>
                )}
              </h3>
              <button
                onClick={closeHoldModal}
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
                      padding: "12px 16px",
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
                    <strong>{holdModalStore.storeName}</strong>?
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
                onClick={closeHoldModal}
                disabled={submittingHold}
              >
                Cancel
              </button>
              <button
                type="button"
                className={holdAction === "hold" ? "btn-sa-hold" : "btn-sa-reactivate"}
                onClick={handleConfirmHoldToggle}
                disabled={submittingHold}
              >
                {submittingHold ? (
                  <>
                    <FaSpinner className="fa-spin" /> Processing...
                  </>
                ) : holdAction === "hold" ? (
                  <>
                    <FaPause /> Confirm Put on Hold
                  </>
                ) : (
                  <>
                    <FaPlay /> Confirm Reactivate Website
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Direct Provision Store Modal */}
      {showCreateModal && (
        <div className="sa-modal-overlay">
          <div className="sa-modal">
            <div className="sa-modal-header">
              <h3 className="sa-modal-title">Provision New Store</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem" }}
              >
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleCreateStore}>
              <div className="sa-modal-body">
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FreshMart Organics"
                    value={newStore.storeName}
                    onChange={(e) =>
                      setNewStore({
                        ...newStore,
                        storeName: e.target.value,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"),
                      })
                    }
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Slug URL *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. freshmart-organics"
                    value={newStore.slug}
                    onChange={(e) => setNewStore({ ...newStore, slug: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Custom Domain (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. shop.freshmart.in"
                    value={newStore.customDomain || ""}
                    onChange={(e) => setNewStore({ ...newStore, customDomain: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Brand Logo URL (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://... or /assets/brands/.../logo.png"
                    value={newStore.logoUrl || ""}
                    onChange={(e) => setNewStore({ ...newStore, logoUrl: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>
              </div>

              <div className="sa-modal-footer">
                <button
                  type="button"
                  className="btn-sa-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-sa-primary" disabled={creating}>
                  {creating ? (
                    <>
                      <FaSpinner className="fa-spin" /> Provisioning...
                    </>
                  ) : (
                    <>
                      <FaStore /> Create Storefront
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoresManagementPage;
