import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./SuperAdminPages.css";
import {
  getAllDemoBookings,
  updateDemoBooking,
  DemoBookingDto,
} from "../../../Services/demoBookingService";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import {
  FaCalendarAlt,
  FaVideo,
  FaCheckCircle,
  FaClock,
  FaTimes,
  FaSpinner,
  FaSearch,
  FaExternalLinkAlt,
  FaStore,
  FaUserTie,
  FaEdit,
  FaAppleAlt,
  FaTshirt,
  FaUtensils,
} from "react-icons/fa";

export const ConsultationDemosPage: React.FC = () => {
  const [bookings, setBookings] = useState<DemoBookingDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Edit / Outcome Modal
  const [selectedBooking, setSelectedBooking] = useState<DemoBookingDto | null>(null);
  const [newStatus, setNewStatus] = useState<number>(1);
  const [outcomeNotes, setOutcomeNotes] = useState<string>("");
  const [recommendedTemplate, setRecommendedTemplate] = useState<string>("FreshMart");
  const [meetingLink, setMeetingLink] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  const { showToast } = useToast();

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await getAllDemoBookings(statusFilter !== "ALL" ? statusFilter : undefined);
      setBookings(Array.isArray(data) ? data : []);
    } catch {
      showToast("error", "Failed to load demo consultation bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const openOutcomeModal = (booking: DemoBookingDto) => {
    setSelectedBooking(booking);
    setOutcomeNotes(booking.adminNotes || "");
    setRecommendedTemplate(booking.recommendedTemplate || "FreshMart");
    setMeetingLink(booking.meetingLink || "");

    const statusMap: Record<string, number> = {
      Scheduled: 1,
      Completed: 2,
      Rescheduled: 3,
      Cancelled: 4,
      NoShow: 5,
    };
    setNewStatus(statusMap[booking.status] || 1);
  };

  const closeOutcomeModal = () => {
    setSelectedBooking(null);
  };

  const handleSaveOutcome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;

    try {
      setSaving(true);
      await updateDemoBooking(selectedBooking.demoBookingId, {
        status: newStatus,
        notes: outcomeNotes.trim() || undefined,
        recommendedTemplate: recommendedTemplate || undefined,
        meetingLink: meetingLink.trim() || undefined,
      });

      showToast("success", "Consultation outcome updated successfully!");
      closeOutcomeModal();
      fetchBookings();
    } catch (err: any) {
      showToast("error", err.response?.data?.message || "Failed to update booking.");
    } finally {
      setSaving(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (b.businessName && b.businessName.toLowerCase().includes(q)) ||
      (b.applicantName && b.applicantName.toLowerCase().includes(q)) ||
      (b.referenceNumber && b.referenceNumber.toLowerCase().includes(q)) ||
      (b.industryCategory && b.industryCategory.toLowerCase().includes(q))
    );
  });

  const scheduledCount = bookings.filter((b) => b.status === "Scheduled").length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;

  return (
    <div className="sa-page-container">
      {/* Page Header */}
      <div className="sa-page-header">
        <div className="sa-page-title-group">
          <h1>Merchant Consultation Demos</h1>
          <p>
            Review scheduled 1-on-1 consultations, conduct store discovery, and recommend storefront templates.
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="sa-stats-grid">
        <div className="sa-stat-card">
          <div className="sa-stat-icon-wrapper teal">
            <FaCalendarAlt />
          </div>
          <div>
            <div className="sa-stat-value">{bookings.length}</div>
            <div className="sa-stat-label">Total Demos Requested</div>
          </div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-icon-wrapper orange">
            <FaClock />
          </div>
          <div>
            <div className="sa-stat-value">{scheduledCount}</div>
            <div className="sa-stat-label">Upcoming Scheduled</div>
          </div>
        </div>

        <div className="sa-stat-card">
          <div className="sa-stat-icon-wrapper emerald">
            <FaCheckCircle />
          </div>
          <div>
            <div className="sa-stat-value">{completedCount}</div>
            <div className="sa-stat-label">Demos Completed</div>
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="sa-card">
        <div className="sa-card-header" style={{ flexWrap: "wrap", gap: "1rem" }}>
          {/* Status Filter Buttons */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {["ALL", "Scheduled", "Completed", "Rescheduled", "Cancelled"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: "0.35rem 0.85rem",
                  borderRadius: "20px",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer",
                  backgroundColor: statusFilter === st ? "#0d9488" : "#f1f5f9",
                  color: statusFilter === st ? "#ffffff" : "#475569",
                  transition: "all 0.15s ease",
                }}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Search Box */}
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
              placeholder="Search by business, applicant, ref..."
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
                <th>Scheduled Time (IST)</th>
                <th>Business & Category</th>
                <th>Applicant Contact</th>
                <th>Format / Meeting Link</th>
                <th>Status</th>
                <th>Outcome / Recommendation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((b) => (
                <tr key={b.demoBookingId}>
                  <td>
                    <strong>
                      {new Date(b.scheduledAt).toLocaleDateString("en-IN", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </strong>
                    <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                      {new Date(b.scheduledAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} &bull; 45 mins
                    </div>
                  </td>
                  <td>
                    <strong>{b.businessName}</strong>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      Ref: <code>{b.referenceNumber}</code>
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#0d9488" }}>
                      {b.industryCategory}
                    </div>
                  </td>
                  <td>
                    <div>{b.applicantName}</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{b.applicantEmail}</div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{b.applicantPhone}</div>
                  </td>
                  <td>
                    {b.meetingLink ? (
                      <a
                        href={b.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          color: "#2563eb",
                          fontWeight: 600,
                          fontSize: "0.85rem",
                          textDecoration: "none",
                        }}
                      >
                        <FaVideo /> Join Call <FaExternalLinkAlt size={10} />
                      </a>
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>Google Meet</span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`sa-badge ${
                        b.status === "Completed"
                          ? "approved"
                          : b.status === "Scheduled"
                          ? "pending"
                          : b.status === "Cancelled"
                          ? "rejected"
                          : "under-review"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td>
                    {b.recommendedTemplate ? (
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: "0.8rem",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {b.recommendedTemplate === "FreshMart" && <FaAppleAlt style={{ color: "#15803d" }} />}
                        {b.recommendedTemplate === "FASHOR" && <FaTshirt style={{ color: "#4f46e5" }} />}
                        {b.recommendedTemplate === "FOODLY" && <FaUtensils style={{ color: "#ea580c" }} />}
                        {b.recommendedTemplate}
                      </span>
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>Pending Call</span>
                    )}
                    {b.adminNotes && (
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "#64748b",
                          maxWidth: "180px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={b.adminNotes}
                      >
                        {b.adminNotes}
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        className="btn-sa-secondary btn-sa-sm"
                        onClick={() => openOutcomeModal(b)}
                        title="Update Consultation Outcome"
                      >
                        <FaEdit size={10} />
                        <span>Outcome</span>
                      </button>
                      <Link
                        to={`/super-admin/applications?ref=${b.referenceNumber}`}
                        className="btn-sa-primary btn-sa-sm"
                        title="Review Store Application"
                      >
                        <FaStore size={10} />
                        <span>Dossier</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                    No consultation demos found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Outcome / Notes Modal */}
      {selectedBooking && (
        <div className="sa-modal-overlay">
          <div className="sa-modal" style={{ maxWidth: "540px" }}>
            <div className="sa-modal-header">
              <h3 className="sa-modal-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <FaUserTie style={{ color: "#0d9488" }} /> Consultation Demo Outcome
              </h3>
              <button
                onClick={closeOutcomeModal}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem" }}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveOutcome}>
              <div className="sa-modal-body">
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "8px", marginBottom: "14px" }}>
                  <strong>{selectedBooking.businessName}</strong> ({selectedBooking.applicantName})
                  <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                    Reference: <code>{selectedBooking.referenceNumber}</code> &bull; {selectedBooking.industryCategory}
                  </div>
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Consultation Status *
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(Number(e.target.value))}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <option value={1}>Scheduled (Upcoming)</option>
                    <option value={2}>Completed (Discovery Call Done)</option>
                    <option value={3}>Rescheduled</option>
                    <option value={4}>Cancelled</option>
                    <option value={5}>No Show</option>
                  </select>
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Recommended Storefront Pattern *
                  </label>
                  <select
                    value={recommendedTemplate}
                    onChange={(e) => setRecommendedTemplate(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  >
                    <option value="FreshMart">FreshMart (Kirana & Grocery Pattern - 0% GST, Unit Pricing)</option>
                    <option value="FASHOR">FASHOR (Clothing & Fashion Pattern - Size/Color Matrix)</option>
                    <option value="FOODLY">FOODLY (Restaurant & Food Pattern - Portions, Combos)</option>
                    <option value="General">General Retail Pattern</option>
                  </select>
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Google Meet Video Call Link
                  </label>
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/xyz-abcd-efg"
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Consultation Discussion Notes
                  </label>
                  <textarea
                    rows={3}
                    value={outcomeNotes}
                    onChange={(e) => setOutcomeNotes(e.target.value)}
                    placeholder="Record merchant requirements, POS needs, barcode printing, delivery zones discussed..."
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
                  onClick={closeOutcomeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-sa-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <FaSpinner className="fa-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <FaCheckCircle /> Save Consultation Outcome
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

export default ConsultationDemosPage;
