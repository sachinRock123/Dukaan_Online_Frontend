import React, { useState, useEffect, useCallback } from "react";
import "./SuperAdminPages.css";
import {
  getAllAuditLogs,
  getAuditLogActions,
  getAllTenants,
  AuditLogQueryParams,
} from "../../../Services/tenantService";
import { TenantAuditLogDto, Tenant } from "../../../Types/Interface/ITenant";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import {
  FaSearch,
  FaFilter,
  FaDownload,
  FaEye,
  FaTimes,
  FaSyncAlt,
  FaShieldAlt,
  FaChevronLeft,
  FaChevronRight,
  FaFileCode,
} from "react-icons/fa";

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<TenantAuditLogDto[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);

  const [actionsList, setActionsList] = useState<string[]>([]);
  const [tenantsList, setTenantsList] = useState<Tenant[]>([]);

  // Filter States
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [selectedTenantId, setSelectedTenantId] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(true);
  const [selectedLogForDiff, setSelectedLogForDiff] = useState<TenantAuditLogDto | null>(null);

  const { showToast } = useToast();

  // Load distinct filter options once
  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const [actions, tenants] = await Promise.allSettled([
          getAuditLogActions(),
          getAllTenants(),
        ]);
        if (actions.status === "fulfilled" && Array.isArray(actions.value)) {
          setActionsList(actions.value);
        }
        if (tenants.status === "fulfilled" && Array.isArray(tenants.value)) {
          setTenantsList(tenants.value);
        }
      } catch {
        // Non-critical filter options failure
      }
    };
    fetchFilterData();
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const params: AuditLogQueryParams = {
        page: currentPage,
        pageSize: pageSize,
      };

      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedAction) params.action = selectedAction;
      if (selectedTenantId) params.tenantId = parseInt(selectedTenantId, 10);
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const data = await getAllAuditLogs(params);
      if (data && typeof data === "object" && "items" in data) {
        setLogs(data.items || []);
        setTotalCount(data.totalCount || 0);
        setTotalPages(data.totalPages || 1);
      } else if (Array.isArray(data)) {
        setLogs(data);
        setTotalCount((data as any).length);
        setTotalPages(1);
      } else {
        setLogs([]);
        setTotalCount(0);
        setTotalPages(1);
      }
    } catch (err: any) {
      showToast("error", "Failed to retrieve platform audit trail.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, selectedAction, selectedTenantId, startDate, endDate, showToast]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedAction("");
    setSelectedTenantId("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  // Export handlers
  const handleExportCSV = () => {
    if (!logs.length) {
      showToast("warning", "No audit records available to export.");
      return;
    }
    const headers = ["AuditLogId", "Action", "ActorEmail", "StoreName", "TenantSlug", "IpAddress", "CreatedAt", "Details"];
    const rows = logs.map((l) => [
      l.auditLogId,
      `"${l.action.replace(/"/g, '""')}"`,
      `"${(l.actorEmail || "").replace(/"/g, '""')}"`,
      `"${(l.storeName || "").replace(/"/g, '""')}"`,
      `"${(l.tenantSlug || "").replace(/"/g, '""')}"`,
      `"${(l.ipAddress || "").replace(/"/g, '""')}"`,
      `"${l.createdAt}"`,
      `"${(l.details || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `dukaanonline_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("success", "Audit log exported to CSV.");
  };

  const handleExportJSON = () => {
    if (!logs.length) {
      showToast("warning", "No audit records available to export.");
      return;
    }
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(logs, null, 2))}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.setAttribute("download", `dukaanonline_audit_logs_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("success", "Audit log exported to JSON.");
  };

  const getActionBadgeClass = (action: string) => {
    const a = (action || "").toUpperCase();
    if (a.includes("HOLD") || a.includes("REJECT") || a.includes("FAIL")) return "badge-danger";
    if (a.includes("REACTIVATE") || a.includes("APPROVE") || a.includes("PAID") || a.includes("VERIFIED")) return "badge-success";
    if (a.includes("INVOICE") || a.includes("PROVISION")) return "badge-info";
    if (a.includes("ROLE") || a.includes("SETTINGS")) return "badge-warning";
    return "badge-secondary";
  };

  const formatJsonPretty = (rawJson?: string | null) => {
    if (!rawJson) return "No state payload recorded.";
    try {
      const parsed = typeof rawJson === "string" ? JSON.parse(rawJson) : rawJson;
      return JSON.stringify(parsed, null, 2);
    } catch {
      return rawJson;
    }
  };

  return (
    <div className="sa-page-container">
      {/* Header */}
      <div className="sa-page-header">
        <div className="sa-page-title-group">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <span
              style={{
                backgroundColor: "#e0e7ff",
                color: "#4338ca",
                fontSize: "0.75rem",
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: "4px",
                letterSpacing: "0.04em",
              }}
            >
              GOVERNANCE &amp; COMPLIANCE
            </span>
          </div>
          <h1>Platform Audit Log Explorer</h1>
          <p>
            Immutable event log tracking privileged platform administrative operations,
            store holds, activations, invoice transactions, and security payload states.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="sa-btn-secondary"
            onClick={handleExportCSV}
            title="Download CSV report"
          >
            <FaDownload /> Export CSV
          </button>
          <button
            type="button"
            className="sa-btn-secondary"
            onClick={handleExportJSON}
            title="Export JSON payload"
          >
            <FaFileCode /> Export JSON
          </button>
          <button
            type="button"
            className="sa-btn-primary"
            onClick={fetchLogs}
            disabled={loading}
          >
            <FaSyncAlt className={loading ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="sa-card" style={{ marginBottom: "1.5rem", padding: "1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem", fontWeight: 700, color: "#1e293b" }}>
          <FaFilter style={{ color: "#2563eb" }} />
          <span>Search &amp; Filter Audit Events</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
          {/* Keyword Search */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#64748b", marginBottom: "0.3rem" }}>
              Keyword Search
            </label>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "#ffffff",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                padding: "0.45rem 0.75rem",
              }}
            >
              <FaSearch style={{ color: "#94a3b8" }} />
              <input
                type="text"
                placeholder="Search action, email, IP, details..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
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

          {/* Action Type Dropdown */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#64748b", marginBottom: "0.3rem" }}>
              Action Type
            </label>
            <select
              value={selectedAction}
              onChange={(e) => {
                setSelectedAction(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: "100%",
                padding: "0.5rem 0.75rem",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                fontSize: "0.85rem",
              }}
            >
              <option value="">All Action Types</option>
              {actionsList.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
          </div>

          {/* Tenant / Store Filter */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#64748b", marginBottom: "0.3rem" }}>
              Filter by Store
            </label>
            <select
              value={selectedTenantId}
              onChange={(e) => {
                setSelectedTenantId(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: "100%",
                padding: "0.5rem 0.75rem",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                fontSize: "0.85rem",
              }}
            >
              <option value="">All Stores (Platform-Wide)</option>
              {tenantsList.map((t) => (
                <option key={t.tenantId} value={t.tenantId}>
                  {t.storeName} ({t.slug})
                </option>
              ))}
            </select>
          </div>

          {/* Date Range: Start */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#64748b", marginBottom: "0.3rem" }}>
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: "100%",
                padding: "0.45rem 0.75rem",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                fontSize: "0.85rem",
              }}
            />
          </div>

          {/* Date Range: End */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#64748b", marginBottom: "0.3rem" }}>
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: "100%",
                padding: "0.45rem 0.75rem",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                fontSize: "0.85rem",
              }}
            />
          </div>
        </div>

        {(searchQuery || selectedAction || selectedTenantId || startDate || endDate) && (
          <div style={{ marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="sa-btn-secondary"
              onClick={handleResetFilters}
              style={{ fontSize: "0.82rem", padding: "0.35rem 0.85rem" }}
            >
              <FaTimes /> Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Audit Log Table */}
      <div className="sa-card">
        <div className="sa-card-header">
          <h2 className="sa-card-title">
            Audit Records ({totalCount.toLocaleString()})
          </h2>
          <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
            Page {currentPage} of {Math.max(1, totalPages)}
          </span>
        </div>

        <div className="sa-table-responsive">
          <table className="sa-table">
            <thead>
              <tr>
                <th style={{ width: "90px" }}>Event ID</th>
                <th>Action Type</th>
                <th>Store / Tenant</th>
                <th>Operator</th>
                <th>Details</th>
                <th>IP Address</th>
                <th>Timestamp</th>
                <th style={{ textAlign: "right" }}>Payload Diff</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.auditLogId}>
                  <td>
                    <span style={{ fontFamily: "monospace", color: "#64748b", fontWeight: 600 }}>
                      #{log.auditLogId}
                    </span>
                  </td>
                  <td>
                    <span className={`sa-badge ${getActionBadgeClass(log.action)}`}>
                      {log.action}
                    </span>
                  </td>
                  <td>
                    {log.storeName || log.tenantSlug ? (
                      <div>
                        <strong>{log.storeName || log.tenantSlug}</strong>
                        {log.tenantSlug && (
                          <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                            <code>{log.tenantSlug}</code>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: "#94a3b8" }}>Platform Level</span>
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: "0.85rem" }}>
                      {log.actorEmail || "System Automation"}
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: "0.85rem", color: "#334155" }}>
                      {log.details || "—"}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontFamily: "monospace", fontSize: "0.78rem", color: "#64748b" }}>
                      {log.ipAddress || "127.0.0.1"}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: "0.82rem", color: "#475569" }}>
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : "—"}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="sa-btn-secondary"
                      onClick={() => setSelectedLogForDiff(log)}
                      style={{ fontSize: "0.78rem", padding: "0.25rem 0.6rem" }}
                      title="Inspect previous and new payload state"
                    >
                      <FaEye /> Diff
                    </button>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && !loading && (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                    No audit records match the applied criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 1.25rem", borderTop: "1px solid #f1f5f9", flexWrap: "wrap", gap: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                Showing {logs.length} of {totalCount} records
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.82rem", color: "#64748b" }}>Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{ padding: "0.25rem 0.5rem", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "0.8rem" }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="sa-btn-secondary"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{ padding: "0.4rem 0.75rem", fontSize: "0.85rem" }}
              >
                <FaChevronLeft /> Previous
              </button>
              <button
                type="button"
                className="sa-btn-secondary"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{ padding: "0.4rem 0.75rem", fontSize: "0.85rem" }}
              >
                Next <FaChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Inspect Diff Modal */}
      {selectedLogForDiff && (
        <div className="sa-modal-backdrop">
          <div className="sa-modal" style={{ maxWidth: "800px", width: "95%" }}>
            <div className="sa-modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <FaShieldAlt style={{ color: "#2563eb" }} />
                <h3>Audit Event #{selectedLogForDiff.auditLogId} — Payload State Inspector</h3>
              </div>
              <button
                type="button"
                className="sa-modal-close"
                onClick={() => setSelectedLogForDiff(null)}
              >
                &times;
              </button>
            </div>

            <div className="sa-modal-body" style={{ maxHeight: "75vh", overflowY: "auto" }}>
              <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "1.25rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem", fontSize: "0.85rem" }}>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Action</span>
                    <strong>{selectedLogForDiff.action}</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Operator</span>
                    <strong>{selectedLogForDiff.actorEmail || "System"}</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Store</span>
                    <strong>{selectedLogForDiff.storeName || selectedLogForDiff.tenantSlug || "Platform-Wide"}</strong>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", display: "block" }}>Timestamp</span>
                    <span>{new Date(selectedLogForDiff.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px dashed #cbd5e1", fontSize: "0.85rem" }}>
                  <span style={{ color: "#64748b", display: "block" }}>Summary Details</span>
                  <p style={{ margin: "0.25rem 0 0", color: "#1e293b" }}>{selectedLogForDiff.details || "—"}</p>
                </div>
              </div>

              {/* Side-by-side or stacked JSON Diffs */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.85rem", color: "#b91c1c" }}>
                    Previous State Payload
                  </h4>
                  <pre
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: "6px",
                      padding: "0.75rem",
                      fontSize: "0.76rem",
                      fontFamily: "monospace",
                      overflowX: "auto",
                      maxHeight: "300px",
                    }}
                  >
                    {formatJsonPretty(selectedLogForDiff.previousStateJson)}
                  </pre>
                </div>

                <div>
                  <h4 style={{ margin: "0 0 0.5rem", fontSize: "0.85rem", color: "#15803d" }}>
                    New / Target State Payload
                  </h4>
                  <pre
                    style={{
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: "6px",
                      padding: "0.75rem",
                      fontSize: "0.76rem",
                      fontFamily: "monospace",
                      overflowX: "auto",
                      maxHeight: "300px",
                    }}
                  >
                    {formatJsonPretty(selectedLogForDiff.newStateJson)}
                  </pre>
                </div>
              </div>
            </div>

            <div className="sa-modal-footer">
              <button
                type="button"
                className="sa-btn-secondary"
                onClick={() => setSelectedLogForDiff(null)}
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;
