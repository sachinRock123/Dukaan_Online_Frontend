import React, { useState, useEffect, useMemo } from "react";
import {
  PlatformInvoiceDto,
  CreatePlatformInvoiceRequest,
  CreatePlatformInvoiceItemRequest,
  getInvoices,
  createInvoice,
  checkOverdueInvoices,
} from "../../../Services/invoiceService";
import { getAllTenants } from "../../../Services/tenantService";
import { Tenant } from "../../../Types/Interface/ITenant";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import {
  FaFileInvoiceDollar,
  FaPlus,
  FaSyncAlt,
  FaSearch,
  FaPrint,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimes,
  FaTrash,
  FaBuilding,
  FaCalendarAlt,
} from "react-icons/fa";
import "./InvoicesManagementPage.css";

export const InvoicesManagementPage: React.FC = () => {
  const [invoices, setInvoices] = useState<PlatformInvoiceDto[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [scanningOverdue, setScanningOverdue] = useState<boolean>(false);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedTenantId, setSelectedTenantId] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [targetTenantId, setTargetTenantId] = useState<number>(0);
  const [periodStart, setPeriodStart] = useState<string>(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [periodEnd, setPeriodEnd] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [dueDate, setDueDate] = useState<string>(
    new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [lineItems, setLineItems] = useState<CreatePlatformInvoiceItemRequest[]>([
    { description: "Standard Multi-Tenant SaaS Monthly Platform Fee", quantity: 1, unitPrice: 999 },
  ]);

  // Preview Modal State
  const [previewInvoice, setPreviewInvoice] = useState<PlatformInvoiceDto | null>(null);

  const { showToast } = useToast();

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [invData, tenantsData] = await Promise.all([
        getInvoices(),
        getAllTenants(),
      ]);
      setInvoices(invData);
      setTenants(tenantsData);
    } catch (err: any) {
      showToast("error", err.message || "Failed to load invoices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleScanOverdue = async () => {
    try {
      setScanningOverdue(true);
      const updatedCount = await checkOverdueInvoices();
      if (updatedCount > 0) {
        showToast("info", `Marked ${updatedCount} past-due invoice(s) as Overdue.`);
      } else {
        showToast("success", "All sent invoices are within their due dates.");
      }
      const refreshed = await getInvoices();
      setInvoices(refreshed);
    } catch (err: any) {
      showToast("error", err.message || "Failed to scan overdue invoices.");
    } finally {
      setScanningOverdue(false);
    }
  };

  // Add & Remove line items in creation modal
  const handleAddLineItem = () => {
    setLineItems([...lineItems, { description: "", quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length === 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (
    index: number,
    field: keyof CreatePlatformInvoiceItemRequest,
    val: any
  ) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: val };
    setLineItems(updated);
  };

  // Live calculation of 18% GST in modal
  const calculatedSubtotal = useMemo(() => {
    return lineItems.reduce((acc, item) => acc + (item.quantity * item.unitPrice || 0), 0);
  }, [lineItems]);

  const calculatedTax = useMemo(() => {
    return Math.round(calculatedSubtotal * 0.18 * 100) / 100;
  }, [calculatedSubtotal]);

  const calculatedTotal = useMemo(() => {
    return calculatedSubtotal + calculatedTax;
  }, [calculatedSubtotal, calculatedTax]);

  const handleCreateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetTenantId) {
      showToast("error", "Please select a target store.");
      return;
    }
    if (lineItems.some((i) => !i.description.trim() || i.unitPrice <= 0)) {
      showToast("error", "Please ensure all line items have a valid description and price > 0.");
      return;
    }

    try {
      setSubmitting(true);
      const request: CreatePlatformInvoiceRequest = {
        tenantId: targetTenantId,
        billingPeriodStart: periodStart ? new Date(periodStart).toISOString() : undefined,
        billingPeriodEnd: periodEnd ? new Date(periodEnd).toISOString() : undefined,
        dueDate: new Date(dueDate).toISOString(),
        items: lineItems,
      };

      const newInv = await createInvoice(request);
      showToast("success", `Invoice #${newInv.invoiceNumber} generated!`);
      setIsCreateModalOpen(false);
      // Reset form
      setLineItems([{ description: "Standard Multi-Tenant SaaS Monthly Platform Fee", quantity: 1, unitPrice: 999 }]);
      fetchAllData();
    } catch (err: any) {
      showToast("error", err.message || "Failed to create invoice.");
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const statusMatch =
        selectedStatus === "ALL" ||
        inv.status.toUpperCase() === selectedStatus.toUpperCase();

      const tenantMatch =
        selectedTenantId === "ALL" ||
        inv.tenantId.toString() === selectedTenantId;

      const searchMatch =
        !searchQuery ||
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.tenantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.tenantSlug.toLowerCase().includes(searchQuery.toLowerCase());

      return statusMatch && tenantMatch && searchMatch;
    });
  }, [invoices, selectedStatus, selectedTenantId, searchQuery]);

  // High level metrics
  const metrics = useMemo(() => {
    const totalBilled = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalCollected = invoices
      .filter((inv) => inv.status.toUpperCase() === "PAID")
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalOverdue = invoices
      .filter((inv) => inv.status.toUpperCase() === "OVERDUE")
      .reduce((sum, inv) => sum + inv.totalAmount, 0);
    const activeMerchants = new Set(invoices.map((inv) => inv.tenantId)).size;

    return { totalBilled, totalCollected, totalOverdue, activeMerchants };
  }, [invoices]);

  const getStatusBadgeClass = (status: string) => {
    switch (status.toUpperCase()) {
      case "PAID":
        return "badge-paid";
      case "OVERDUE":
        return "badge-overdue";
      case "SENT":
        return "badge-sent";
      case "DRAFT":
        return "badge-draft";
      default:
        return "badge-default";
    }
  };

  return (
    <div className="invoices-mgmt-page">
      {/* Top Header */}
      <div className="invoices-mgmt-header">
        <div>
          <h1 className="invoices-title">
            <FaFileInvoiceDollar className="title-icon" /> SaaS Invoicing & Billing
          </h1>
          <p className="invoices-subtitle">
            Manage merchant platform subscriptions, dispatch GST-compliant invoices, and track collections.
          </p>
        </div>
        <div className="header-actions">
          <button
            className="btn-scan-overdue"
            onClick={handleScanOverdue}
            disabled={scanningOverdue}
          >
            <FaSyncAlt className={scanningOverdue ? "spin-icon" : ""} />
            {scanningOverdue ? "Scanning..." : "Scan Overdue Invoices"}
          </button>
          <button
            className="btn-generate-invoice"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <FaPlus /> Generate Merchant Invoice
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="invoices-metrics-grid">
        <div className="metric-card metric-billed">
          <div className="metric-icon-box">
            <FaFileInvoiceDollar />
          </div>
          <div>
            <div className="metric-label">Total Invoiced (Gross)</div>
            <div className="metric-value">₹{metrics.totalBilled.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
            <div className="metric-sub">18% GST inclusive</div>
          </div>
        </div>

        <div className="metric-card metric-collected">
          <div className="metric-icon-box">
            <FaCheckCircle />
          </div>
          <div>
            <div className="metric-label">Total Collected (Paid)</div>
            <div className="metric-value">₹{metrics.totalCollected.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
            <div className="metric-sub">Razorpay verified</div>
          </div>
        </div>

        <div className="metric-card metric-overdue">
          <div className="metric-icon-box">
            <FaExclamationTriangle />
          </div>
          <div>
            <div className="metric-label">Outstanding Overdue</div>
            <div className="metric-value">₹{metrics.totalOverdue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
            <div className="metric-sub">Past due date</div>
          </div>
        </div>

        <div className="metric-card metric-merchants">
          <div className="metric-icon-box">
            <FaBuilding />
          </div>
          <div>
            <div className="metric-label">Billed Stores</div>
            <div className="metric-value">{metrics.activeMerchants}</div>
            <div className="metric-sub">Active merchant tenants</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="invoices-controls-bar">
        <div className="status-tabs">
          {["ALL", "SENT", "PAID", "OVERDUE", "DRAFT"].map((status) => (
            <button
              key={status}
              className={`status-tab ${selectedStatus === status ? "active" : ""}`}
              onClick={() => setSelectedStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="filter-group">
          <div className="tenant-filter">
            <select
              value={selectedTenantId}
              onChange={(e) => setSelectedTenantId(e.target.value)}
              className="tenant-select"
            >
              <option value="ALL">All Stores</option>
              {tenants.map((t) => (
                <option key={t.tenantId} value={t.tenantId.toString()}>
                  {t.storeName} ({t.slug})
                </option>
              ))}
            </select>
          </div>

          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search invoice #, store..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="invoices-table-card">
        {loading ? (
          <div className="invoices-loading">
            <FaSyncAlt className="spin-icon large-spin" />
            <p>Loading platform invoices...</p>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="invoices-empty">
            <FaFileInvoiceDollar className="empty-icon" />
            <h3>No platform invoices found</h3>
            <p>Try adjusting your search criteria or generate a new invoice for a merchant.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="invoices-table">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Store / Merchant</th>
                  <th>Billing Period</th>
                  <th>Subtotal</th>
                  <th>GST (18%)</th>
                  <th>Total Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => (
                  <tr key={inv.invoiceId}>
                    <td>
                      <div className="invoice-num-col">
                        <strong>{inv.invoiceNumber}</strong>
                        <span className="created-date">
                          {new Date(inv.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="merchant-col">
                        <span className="store-name">{inv.tenantName}</span>
                        <span className="store-slug">/{inv.tenantSlug} (Tenant #{inv.tenantId})</span>
                      </div>
                    </td>
                    <td>
                      <div className="period-col">
                        {inv.billingPeriodStart ? (
                          <>
                            {new Date(inv.billingPeriodStart).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                            })}{" "}
                            -{" "}
                            {inv.billingPeriodEnd
                              ? new Date(inv.billingPeriodEnd).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "Present"}
                          </>
                        ) : (
                          "Monthly Recurring"
                        )}
                      </div>
                    </td>
                    <td>₹{inv.subTotalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td>₹{inv.taxAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td className="total-amount-cell">
                      ₹{inv.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td>
                      <div className="due-date-col">
                        <FaCalendarAlt className="calendar-icon" />
                        <span>
                          {new Date(inv.dueDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(inv.status)}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div className="row-actions">
                        <button
                          className="btn-view-invoice"
                          title="View / Print Official Invoice"
                          onClick={() => setPreviewInvoice(inv)}
                        >
                          <FaPrint /> View / PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* GENERATE INVOICE MODAL */}
      {isCreateModalOpen && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2>Generate Merchant Platform Invoice</h2>
              <button
                className="modal-close-btn"
                onClick={() => setIsCreateModalOpen(false)}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceSubmit}>
              <div className="modal-body">
                {/* Store Selection */}
                <div className="form-group">
                  <label>Select Target Store / Merchant *</label>
                  <select
                    value={targetTenantId}
                    onChange={(e) => setTargetTenantId(Number(e.target.value))}
                    required
                    className="form-control"
                  >
                    <option value={0}>-- Select a registered store --</option>
                    {tenants.map((t) => (
                      <option key={t.tenantId} value={t.tenantId}>
                        {t.storeName} ({t.slug}) - #{t.tenantId}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dates Row */}
                <div className="form-row">
                  <div className="form-group flex-1">
                    <label>Period Start</label>
                    <input
                      type="date"
                      value={periodStart}
                      onChange={(e) => setPeriodStart(e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group flex-1">
                    <label>Period End</label>
                    <input
                      type="date"
                      value={periodEnd}
                      onChange={(e) => setPeriodEnd(e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group flex-1">
                    <label>Payment Due Date *</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      required
                      className="form-control"
                    />
                  </div>
                </div>

                {/* Line Items Editor */}
                <div className="line-items-section">
                  <div className="line-items-header">
                    <h4>Invoice Line Items</h4>
                    <button
                      type="button"
                      className="btn-add-item"
                      onClick={handleAddLineItem}
                    >
                      <FaPlus /> Add Line Item
                    </button>
                  </div>

                  {lineItems.map((item, index) => (
                    <div key={index} className="line-item-row">
                      <div className="item-desc-col">
                        <input
                          type="text"
                          placeholder="Description (e.g. Starter Subscription, Add-on)"
                          value={item.description}
                          onChange={(e) =>
                            handleLineItemChange(index, "description", e.target.value)
                          }
                          required
                          className="form-control"
                        />
                      </div>
                      <div className="item-qty-col">
                        <input
                          type="number"
                          min="1"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) =>
                            handleLineItemChange(index, "quantity", Number(e.target.value))
                          }
                          required
                          className="form-control"
                        />
                      </div>
                      <div className="item-price-col">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="Unit Price (₹)"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleLineItemChange(index, "unitPrice", Number(e.target.value))
                          }
                          required
                          className="form-control"
                        />
                      </div>
                      <div className="item-total-col">
                        ₹{(item.quantity * item.unitPrice || 0).toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                        })}
                      </div>
                      <div className="item-remove-col">
                        <button
                          type="button"
                          className="btn-remove-item"
                          onClick={() => handleRemoveLineItem(index)}
                          disabled={lineItems.length === 1}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Live Totals Box */}
                <div className="invoice-summary-box">
                  <div className="summary-row">
                    <span>Subtotal:</span>
                    <strong>₹{calculatedSubtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="summary-row">
                    <span>GST (18.00%):</span>
                    <strong>₹{calculatedTax.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                  </div>
                  <div className="summary-row total-row">
                    <span>Total Payable:</span>
                    <strong className="total-highlight">
                      ₹{calculatedTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={submitting}
                >
                  {submitting ? "Generating Invoice..." : "Dispatch Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE PREVIEW MODAL */}
      {previewInvoice && (
        <div className="modal-overlay">
          <div className="modal-container preview-modal">
            <div className="modal-header">
              <h2>Invoice {previewInvoice.invoiceNumber}</h2>
              <button
                className="modal-close-btn"
                onClick={() => setPreviewInvoice(null)}
              >
                <FaTimes />
              </button>
            </div>
            <div className="modal-body preview-body">
              <div className="printable-invoice">
                <div className="inv-top">
                  <div>
                    <div className="inv-brand-name">DukaanOnline</div>
                    <div className="inv-brand-sub">Multi-Tenant Commerce SaaS Platform</div>
                    <div className="inv-gstin">GSTIN: 07AAAAA0000A1Z5 | PAN: AAAAA0000A</div>
                  </div>
                  <div className="inv-meta-right">
                    <span className={`status-badge ${getStatusBadgeClass(previewInvoice.status)}`}>
                      {previewInvoice.status}
                    </span>
                    <div className="inv-num">{previewInvoice.invoiceNumber}</div>
                    <div className="inv-date">
                      Generated:{" "}
                      {new Date(previewInvoice.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                <div className="inv-bill-grid">
                  <div className="bill-box">
                    <div className="bill-title">BILLED TO (MERCHANT)</div>
                    <div className="bill-name">{previewInvoice.tenantName}</div>
                    <div className="bill-detail">Store Slug: /{previewInvoice.tenantSlug}</div>
                    <div className="bill-detail">Tenant Reference: #{previewInvoice.tenantId}</div>
                  </div>
                  <div className="bill-box right">
                    <div className="bill-title">PAYMENT TERMS</div>
                    <div className="bill-detail">
                      <strong>Due Date:</strong>{" "}
                      {new Date(previewInvoice.dueDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                    {previewInvoice.paidAt && (
                      <div className="bill-detail paid-time">
                        <strong>Paid On:</strong>{" "}
                        {new Date(previewInvoice.paidAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    )}
                    {previewInvoice.platformRazorpayOrderId && (
                      <div className="bill-detail">
                        <strong>Razorpay Order:</strong> {previewInvoice.platformRazorpayOrderId}
                      </div>
                    )}
                  </div>
                </div>

                <table className="inv-items-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th style={{ textAlign: "center" }}>Qty</th>
                      <th style={{ textAlign: "right" }}>Unit Price</th>
                      <th style={{ textAlign: "right" }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewInvoice.items.map((it) => (
                      <tr key={it.invoiceItemId}>
                        <td>{it.description}</td>
                        <td style={{ textAlign: "center" }}>{it.quantity}</td>
                        <td style={{ textAlign: "right" }}>₹{it.unitPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                        <td style={{ textAlign: "right" }}>₹{it.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="inv-calc-box">
                  <div className="calc-row">
                    <span>Subtotal</span>
                    <span>₹{previewInvoice.subTotalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="calc-row">
                    <span>GST ({previewInvoice.taxRate}%)</span>
                    <span>₹{previewInvoice.taxAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="calc-row total">
                    <span>Total Amount</span>
                    <span>₹{previewInvoice.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-print"
                onClick={() => window.print()}
              >
                <FaPrint /> Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoicesManagementPage;
