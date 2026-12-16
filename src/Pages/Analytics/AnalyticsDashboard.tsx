import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  FaChartLine,
  FaCoins,
  FaShoppingBag,
  FaStore,
  FaExclamationTriangle,
  FaCheckCircle,
  FaSyncAlt,
  FaPaperPlane,
  FaBoxes,
  FaTrophy,
  FaWarehouse,
  FaCogs,
  FaCalendarAlt,
  FaPercent,
  FaUndoAlt,
  FaShieldAlt,
  FaInfoCircle,
} from "react-icons/fa";
import {
  PlatformAnalyticsDto,
  SellerAnalyticsDto,
  LowStockItemDto,
  TrendPointDto,
  FinancialTrendPointDto,
  BackgroundJobStatusDto,
} from "../../Types/Interface/IAnalytics";
import {
  fetchPlatformAnalytics,
  fetchSellerAnalytics,
  fetchLowStockItems,
  triggerStockAlertEmail,
  fetchBackgroundJobStatus,
  triggerBackgroundJobNow,
} from "../../Services/analyticsService";
import { useAuth } from "../Login/useAuth";
import { useTenant } from "../../Context/TenantContext";
import { useToast } from "../../Utils/Helper/ToastNotifications";
import Loader from "../../Shared/Loader";
import "./AnalyticsDashboard.css";

const TIME_RANGE_OPTIONS = [
  { id: "today", label: "Today" },
  { id: "7days", label: "7 Days" },
  { id: "30days", label: "30 Days" },
  { id: "90days", label: "90 Days" },
  { id: "ytd", label: "Year to Date" },
  { id: "all", label: "All Time" },
];

const GRANULARITY_OPTIONS: { id: "daily" | "weekly" | "monthly" | "yearly"; label: string }[] = [
  { id: "daily", label: "Daily (14d)" },
  { id: "weekly", label: "Weekly (8w)" },
  { id: "monthly", label: "Monthly (6m)" },
  { id: "yearly", label: "Yearly (3y)" },
];

