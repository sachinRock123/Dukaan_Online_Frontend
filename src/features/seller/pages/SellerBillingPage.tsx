import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  PlatformInvoiceDto,
  getInvoices,
  initiateInvoicePayment,
  verifyInvoicePayment,
} from "../../../Services/invoiceService";
import { useTenant } from "../../../Context/TenantContext";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import {
  FaFileInvoiceDollar,
  FaCreditCard,
  FaPrint,
  FaCheckCircle,
  FaExclamationTriangle,
  FaClock,
  FaTimes,
  FaSyncAlt,
  FaArrowLeft,
  FaShieldAlt,
  FaStore,
} from "react-icons/fa";
import "./SellerBillingPage.css";

export const SellerBillingPage: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const { tenant } = useTenant();
  const { showToast } = useToast();

  const [invoices, setInvoices] = useState<PlatformInvoiceDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [payingInvoiceId, setPayingInvoiceId] = useState<number | null>(null);

  // Simulation Modal for offline/sandbox testing
  const [simulatingPayment, setSimulatingPayment] = useState<{
    invoice: PlatformInvoiceDto;
    razorpayOrderId: string;
    keyId: string;
    amountInPaise: number;
  } | null>(null);

  // Invoice Preview Modal
  const [previewInvoice, setPreviewInvoice] = useState<PlatformInvoiceDto | null>(null);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const data = await getInvoices();
      setInvoices(data);
    } catch (err: any) {
      showToast("error", err.message || "Failed to load store invoices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [storeSlug]);

  const handlePayNow = async (invoice: PlatformInvoiceDto) => {
    try {
      setPayingInvoiceId(invoice.invoiceId);
      const initData = await initiateInvoicePayment(invoice.invoiceId);

      const Razorpay = (window as any).Razorpay;
      if (Razorpay) {
        const options = {
          key: initData.razorpayKeyId,
          amount: initData.amountInPaise,
          currency: initData.currency || "INR",
          name: "DukaanOnline Platform Services",
          description: `Platform Invoice #${initData.invoiceNumber}`,
          order_id: initData.razorpayOrderId,
          handler: async (response: any) => {
            try {
              const verified = await verifyInvoicePayment(invoice.invoiceId, {
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              showToast("success", `Invoice #${verified.invoiceNumber} paid successfully!`);
              fetchInvoices();
            } catch (vErr: any) {
              showToast("error", vErr.message || "Payment verification failed.");
            }
          },
          prefill: {
            name: invoice.tenantName,
            email: "merchant@dukaanonline.com",
          },
          theme: {
            color: "#2563eb",
          },
          modal: {
            ondismiss: () => {
              setPayingInvoiceId(null);
            },
          },
        };
        const rzp = new Razorpay(options);
        rzp.open();
      } else {
        // Fallback to simulation modal if Razorpay script is blocked in sandbox or dev
        setSimulatingPayment({
          invoice,
          razorpayOrderId: initData.razorpayOrderId,
          keyId: initData.razorpayKeyId,
          amountInPaise: initData.amountInPaise,
        });
      }
    } catch (err: any) {
      showToast("error", err.message || "Unable to initiate invoice payment.");
    } finally {
      setPayingInvoiceId(null);
    }
  };

  const handleCompleteSimulation = async () => {
    if (!simulatingPayment) return;
    try {
      const { invoice, razorpayOrderId } = simulatingPayment;
      const simPaymentId = `pay_sim_${Date.now()}`;
      const simSignature = "sim_sig_verified";

      const verified = await verifyInvoicePayment(invoice.invoiceId, {
        razorpayOrderId,
        razorpayPaymentId: simPaymentId,
        razorpaySignature: simSignature,
      });

      showToast("success", `Payment confirmed! Invoice #${verified.invoiceNumber} is now marked as Paid.`);
      setSimulatingPayment(null);
      fetchInvoices();
    } catch (err: any) {
      showToast("error", err.message || "Simulation payment failed.");
    }
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (selectedStatus === "ALL") return true;
      return inv.status.toUpperCase() === selectedStatus.toUpperCase();
    });
  }, [invoices, selectedStatus]);

  const metrics = useMemo(() => {
    const totalDue = invoices
      .filter((inv) => inv.status.toUpperCase() === "SENT" || inv.status.toUpperCase() === "OVERDUE")
      .reduce((sum, inv) => sum + inv.totalAmount, 0);

    const totalPaid = invoices
      .filter((inv) => inv.status.toUpperCase() === "PAID")
      .reduce((sum, inv) => sum + inv.totalAmount, 0);

    const overdueCount = invoices.filter((inv) => inv.status.toUpperCase() === "OVERDUE").length;

    return { totalDue, totalPaid, overdueCount };
  }, [invoices]);

  const getStatusBadgeClass = (status: string) => {
    switch (status.toUpperCase()) {
      case "PAID":
        return "badge-paid";
      case "OVERDUE":
        return "badge-overdue";
      case "SENT":
        return "badge-sent";
      default:
        return "badge-default";
    }
  };

  return (
    <div className="seller-billing-page">
      {/* Top Breadcrumb & Header */}
      <div className="billing-top-bar">
        <Link to={`/store/${storeSlug}/seller/products`} className="back-link">
          <FaArrowLeft /> Back to Seller Portal
        </Link>
        <span className="store-pill">
          <FaStore /> {tenant?.storeName || storeSlug}
        </span>
      </div>

      <div className="billing-header">
        <div>
          <h1 className="billing-title">
            <FaFileInvoiceDollar className="title-icon" /> Invoices & Platform Billing
          </h1>
          <p className="billing-subtitle">
            View your SaaS platform subscription fees, GST invoices, and settle outstanding balances via Razorpay.
          </p>
        </div>
      </div>

      {/* Plan & Overview Cards */}
      <div className="billing-summary-grid">
        <div className="summary-card plan-card">
          <div className="card-badge">Active Subscription</div>
          <h3 className="plan-name">DukaanOnline Starter Tier</h3>
          <div className="plan-cost">
            ₹999.00 <span className="plan-period">/ month + 18% GST</span>
          </div>
          <p className="plan-desc">
            Includes multi-tenant storefront, real-time inventory ledger, up to 250 products, and secure checkout.
          </p>
          <div className="plan-status">
            <span className="status-indicator active"></span> Status: Active
          </div>
        </div>

        <div className="summary-card balance-card">
          <div className="card-title">Outstanding Platform Balance</div>
          <div className={`balance-amount ${metrics.totalDue > 0 ? "has-due" : ""}`}>
            ₹{metrics.totalDue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <div className="balance-notes">
            {metrics.overdueCount > 0 ? (
              <span className="overdue-warning">
                <FaExclamationTriangle /> {metrics.overdueCount} invoice(s) are overdue!
              </span>
            ) : metrics.totalDue === 0 ? (
              <span className="all-clear">
                <FaCheckCircle /> All platform fee invoices are settled.
              </span>
            ) : (
              <span className="due-soon">
                <FaClock /> Due on specified invoice terms.
              </span>
            )}
          </div>
        </div>

        <div className="summary-card gateway-card">
          <div className="card-title">Payment Settlement Gateway</div>
          <div className="gateway-badge">
            <FaShieldAlt className="shield-icon" /> Primary Platform Razorpay
          </div>
          <p className="gateway-desc">
            All subscription payments are routed through DukaanOnline Platform's official payment settlement engine with instant receipt generation.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="billing-filters-bar">
        <div className="filter-tabs">
          {["ALL", "SENT", "OVERDUE", "PAID"].map((st) => (
            <button
              key={st}
              className={`filter-tab ${selectedStatus === st ? "active" : ""}`}
              onClick={() => setSelectedStatus(st)}
            >
              {st}
            </button>
          ))}
        </div>
        <button className="btn-refresh" onClick={fetchInvoices} title="Refresh Invoices">
          <FaSyncAlt className={loading ? "spin-icon" : ""} /> Refresh
        </button>
      </div>

      {/* Invoices List */}
      <div className="billing-table-card">
        {loading ? (
          <div className="billing-loading">
            <FaSyncAlt className="spin-icon large-spin" />
            <p>Fetching platform invoices...</p>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="billing-empty">
            <FaFileInvoiceDollar className="empty-icon" />
            <h3>No platform invoices</h3>
            <p>You have no platform invoices matching the selected status filter.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="seller-invoices-table">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Billing Cycle</th>
                  <th>Subtotal</th>
                  <th>GST (18%)</th>
                  <th>Total Payable</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => {
                  const isPaid = inv.status.toUpperCase() === "PAID";
                  const isPaying = payingInvoiceId === inv.invoiceId;

                  return (
                    <tr key={inv.invoiceId} className={inv.status.toUpperCase() === "OVERDUE" ? "overdue-row" : ""}>
                      <td>
                        <div className="inv-cell">
                          <strong>{inv.invoiceNumber}</strong>
                          <span className="inv-issued">
                            Issued:{" "}
                            {new Date(inv.createdAt).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="cycle-cell">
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
                      <td className="total-payable-cell">
                        ₹{inv.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td>
                        <span className="due-date-text">
                          {new Date(inv.dueDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(inv.status)}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div className="action-buttons">
                          {!isPaid && (
                            <button
                              className="btn-pay-now"
                              onClick={() => handlePayNow(inv)}
                              disabled={isPaying}
                            >
                              <FaCreditCard />
                              {isPaying ? "Connecting..." : "Pay Now"}
                            </button>
                          )}
                          <button
                            className="btn-view-pdf"
                            onClick={() => setPreviewInvoice(inv)}
                            title="View / Print Tax Invoice"
                          >
                            <FaPrint /> Print / PDF
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SIMULATED RAZORPAY MODAL FOR OFFLINE / SANDBOX TESTING */}
      {simulatingPayment && (
        <div className="modal-overlay">
          <div className="modal-container sim-modal">
            <div className="modal-header">
              <h2>Razorpay Payment Gateway Simulation</h2>
              <button
                className="modal-close-btn"
                onClick={() => setSimulatingPayment(null)}
              >
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <div className="sim-details-box">
                <div className="sim-logo-row">
                  <span className="sim-brand">Razorpay Checkout (Platform Fee)</span>
                  <span className="sim-badge">Test Mode</span>
                </div>
                <div className="sim-item">
                  <span>Merchant:</span>
                  <strong>{simulatingPayment.invoice.tenantName}</strong>
                </div>
                <div className="sim-item">
                  <span>Invoice Reference:</span>
                  <strong>{simulatingPayment.invoice.invoiceNumber}</strong>
                </div>
                <div className="sim-item">
                  <span>Order ID:</span>
                  <code>{simulatingPayment.razorpayOrderId}</code>
                </div>
                <div className="sim-item total-sim">
                  <span>Amount Payable (Incl 18% GST):</span>
                  <strong>₹{simulatingPayment.invoice.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
                </div>
              </div>
              <p className="sim-expl">
                This simulated gateway environment routes the payment to DukaanOnline Platform's subscription ledger and performs cryptographic verification.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setSimulatingPayment(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-confirm-pay"
                onClick={handleCompleteSimulation}
              >
                <FaCheckCircle /> Pay ₹{simulatingPayment.invoice.totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </button>
            </div>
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
                      Date:{" "}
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
                    <div className="bill-detail">Tenant ID: #{previewInvoice.tenantId}</div>
                  </div>
                  <div className="bill-box right">
                    <div className="bill-title">TERMS & TIMESTAMPS</div>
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

export default SellerBillingPage;