const AnalyticsDashboard: React.FC = () => {
  const { role, token } = useAuth();
  const { tenant } = useTenant();
  const { showToast } = useToast();

  const isSuperAdminOrAdmin = role === "SuperAdministrator" || role === "Administrator";

  // Tab mode: 'platform' or 'store'
  const [activeMode, setActiveMode] = useState<"platform" | "store">(
    isSuperAdminOrAdmin ? "platform" : "store"
  );

  // Time Range & Granularity Selection
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>("30days");
  const [selectedGranularity, setSelectedGranularity] = useState<"daily" | "weekly" | "monthly" | "yearly">("daily");

  const [loading, setLoading] = useState<boolean>(true);
  const [sendingAlert, setSendingAlert] = useState<boolean>(false);
  const [runningJobNow, setRunningJobNow] = useState<boolean>(false);

  const [platformData, setPlatformData] = useState<PlatformAnalyticsDto | null>(null);
  const [sellerData, setSellerData] = useState<SellerAnalyticsDto | null>(null);
  const [lowStockItems, setLowStockItems] = useState<LowStockItemDto[]>([]);
  const [backgroundJobStatus, setBackgroundJobStatus] = useState<BackgroundJobStatusDto | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const promises: Promise<any>[] = [
        fetchSellerAnalytics(token, selectedTimeRange),
        fetchLowStockItems(token),
      ];

      if (isSuperAdminOrAdmin) {
        promises.push(fetchPlatformAnalytics(token));
        promises.push(fetchBackgroundJobStatus(token));
      }

      const results = await Promise.allSettled(promises);

      // Seller Analytics
      if (results[0].status === "fulfilled") {
        setSellerData(results[0].value);
      }

      // Low Stock Items
      if (results[1].status === "fulfilled") {
        setLowStockItems(results[1].value);
      }

      // Platform Analytics
      if (isSuperAdminOrAdmin && results[2]?.status === "fulfilled") {
        setPlatformData(results[2].value);
      }

      // Background Jobs Status
      if (isSuperAdminOrAdmin && results[3]?.status === "fulfilled") {
        setBackgroundJobStatus(results[3].value);
      }
    } catch (err: any) {
      showToast("error", err.message || "Failed to load analytics data.");
    } finally {
      setLoading(false);
    }
  }, [token, selectedTimeRange, isSuperAdminOrAdmin, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Triggering Background Operations Sweep
  const handleRunJobNow = async () => {
    setRunningJobNow(true);
    try {
      const res = await triggerBackgroundJobNow(token);
      if (res.success) {
        showToast("success", res.summary || "Background operations completed successfully!");
        const updated = await fetchBackgroundJobStatus(token);
        setBackgroundJobStatus(updated);
      } else {
        showToast("warning", res.summary || "Background job reported an issue.");
      }
    } catch (err: any) {
      showToast("error", err.message || "Failed to trigger background operations.");
    } finally {
      setRunningJobNow(false);
    }
  };

  // Handle Dispatching Low-Stock Alert Digest Email
  const handleTriggerAlertEmail = async () => {
    setSendingAlert(true);
    try {
      const res = await triggerStockAlertEmail(token);
      if (res.success) {
        showToast("success", res.message || "Low-stock alert email sent successfully!");
      } else {
        showToast("warning", res.message || "Could not dispatch alert email.");
      }
    } catch (err: any) {
      showToast("error", err.message || "Failed to send stock alert email.");
    } finally {
      setSendingAlert(false);
    }
  };

  // Profitability Computations for Store Mode
  const grossRevenue = sellerData?.grossRevenue ?? sellerData?.totalRevenue ?? 0;
  const cogs = sellerData?.cogs ?? sellerData?.totalCostOfGoods ?? 0;
  const grossProfit = sellerData?.grossProfit ?? Math.max(0, grossRevenue - cogs);
  const grossProfitMargin = sellerData?.grossProfitMarginPercentage ?? (grossRevenue > 0 ? (grossProfit / grossRevenue) * 100 : 0);
  const netProfit = sellerData?.netProfit ?? 0;
  const netProfitMargin = sellerData?.netProfitMarginPercentage ?? sellerData?.profitMarginPercentage ?? 0;
  const paymentGatewayFees = sellerData?.paymentGatewayFees ?? 0;
  const returnsLoss = sellerData?.returnsLoss ?? 0;
  const totalTaxes = sellerData?.totalTaxes ?? 0;

  // Multi-tier Granular Financial Trend Data
  const granularTrendSeries: FinancialTrendPointDto[] = useMemo(() => {
    if (sellerData?.granularTrends) {
      const series = sellerData.granularTrends[selectedGranularity];
      if (series && series.length > 0) return series;
    }
    // Fallback mapping if granularTrends is empty
    return (sellerData?.salesTrend || []).map((t) => ({
      periodLabel: t.label,
      revenue: t.amount,
      cogs: 0,
      grossProfit: t.amount,
      netProfit: t.amount,
      orderCount: t.orderCount,
    }));
  }, [sellerData, selectedGranularity]);

  const maxFinancialRevenue = useMemo(() => {
    if (!granularTrendSeries.length) return 1;
    const maxVal = Math.max(...granularTrendSeries.map((t) => t.revenue));
    return maxVal > 0 ? maxVal : 1;
  }, [granularTrendSeries]);

  // Platform Monthly Trend computation
  const platformTrend: TrendPointDto[] = useMemo(() => {
    return platformData?.monthlyTrend || [];
  }, [platformData]);

  const maxPlatformAmount = useMemo(() => {
    if (!platformTrend.length) return 1;
    const maxVal = Math.max(...platformTrend.map((t) => t.amount));
    return maxVal > 0 ? maxVal : 1;
  }, [platformTrend]);

  // Order Status Distribution calculation
  const statusDistribution: Record<string, number> = useMemo(() => {
    if (activeMode === "platform") {
      return platformData?.orderStatusDistribution || {};
    }
    return sellerData?.orderStatusDistribution || {};
  }, [activeMode, platformData, sellerData]);

  const totalStatusOrders = useMemo(() => {
    return Object.values(statusDistribution).reduce((sum, count) => sum + count, 0);
  }, [statusDistribution]);

  const getStatusFillClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "fill-paid";
      case "processing":
        return "fill-processing";
      case "dispatched":
      case "in transit":
        return "fill-dispatched";
      case "delivered":
        return "fill-delivered";
      case "cancelled":
        return "fill-cancelled";
      default:
        return "fill-paid";
    }
  };

  if (loading) {
    return (
      <div className="analytics-dashboard">
        <Loader />
      </div>
    );
  }

  return (
    <div className="analytics-dashboard">
      {/* Header */}
      <div className="analytics-header">
        <div className="analytics-header__left">
          <h1>Business Intelligence &amp; Real Profitability</h1>
          <p>
            {activeMode === "platform"
              ? "Platform-wide executive metrics, gross merchandise volume & merchant leaderboards."
              : `True margin tracking, COGS accounting, dead-stock capital & returns for ${
                  tenant?.storeName || "My Store"
                }.`}
          </p>
        </div>

        <div className="analytics-header__actions">
          {lowStockItems.length > 0 && (
            <button
              className="btn-analytics-action btn-analytics-action--warning"
              onClick={handleTriggerAlertEmail}
              disabled={sendingAlert}
              title="Dispatch automated low-stock HTML digest to merchant"
            >
              <FaPaperPlane />
              {sendingAlert ? "Sending Alert..." : "Send Low-Stock Alert"}
            </button>
          )}

          <button
            className="btn-analytics-action btn-analytics-action--secondary"
            onClick={loadData}
            title="Refresh analytics data"
          >
            <FaSyncAlt /> Refresh
          </button>
        </div>
      </div>

      {/* Mode Switcher (For Platform Admins) */}
      {isSuperAdminOrAdmin && (
        <div className="analytics-mode-tabs">
          <button
            className={`analytics-mode-tab ${
              activeMode === "platform" ? "analytics-mode-tab--active" : ""
            }`}
            onClick={() => setActiveMode("platform")}
          >
            <FaChartLine /> Platform Executive BI
          </button>
          <button
            className={`analytics-mode-tab ${
              activeMode === "store" ? "analytics-mode-tab--active" : ""
            }`}
            onClick={() => setActiveMode("store")}
          >
            <FaStore /> Store Profitability &amp; Analytics
          </button>
        </div>
      )}

      {/* Store Time Range Bar */}
      {activeMode === "store" && (
        <div className="analytics-time-range-bar">
          <div className="analytics-time-range-label">
            <FaCalendarAlt />
            <span>Time Window:</span>
          </div>
          <div className="analytics-time-range-pills">
            {TIME_RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`time-range-pill ${
                  selectedTimeRange === opt.id ? "time-range-pill--active" : ""
                }`}
                onClick={() => setSelectedTimeRange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Low-Stock Alert Banner if critical items exist */}
      {lowStockItems.length > 0 ? (
        <div className="analytics-alert-banner">
          <div className="analytics-alert-banner__content">
            <FaExclamationTriangle />
            <span>
              <strong>Inventory Alert:</strong> {lowStockItems.length} product SKU variant(s)
              have critically low or depleted inventory (&le; 5 units remaining).
            </span>
          </div>
          <button
            className="btn-analytics-action btn-analytics-action--warning"
            onClick={handleTriggerAlertEmail}
            disabled={sendingAlert}
          >
            <FaPaperPlane /> Dispatch Email Digest
          </button>
        </div>
      ) : (
        <div
          className="analytics-alert-banner"
          style={{ background: "#ecfdf5", borderColor: "#a7f3d0" }}
        >
          <div
            className="analytics-alert-banner__content"
            style={{ color: "#065f46" }}
          >
            <FaCheckCircle />
            <span>
              <strong>Inventory Healthy:</strong> All apparel SKUs maintain healthy stock
              levels (&gt; 5 units). No emergency restocking needed.
            </span>
          </div>
        </div>
      )}

      {/* KPI Cards Grid: Platform Mode */}
      {activeMode === "platform" && platformData && (
        <div className="analytics-kpi-grid">
          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--emerald">
              <FaCoins />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Gross Merchandise Value</span>
              <span className="analytics-kpi-val">
                ₹{platformData.grossMerchandiseValue.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="analytics-kpi-sub">Total across all tenants</span>
            </div>
          </div>

          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--blue">
              <FaChartLine />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Platform Revenue (5%)</span>
              <span className="analytics-kpi-val">
                ₹{platformData.platformRevenue.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="analytics-kpi-sub">Platform take-rate cut</span>
            </div>
          </div>

          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--violet">
              <FaShoppingBag />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Total Orders</span>
              <span className="analytics-kpi-val">{platformData.totalOrders}</span>
              <span className="analytics-kpi-sub">
                {platformData.completedOrders} Delivered &bull; {platformData.cancelledOrders} Cancelled
              </span>
            </div>
          </div>

          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--amber">
              <FaStore />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Merchant Stores</span>
              <span className="analytics-kpi-val">
                {platformData.activeStores} / {platformData.totalStores}
              </span>
              <span className="analytics-kpi-sub">Active / Registered tenants</span>
            </div>
          </div>

          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--rose">
              <FaBoxes />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Apparel Catalog</span>
              <span className="analytics-kpi-val">{platformData.totalProducts}</span>
              <span className="analytics-kpi-sub">
                {platformData.totalStockUnits.toLocaleString()} Stock Units
              </span>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards Grid: Store Profitability Mode */}
      {activeMode === "store" && sellerData && (
        <div className="analytics-kpi-grid analytics-kpi-grid--financial">
          {/* Gross Revenue & COGS */}
          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--emerald">
              <FaCoins />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Gross Revenue</span>
              <span className="analytics-kpi-val">
                ₹{grossRevenue.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="analytics-kpi-sub" style={{ color: "#475569" }}>
                COGS: <strong>₹{cogs.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
              </span>
            </div>
          </div>

          {/* Gross Profit & Margin */}
          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--blue">
              <FaPercent />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Gross Profit &amp; Margin</span>
              <span className="analytics-kpi-val" style={{ color: "#0284c7" }}>
                ₹{grossProfit.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="analytics-kpi-sub">
                <span className="margin-pill margin-pill--green">
                  {grossProfitMargin.toFixed(2)}% Gross Margin
                </span>
              </span>
            </div>
          </div>

          {/* Net Profit & Margin */}
          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--emerald">
              <FaChartLine />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Net Profit (True Earnings)</span>
              <span className="analytics-kpi-val" style={{ color: "#059669" }}>
                ₹{netProfit.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="analytics-kpi-sub">
                <span className="margin-pill margin-pill--green">
                  {netProfitMargin.toFixed(2)}% Net Margin
                </span>
              </span>
            </div>
          </div>

          {/* Orders & AOV */}
          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--violet">
              <FaShoppingBag />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Orders &amp; AOV</span>
              <span className="analytics-kpi-val">{sellerData.totalOrders} Orders</span>
              <span className="analytics-kpi-sub">
                AOV: ₹{sellerData.averageOrderValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Tied-Up Dead-Stock Risk */}
          <div className="analytics-kpi-card">
            <div className="analytics-kpi-icon analytics-kpi-icon--rose">
              <FaWarehouse />
            </div>
            <div className="analytics-kpi-info">
              <span className="analytics-kpi-title">Dead-Stock Capital Tied Up</span>
              <span className="analytics-kpi-val" style={{ color: "#e11d48" }}>
                ₹{(sellerData.deadStock?.totalLockedCapital ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="analytics-kpi-sub">
                {sellerData.deadStock?.totalDeadStockSkus ?? 0} dormant SKUs ({sellerData.deadStock?.totalDeadStockUnits ?? 0} units)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Financial Deductions Breakdown Banner (Store Mode) */}
      {activeMode === "store" && (
        <div className="analytics-deductions-banner">
          <div className="analytics-deductions-header">
            <FaInfoCircle />
            <span>
              <strong>Net Profit Reconciliation Breakdown:</strong> Formula: [Gross Revenue] &minus; [COGS] &minus; [Taxes] &minus; [Returns Loss]
            </span>
          </div>
          <div className="analytics-deductions-chips">
            <span className="deduction-chip">
              Gross Revenue: <strong>₹{grossRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
            </span>
            <span className="deduction-chip deduction-chip--minus">
              &minus; COGS: <strong>₹{cogs.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
            </span>
            <span className="deduction-chip deduction-chip--minus">
              &minus; GST/Taxes: <strong>₹{totalTaxes.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
            </span>
            <span className="deduction-chip deduction-chip--minus">
              &minus; Returns Loss: <strong>₹{returnsLoss.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
            </span>
            <span className="deduction-chip deduction-chip--info">
              Platform Gateway (2%): <strong>₹{paymentGatewayFees.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
            </span>
            <span className="deduction-chip deduction-chip--equals">
              = Net Profit: <strong>₹{netProfit.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Two-Column Section: Financial Trend & Order Status Distribution */}
      <div className="analytics-two-col">
        {/* Financial & Revenue Trend Chart */}
        <div className="analytics-card">
          <div className="analytics-card__header">
            <h3 className="analytics-card__title">
              <FaChartLine />
              {activeMode === "platform"
                ? "Monthly Revenue Trend (Last 6 Months)"
                : "Multi-Granularity Profitability Trend"}
            </h3>

            {activeMode === "store" ? (
              <div className="granularity-switcher">
                {GRANULARITY_OPTIONS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`granularity-tab ${
                      selectedGranularity === g.id ? "granularity-tab--active" : ""
                    }`}
                    onClick={() => setSelectedGranularity(g.id)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="analytics-card__badge">Revenue (₹)</span>
            )}
          </div>

          <div className="analytics-chart-container">
            {activeMode === "platform" ? (
              <div className="analytics-bar-chart">
                {platformTrend.map((point, index) => {
                  const heightPercent =
                    point.amount > 0
                      ? Math.max(6, Math.round((point.amount / maxPlatformAmount) * 100))
                      : 4;

                  return (
                    <div key={index} className="analytics-bar-column">
                      <div className="analytics-chart-tooltip">
                        <span>₹{point.amount.toLocaleString("en-IN")}</span>
                        <span>{point.orderCount} order(s)</span>
                      </div>
                      <div
                        className="analytics-bar"
                        style={{ height: `${heightPercent}%` }}
                      />
                      <span className="analytics-bar-label">{point.label}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="analytics-bar-chart">
                {granularTrendSeries.map((point, index) => {
                  const revenueHeight =
                    point.revenue > 0
                      ? Math.max(6, Math.round((point.revenue / maxFinancialRevenue) * 100))
                      : 4;

                  const cogsHeight =
                    point.cogs > 0
                      ? Math.max(4, Math.round((point.cogs / maxFinancialRevenue) * 100))
                      : 2;

                  return (
                    <div key={index} className="analytics-bar-column">
                      <div className="analytics-chart-tooltip">
                        <strong>{point.periodLabel}</strong>
                        <span>Revenue: ₹{point.revenue.toLocaleString("en-IN")}</span>
                        <span>COGS: ₹{point.cogs.toLocaleString("en-IN")}</span>
                        <span>Gross Profit: ₹{point.grossProfit.toLocaleString("en-IN")}</span>
                        <span>Net Profit: ₹{point.netProfit.toLocaleString("en-IN")}</span>
                        <span>Orders: {point.orderCount}</span>
                      </div>
                      <div className="financial-grouped-bars">
                        <div
                          className="analytics-bar analytics-bar--revenue"
                          style={{ height: `${revenueHeight}%` }}
                          title={`Revenue: ₹${point.revenue}`}
                        />
                        {point.cogs > 0 && (
                          <div
                            className="analytics-bar analytics-bar--cogs"
                            style={{ height: `${cogsHeight}%` }}
                            title={`COGS: ₹${point.cogs}`}
                          />
                        )}
                      </div>
                      <span className="analytics-bar-label">{point.periodLabel}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {activeMode === "store" && (
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-box legend-box--blue" /> Gross Revenue
              </span>
              <span className="legend-item">
                <span className="legend-box legend-box--rose" /> Cost of Goods (COGS)
              </span>
            </div>
          )}
        </div>

        {/* Order Status Distribution */}
        <div className="analytics-card">
          <div className="analytics-card__header">
            <h3 className="analytics-card__title">
              <FaShoppingBag /> Order Status Breakdown
            </h3>
            <span className="analytics-card__badge">{totalStatusOrders} Total</span>
          </div>

          <div className="status-breakdown-list">
            {Object.entries(statusDistribution).map(([status, count]) => {
              const percentage =
                totalStatusOrders > 0
                  ? Math.round((count / totalStatusOrders) * 100)
                  : 0;

              return (
                <div key={status} className="status-breakdown-item">
                  <div className="status-breakdown-row">
                    <span>{status}</span>
                    <span>
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="status-progress-track">
                    <div
                      className={`status-progress-fill ${getStatusFillClass(status)}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Store Mode: Dead-Stock Inventory Risk Center */}
      {activeMode === "store" && sellerData?.deadStock && (
        <div className="analytics-card" style={{ marginBottom: "2rem" }}>
          <div className="analytics-card__header">
            <h3 className="analytics-card__title">
              <FaShieldAlt style={{ color: "#e11d48" }} /> Dead-Stock Inventory Risk Center (Tied-Up Capital)
            </h3>
            <span className="analytics-card__badge analytics-card__badge--danger">
              ₹{sellerData.deadStock.totalLockedCapital.toLocaleString("en-IN", { minimumFractionDigits: 2 })} Locked
            </span>
          </div>

          {sellerData.deadStock.deadStockItems.length > 0 ? (
            <div className="analytics-table-container">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Product &amp; SKU</th>
                    <th>Dormancy Period</th>
                    <th style={{ textAlign: "right" }}>Stock In Hand</th>
                    <th style={{ textAlign: "right" }}>Unit Cost Price</th>
                    <th style={{ textAlign: "right" }}>Total Locked Capital</th>
                    <th style={{ textAlign: "right" }}>Recommended Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sellerData.deadStock.deadStockItems.map((item) => (
                    <tr key={item.variantId}>
                      <td>
                        <div className="table-product-cell">
                          <img
                            src={item.imageUrl || "/default-image.jpg"}
                            alt={item.productName}
                            className="table-product-thumb"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "https://placehold.co/80x80/f1f5f9/475569?text=Item";
                            }}
                          />
                          <div>
                            <strong>{item.productName}</strong>
                            <div style={{ fontSize: "0.76rem", color: "#64748b" }}>
                              SKU: <code>{item.variantSku}</code>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="dormancy-badge">
                          {item.daysSinceListed} days idle (0 sales)
                        </span>
                      </td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>
                        {item.stockQuantity} units
                      </td>
                      <td style={{ textAlign: "right" }}>
                        ₹{item.unitCostPrice.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ textAlign: "right", fontWeight: 700, color: "#e11d48" }}>
                        ₹{item.lockedCapital.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <Link to="/coupons" className="link-liquidation">
                          Create Flash Coupon &rarr;
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="analytics-empty-state">
              <FaCheckCircle style={{ color: "#10b981" }} />
              <p>Excellent! No dead-stock detected. All stocked inventory has generated sales.</p>
            </div>
          )}
        </div>
      )}

      {/* Store Mode: Customer Returns & Refund Loss Center */}
      {activeMode === "store" && sellerData?.returnRateAnalytics && (
        <div className="analytics-card" style={{ marginBottom: "2rem" }}>
          <div className="analytics-card__header">
            <h3 className="analytics-card__title">
              <FaUndoAlt style={{ color: "#f59e0b" }} /> Customer Returns &amp; Refund Loss Center
            </h3>
            <span className="analytics-card__badge">
              Return Rate: {sellerData.returnRateAnalytics.returnRatePercentage.toFixed(2)}%
            </span>
          </div>

          <div className="returns-analytics-grid">
            <div className="returns-kpi-subpanel">
              <div className="returns-kpi-stat">
                <span className="returns-kpi-stat__label">Total Return Requests</span>
                <span className="returns-kpi-stat__value">
                  {sellerData.returnRateAnalytics.totalReturnRequests}
                </span>
                <span className="returns-kpi-stat__sub">
                  From {sellerData.returnRateAnalytics.totalReturnedOrders} unique orders
                </span>
              </div>
              <div className="returns-kpi-stat">
                <span className="returns-kpi-stat__label">Total Refund Capital Loss</span>
                <span className="returns-kpi-stat__value" style={{ color: "#e11d48" }}>
                  ₹{sellerData.returnRateAnalytics.totalRefundedAmount.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="returns-kpi-stat__sub">
                  Deducted directly from Net Profit
                </span>
              </div>
            </div>

            <div className="returns-reasons-panel">
              <h4 className="returns-reasons-title">Return Reasons Breakdown</h4>
              {Object.entries(sellerData.returnRateAnalytics.reasonBreakdown).length > 0 ? (
                <div className="reasons-list">
                  {Object.entries(sellerData.returnRateAnalytics.reasonBreakdown).map(
                    ([reason, count]) => {
                      const totalReasons = sellerData.returnRateAnalytics!.totalReturnRequests;
                      const pct = totalReasons > 0 ? Math.round((count / totalReasons) * 100) : 0;
                      return (
                        <div key={reason} className="reason-item">
                          <div className="reason-header">
                            <span>{reason}</span>
                            <span>
                              {count} case(s) ({pct}%)
                            </span>
                          </div>
                          <div className="reason-progress-track">
                            <div
                              className="reason-progress-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              ) : (
                <div className="analytics-empty-state" style={{ padding: "1.5rem" }}>
                  <FaCheckCircle style={{ color: "#10b981" }} />
                  <p>Zero customer returns recorded for this period.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Platform Mode: Tenant Leaderboard */}
      {activeMode === "platform" && platformData && (
        <div className="analytics-card" style={{ marginBottom: "2rem" }}>
          <div className="analytics-card__header">
            <h3 className="analytics-card__title">
              <FaTrophy style={{ color: "#f59e0b" }} /> Tenant Performance Leaderboard
            </h3>
            <span className="analytics-card__badge">
              {platformData.tenantLeaderboard.length} Stores
            </span>
          </div>

          <div className="analytics-table-container">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Store / Merchant</th>
                  <th>Store Slug</th>
                  <th style={{ textAlign: "right" }}>Total Orders</th>
                  <th style={{ textAlign: "right" }}>Active Products</th>
                  <th style={{ textAlign: "right" }}>Gross Merchandise Value</th>
                </tr>
              </thead>
              <tbody>
                {platformData.tenantLeaderboard.map((tenantItem, index) => (
                  <tr key={tenantItem.tenantId}>
                    <td>
                      <strong>#{index + 1}</strong>
                    </td>
                    <td>
                      <strong>{tenantItem.storeName}</strong>
                    </td>
                    <td>
                      <code>{tenantItem.slug}</code>
                    </td>
                    <td style={{ textAlign: "right" }}>{tenantItem.totalOrders}</td>
                    <td style={{ textAlign: "right" }}>{tenantItem.activeProducts}</td>
                    <td style={{ textAlign: "right", fontWeight: 700, color: "#059669" }}>
                      ₹{tenantItem.grossMerchandiseValue.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Platform Mode: Automated Background Operations & Cron Worker */}
      {activeMode === "platform" && (
        <div className="analytics-card" style={{ marginBottom: "2rem" }}>
          <div className="analytics-card__header">
            <h3 className="analytics-card__title">
              <FaCogs style={{ color: "#3b82f6" }} /> Automated Background Operations &amp; Cron Worker
            </h3>
            <span
              className={`stock-badge ${
                backgroundJobStatus?.isRunning
                  ? "stock-badge--low"
                  : backgroundJobStatus?.isEnabled
                  ? "stock-badge--healthy"
                  : "stock-badge--out"
              }`}
            >
              {backgroundJobStatus?.isRunning
                ? "● Running Cycle..."
                : backgroundJobStatus?.isEnabled
                ? "● Scheduled & Active"
                : "● Disabled"}
            </span>
          </div>

          <div className="cron-telemetry-grid">
            <div className="cron-telemetry-item">
              <span className="cron-telemetry-label">Execution Cadence</span>
              <span className="cron-telemetry-val">
                Every {backgroundJobStatus?.intervalHours ?? 24} Hours
              </span>
              <span className="cron-telemetry-sub">Native ASP.NET Core BackgroundService</span>
            </div>
            <div className="cron-telemetry-item">
              <span className="cron-telemetry-label">Last Operations Sweep</span>
              <span className="cron-telemetry-val">
                {backgroundJobStatus?.lastRunUtc
                  ? new Date(backgroundJobStatus.lastRunUtc).toLocaleString()
                  : "Pending Initial Run"}
              </span>
              <span className="cron-telemetry-sub">UTC Timestamp</span>
            </div>
            <div className="cron-telemetry-item">
              <span className="cron-telemetry-label">Next Scheduled Run</span>
              <span className="cron-telemetry-val">
                {backgroundJobStatus?.nextRunUtc
                  ? new Date(backgroundJobStatus.nextRunUtc).toLocaleString()
                  : "N/A"}
              </span>
              <span className="cron-telemetry-sub">Automated Timer Tick</span>
            </div>
            <div className="cron-telemetry-item">
              <span className="cron-telemetry-label">Total Cycles Completed</span>
              <span className="cron-telemetry-val">
                {backgroundJobStatus?.runCount ?? 0}
              </span>
              <span className="cron-telemetry-sub">Operational Sweeps</span>
            </div>
          </div>

          {backgroundJobStatus?.lastExecutionSummary && (
            <div className="cron-summary-banner">
              <FaCheckCircle style={{ color: "#10b981", flexShrink: 0, marginTop: "2px" }} />
              <div>
                <strong>Latest Run Summary:</strong>
                <p>{backgroundJobStatus.lastExecutionSummary}</p>
              </div>
            </div>
          )}

          {backgroundJobStatus?.lastError && (
            <div className="cron-error-banner">
              <FaExclamationTriangle style={{ color: "#ef4444", flexShrink: 0, marginTop: "2px" }} />
              <div>
                <strong>Worker Alert:</strong>
                <p>{backgroundJobStatus.lastError}</p>
              </div>
            </div>
          )}

          <div className="cron-action-footer">
            <button
              type="button"
              className="btn-cron-run"
              onClick={handleRunJobNow}
              disabled={runningJobNow || backgroundJobStatus?.isRunning}
            >
              <FaSyncAlt className={runningJobNow ? "spin" : ""} />
              <span>{runningJobNow ? "Running Operations Sweep..." : "Run Operations Sweep Now"}</span>
            </button>
            <span className="cron-action-hint">
              Manually triggers multi-tenant low-stock scans and expired coupon cleanups across all active stores.
            </span>
          </div>
        </div>
      )}

      {/* Store Mode: Top-Selling SKUs with Margin Intelligence */}
      {activeMode === "store" && sellerData && (
        <div className="analytics-card" style={{ marginBottom: "2rem" }}>
          <div className="analytics-card__header">
            <h3 className="analytics-card__title">
              <FaTrophy style={{ color: "#f59e0b" }} /> Top-Selling Apparel SKUs (Revenue &amp; Margin Performance)
            </h3>
            <span className="analytics-card__badge">Ranked by Revenue</span>
          </div>

          {sellerData.topSellingProducts.length > 0 ? (
            <div className="analytics-table-container">
              <table className="analytics-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th style={{ textAlign: "right" }}>Units Sold</th>
                    <th style={{ textAlign: "right" }}>Gross Revenue</th>
                    <th style={{ textAlign: "right" }}>Direct COGS</th>
                    <th style={{ textAlign: "right" }}>Gross Profit</th>
                    <th style={{ textAlign: "right" }}>Margin %</th>
                    <th style={{ textAlign: "right" }}>Stock Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sellerData.topSellingProducts.map((p) => {
                    const prodCogs = p.costOfGoods ?? 0;
                    const prodProfit = p.grossProfit ?? Math.max(0, p.revenue - prodCogs);
                    const prodMargin = p.grossMarginPercentage ?? (p.revenue > 0 ? (prodProfit / p.revenue) * 100 : 0);

                    return (
                      <tr key={p.productId}>
                        <td>
                          <div className="table-product-cell">
                            <img
                              src={p.imageUrl || "/default-image.jpg"}
                              alt={p.productName}
                              className="table-product-thumb"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "https://placehold.co/80x80/f1f5f9/475569?text=Apparel";
                              }}
                            />
                            <div>
                              <strong>{p.productName}</strong>
                              <div style={{ fontSize: "0.76rem", color: "#64748b" }}>
                                Product #{p.productId}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: "right", fontWeight: 600 }}>
                          {p.unitsSold}
                        </td>
                        <td style={{ textAlign: "right", fontWeight: 700, color: "#0f172a" }}>
                          ₹{p.revenue.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td style={{ textAlign: "right", color: "#64748b" }}>
                          ₹{prodCogs.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td style={{ textAlign: "right", fontWeight: 700, color: "#059669" }}>
                          ₹{prodProfit.toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <span
                            className={`margin-pill ${
                              prodMargin >= 40
                                ? "margin-pill--green"
                                : prodMargin >= 20
                                ? "margin-pill--amber"
                                : "margin-pill--red"
                            }`}
                          >
                            {prodMargin.toFixed(1)}%
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <span
                            className={`stock-badge ${
                              p.remainingStock > 5
                                ? "stock-badge--healthy"
                                : p.remainingStock > 0
                                ? "stock-badge--low"
                                : "stock-badge--out"
                            }`}
                          >
                            {p.remainingStock} in stock
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="analytics-empty-state">
              <FaShoppingBag />
              <p>No sales recorded yet for top products ranking.</p>
            </div>
          )}
        </div>
      )}

      {/* Inventory Health & Low-Stock Alert Center */}
      <div className="analytics-card">
        <div className="analytics-card__header">
          <h3 className="analytics-card__title">
            <FaWarehouse /> Inventory Health &amp; Low-Stock Alert Center
          </h3>
          <span className="analytics-card__badge">Threshold: &le; 5 units</span>
        </div>

        {lowStockItems.length > 0 ? (
          <div className="analytics-table-container">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Product / Variant</th>
                  <th>Color</th>
                  <th>Size</th>
                  <th style={{ textAlign: "right" }}>Price</th>
                  <th style={{ textAlign: "right" }}>Stock Status</th>
                  <th style={{ textAlign: "right" }}>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {lowStockItems.map((item) => (
                  <tr key={item.productVariantId}>
                    <td>
                      <div className="table-product-cell">
                        <img
                          src={item.imageUrl || "/default-image.jpg"}
                          alt={item.productName}
                          className="table-product-thumb"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "https://placehold.co/80x80/f1f5f9/475569?text=Item";
                          }}
                        />
                        <div>
                          <strong>{item.productName}</strong>
                          <div style={{ fontSize: "0.76rem", color: "#64748b" }}>
                            Variant #{item.productVariantId}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{item.colorName || "Standard"}</td>
                    <td>{item.sizeName || "Universal"}</td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>
                      ₹{item.price.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <span
                        className={`stock-badge ${
                          item.currentInventory === 0
                            ? "stock-badge--out"
                            : "stock-badge--low"
                        }`}
                      >
                        {item.currentInventory === 0
                          ? "Out of Stock (0)"
                          : `CRITICAL: ${item.currentInventory} left`}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <Link to="/productList" className="link-restock">
                        Restock &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="analytics-empty-state">
            <FaCheckCircle style={{ color: "#10b981" }} />
            <p>All product variants currently have healthy inventory levels (&gt; 5 units).</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
