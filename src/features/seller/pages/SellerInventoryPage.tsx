import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./SellerPages.css";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../../../Store/ConfigureStore";
import { fetchProducts } from "../../../Store/EntitySlices";
import { Product } from "../../../Types/Interface/IProduct";
import { useTenant } from "../../../Context/TenantContext";
import {
  getInventoryLedger,
  adjustInventoryStock,
  InventoryTransactionDto,
  InventoryTransactionType,
} from "../../../Services/inventoryService";
import {
  FaSearch,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaBoxOpen,
  FaUserCheck,
  FaShoppingBag,
  FaWarehouse,
  FaChartLine,
  FaHistory,
  FaPlus,
  FaTimes,
  FaArrowUp,
  FaArrowDown,
  FaBoxes,
  FaFileInvoiceDollar,
} from "react-icons/fa";

interface InventoryItem {
  variantId: number;
  productId: number;
  productTitle: string;
  category: string;
  sku: string;
  size: string;
  color: string;
  price: number;
  costPrice: number;
  inventory: number;
  image: string;
}

export const SellerInventoryPage: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const { tenant, activeSlug } = useTenant();
  const dispatch = useDispatch<AppDispatch>();

  const currentSlug = storeSlug || activeSlug || "style-thread";
  const storeName = tenant?.storeName || currentSlug.replace(/-/g, " ");

  const [activeTab, setActiveTab] = useState<"SKU_HEALTH" | "LEDGER">("SKU_HEALTH");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");

  // Ledger state
  const [ledgerTransactions, setLedgerTransactions] = useState<InventoryTransactionDto[]>([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState<string>("ALL");
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerTotalCount, setLedgerTotalCount] = useState(0);

  // Stock Adjustment Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submittingAdjustment, setSubmittingAdjustment] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);
  const [adjustForm, setAdjustForm] = useState<{
    variantId: number;
    transactionType: InventoryTransactionType;
    quantity: number;
    unitCostPrice: string;
    referenceNumber: string;
    notes: string;
  }>({
    variantId: 0,
    transactionType: InventoryTransactionType.StockIn,
    quantity: 10,
    unitCostPrice: "",
    referenceNumber: "",
    notes: "",
  });

  const productState = useSelector((state: RootState) => state.products);
  const products: Product[] = Array.isArray(productState.list) ? productState.list : [];
  const loading = productState.loading;

  useEffect(() => {
    dispatch(fetchProducts({}));
  }, [dispatch, currentSlug]);

  const loadLedger = async (page: number = 1, typeFilter: string = ledgerTypeFilter) => {
    try {
      setLedgerLoading(true);
      const parsedType =
        typeFilter !== "ALL" ? (Number(typeFilter) as InventoryTransactionType) : undefined;
      const res = await getInventoryLedger({
        pageNumber: page,
        pageSize: 15,
        transactionType: parsedType,
        slug: currentSlug,
      });
      setLedgerTransactions(res.transactions);
      setLedgerTotalCount(res.totalCount);
      setLedgerPage(page);
    } catch (err: any) {
      console.error("Failed to load inventory ledger:", err);
    } finally {
      setLedgerLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "LEDGER") {
      loadLedger(ledgerPage, ledgerTypeFilter);
    }
  }, [activeTab, ledgerPage, ledgerTypeFilter, currentSlug]);

  // Flatten all product variants into SKU items
  const inventoryItems: InventoryItem[] = (products || []).flatMap((product: Product) =>
    (product.productVariants || []).map((v: any) => ({
      variantId: v.productVariantId || 0,
      productId: product.productId || 0,
      productTitle: product.name || "",
      category: (product as any).category || (product as any).categoryName || "",
      sku: v.variantSKU || v.sku || `SKU-${product.productId}-${v.size || "M"}-${v.color || "DEF"}`,
      size: v.size || (v.productVariantSizes?.[0]?.size?.sizeName ?? "Standard"),
      color: v.color || (v.colorId ? `Color #${v.colorId}` : "Default"),
      price: v.price || 0,
      costPrice: v.costPrice || product.costPrice || 0,
      inventory: v.inventory ?? 0,
      image: v.image?.[0] || v.image || (product.productVariants?.[0]?.image?.[0] ?? ""),
    }))
  );

  const filteredItems = inventoryItems.filter((item) => {
    const matchesSearch =
      item.productTitle.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === "LOW") return item.inventory > 0 && item.inventory <= 5;
    if (filter === "OUT") return item.inventory === 0;
    return true;
  });

  const totalSKUs = inventoryItems.length;
  const inStockCount = inventoryItems.filter((i) => i.inventory > 5).length;
  const lowStockCount = inventoryItems.filter((i) => i.inventory > 0 && i.inventory <= 5).length;
  const outOfStockCount = inventoryItems.filter((i) => i.inventory === 0).length;
  const criticalItems = inventoryItems.filter((i) => i.inventory <= 5);

  const handleOpenAdjustModal = (item?: InventoryItem) => {
    setModalError(null);
    setModalSuccess(null);
    if (item) {
      setAdjustForm({
        variantId: item.variantId,
        transactionType: InventoryTransactionType.StockIn,
        quantity: 10,
        unitCostPrice: item.costPrice > 0 ? String(item.costPrice) : "",
        referenceNumber: `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        notes: "Inbound replenishment received",
      });
    } else {
      const firstItem = inventoryItems[0];
      setAdjustForm({
        variantId: firstItem?.variantId || 0,
        transactionType: InventoryTransactionType.StockIn,
        quantity: 10,
        unitCostPrice: firstItem?.costPrice ? String(firstItem.costPrice) : "",
        referenceNumber: `ADJ-${new Date().toISOString().slice(0, 10)}`,
        notes: "Manual inventory stock adjustment",
      });
    }
    setIsModalOpen(true);
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustForm.variantId) {
      setModalError("Please select an item variant.");
      return;
    }
    if (adjustForm.quantity <= 0) {
      setModalError("Quantity must be greater than zero.");
      return;
    }

    // Determine sign: StockIn is positive (+), DamageAdjustment is negative (-)
    let delta = Math.abs(adjustForm.quantity);
    if (adjustForm.transactionType === InventoryTransactionType.DamageAdjustment) {
      delta = -delta;
      const target = inventoryItems.find((i) => i.variantId === adjustForm.variantId);
      if (target && target.inventory < Math.abs(delta)) {
        setModalError(`Cannot reduce stock by ${Math.abs(delta)}. Current stock is only ${target.inventory}.`);
        return;
      }
    }

    try {
      setSubmittingAdjustment(true);
      setModalError(null);
      await adjustInventoryStock(
        {
          productVariantId: adjustForm.variantId,
          transactionType: adjustForm.transactionType,
          quantityDelta: delta,
          unitCostPrice: adjustForm.unitCostPrice ? Number(adjustForm.unitCostPrice) : undefined,
          referenceNumber: adjustForm.referenceNumber.trim() || undefined,
          notes: adjustForm.notes.trim() || undefined,
        },
        currentSlug
      );

      setModalSuccess("Stock adjustment recorded in immutable ledger successfully!");
      // Refresh products and ledger
      dispatch(fetchProducts({}));
      if (activeTab === "LEDGER") {
        loadLedger(1, ledgerTypeFilter);
      }
      setTimeout(() => {
        setIsModalOpen(false);
      }, 1200);
    } catch (err: any) {
      setModalError(err.message || "Failed to adjust inventory.");
    } finally {
      setSubmittingAdjustment(false);
    }
  };

  const getTransactionTypeBadge = (type: InventoryTransactionType) => {
    switch (type) {
      case InventoryTransactionType.StockIn:
        return { label: "Stock In", bg: "#dcfce7", color: "#15803d", icon: <FaArrowUp size={10} /> };
      case InventoryTransactionType.SaleStockOut:
        return { label: "Sale Stock Out", bg: "#e0f2fe", color: "#0369a1", icon: <FaArrowDown size={10} /> };
      case InventoryTransactionType.DamageAdjustment:
        return { label: "Damage Write-Off", bg: "#fee2e2", color: "#b91c1c", icon: <FaTimesCircle size={10} /> };
      case InventoryTransactionType.ReturnRestock:
        return { label: "Return Restock", bg: "#fef3c7", color: "#b45309", icon: <FaArrowUp size={10} /> };
      case InventoryTransactionType.AuditCorrection:
        return { label: "Audit Correction", bg: "#f3e8ff", color: "#7e22ce", icon: <FaHistory size={10} /> };
      default:
        return { label: "Adjustment", bg: "#f3f4f6", color: "#374151", icon: null };
    }
  };

  return (
    <div className="seller-page-wrapper">
      {/* Header */}
      <div className="seller-page-header">
        <div className="seller-header-title-group">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <span
              style={{
                backgroundColor: "#e0f2fe",
                color: "#0369a1",
                fontSize: "0.75rem",
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: "4px",
                letterSpacing: "0.04em",
              }}
            >
              SELLER OPERATIONS
            </span>
            <span style={{ fontSize: "0.85rem", color: "#6b7280" }}>
              • {storeName} ({currentSlug})
            </span>
          </div>
          <h1>Inventory Health & Ledger</h1>
          <p>
            Real-time SKU stock levels, automated low-stock warnings, and immutable inventory movement ledger for <strong>{storeName}</strong>.
          </p>
        </div>

        <div className="seller-header-actions">
          <button
            onClick={() => handleOpenAdjustModal()}
            className="btn-seller-primary"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
          >
            <FaPlus size={12} /> Record Stock Adjustment
          </button>
        </div>
      </div>

      {/* Quick Nav Bar */}
      <div className="seller-quick-nav">
        <Link to={`/store/${currentSlug}/seller/dashboard`} className="seller-quick-nav-link">
          <FaUserCheck size={13} />
          <span>Dashboard Overview</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/products`} className="seller-quick-nav-link">
          <FaBoxOpen size={13} />
          <span>Manage Products</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/orders`} className="seller-quick-nav-link">
          <FaShoppingBag size={13} />
          <span>Manage Orders</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/inventory`} className="seller-quick-nav-link active">
          <FaWarehouse size={13} />
          <span>Inventory & Ledger</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/analytics`} className="seller-quick-nav-link">
          <FaChartLine size={13} />
          <span>Store Analytics</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/billing`} className="seller-quick-nav-link">
          <FaFileInvoiceDollar size={13} />
          <span>Invoices & Billing</span>
        </Link>
      </div>

      {/* ── Real-Time Low-Stock Alert Warning Banner ── */}
      {criticalItems.length > 0 && (
        <div
          style={{
            backgroundColor: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "10px",
            padding: "1rem 1.25rem",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "1rem",
            boxShadow: "0 1px 3px rgba(245, 158, 11, 0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.85rem" }}>
            <FaExclamationTriangle style={{ color: "#d97706", fontSize: "1.35rem", marginTop: "2px" }} />
            <div>
              <div style={{ fontWeight: 700, color: "#92400e", fontSize: "0.95rem", marginBottom: "0.2rem" }}>
                Low Stock Warning: {criticalItems.length} SKU(s) Need Immediate Replenishment
              </div>
              <div style={{ fontSize: "0.85rem", color: "#b45309", lineHeight: "1.4" }}>
                {criticalItems.slice(0, 3).map((item, idx) => (
                  <span key={item.sku}>
                    <strong>{item.productTitle}</strong> ({item.sku}:{" "}
                    <span style={{ color: item.inventory === 0 ? "#b91c1c" : "#b45309", fontWeight: 700 }}>
                      {item.inventory} units left
                    </span>
                    ){idx < Math.min(criticalItems.length, 3) - 1 ? ", " : ""}
                  </span>
                ))}
                {criticalItems.length > 3 && ` and ${criticalItems.length - 3} other items.`}
              </div>
            </div>
          </div>
          <button
            onClick={() => handleOpenAdjustModal(criticalItems[0])}
            style={{
              backgroundColor: "#d97706",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              padding: "0.45rem 0.85rem",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Quick Replenish
          </button>
        </div>
      )}

      {/* KPI Stats */}
      <div className="seller-stats-grid">
        <div className="seller-stat-card">
          <div className="seller-stat-icon blue">
            <FaWarehouse />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Total SKUs</span>
            <span className="seller-stat-value">{totalSKUs}</span>
            <span className="seller-stat-subtext">Active variant SKUs</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon emerald">
            <FaCheckCircle />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Healthy Stock</span>
            <span className="seller-stat-value">{inStockCount}</span>
            <span className="seller-stat-subtext">6+ units available</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon amber">
            <FaExclamationTriangle />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Low Stock</span>
            <span className="seller-stat-value">{lowStockCount}</span>
            <span className="seller-stat-subtext">1 to 5 units left</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon purple" style={{ color: "#ef4444", backgroundColor: "#fee2e2" }}>
            <FaTimesCircle />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Out of Stock</span>
            <span className="seller-stat-value">{outOfStockCount}</span>
            <span className="seller-stat-subtext">Zero inventory units</span>
          </div>
        </div>
      </div>

      {/* ── Tabs Navigation ── */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem", borderBottom: "1px solid #e5e7eb" }}>
        <button
          onClick={() => setActiveTab("SKU_HEALTH")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1.25rem",
            fontSize: "0.9rem",
            fontWeight: 700,
            border: "none",
            borderBottom: activeTab === "SKU_HEALTH" ? "3px solid #0284c7" : "3px solid transparent",
            color: activeTab === "SKU_HEALTH" ? "#0284c7" : "#6b7280",
            backgroundColor: "transparent",
            cursor: "pointer",
          }}
        >
          <FaBoxes /> Active SKU Stock & Health ({totalSKUs})
        </button>
        <button
          onClick={() => setActiveTab("LEDGER")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1.25rem",
            fontSize: "0.9rem",
            fontWeight: 700,
            border: "none",
            borderBottom: activeTab === "LEDGER" ? "3px solid #0284c7" : "3px solid transparent",
            color: activeTab === "LEDGER" ? "#0284c7" : "#6b7280",
            backgroundColor: "transparent",
            cursor: "pointer",
          }}
        >
          <FaHistory /> Stock Movement Ledger (Audit Log)
        </button>
      </div>

      {/* ── TAB 1: ACTIVE SKU STOCK & HEALTH ── */}
      {activeTab === "SKU_HEALTH" && (
        <div className="seller-content-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
              marginBottom: "1.25rem",
            }}
          >
            <div style={{ position: "relative", minWidth: "260px", flex: 1 }}>
              <FaSearch
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#9ca3af",
                }}
              />
              <input
                type="text"
                placeholder="Search by product name or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.55rem 0.75rem 0.55rem 2.25rem",
                  borderRadius: "8px",
                  border: "1px solid #d1d5db",
                  fontSize: "0.875rem",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                onClick={() => setFilter("ALL")}
                className={`seller-quick-nav-link ${filter === "ALL" ? "active" : ""}`}
                style={{ border: "1px solid #d1d5db", cursor: "pointer" }}
              >
                All ({totalSKUs})
              </button>
              <button
                onClick={() => setFilter("LOW")}
                className={`seller-quick-nav-link ${filter === "LOW" ? "active" : ""}`}
                style={{ border: "1px solid #d1d5db", cursor: "pointer" }}
              >
                Low Stock ({lowStockCount})
              </button>
              <button
                onClick={() => setFilter("OUT")}
                className={`seller-quick-nav-link ${filter === "OUT" ? "active" : ""}`}
                style={{ border: "1px solid #d1d5db", cursor: "pointer" }}
              >
                Out of Stock ({outOfStockCount})
              </button>
            </div>
          </div>

          {/* Inventory Table */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #e5e7eb", textAlign: "left", color: "#4b5563" }}>
                  <th style={{ padding: "0.75rem" }}>Product & Variant</th>
                  <th style={{ padding: "0.75rem" }}>SKU</th>
                  <th style={{ padding: "0.75rem" }}>Sale Price</th>
                  <th style={{ padding: "0.75rem" }}>Cost (COGS)</th>
                  <th style={{ padding: "0.75rem" }}>Current Stock</th>
                  <th style={{ padding: "0.75rem" }}>Status</th>
                  <th style={{ padding: "0.75rem", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}>
                      Loading inventory data...
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}>
                      No matching inventory items found.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    let badgeColor = "#10b981";
                    let badgeBg = "#d1fae5";
                    let statusText = "Healthy";

                    if (item.inventory === 0) {
                      badgeColor = "#ef4444";
                      badgeBg = "#fee2e2";
                      statusText = "Out of Stock";
                    } else if (item.inventory <= 5) {
                      badgeColor = "#f59e0b";
                      badgeBg = "#fef3c7";
                      statusText = "Low Stock";
                    }

                    return (
                      <tr key={item.sku} style={{ borderBottom: "1px solid #f3f4f6" }}>
                        <td style={{ padding: "0.75rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.productTitle}
                              style={{ width: "40px", height: "40px", borderRadius: "6px", objectFit: "cover" }}
                            />
                          ) : (
                            <div style={{ width: "40px", height: "40px", borderRadius: "6px", backgroundColor: "#f3f4f6" }} />
                          )}
                          <div>
                            <div style={{ fontWeight: 600, color: "#111827" }}>{item.productTitle}</div>
                            <div style={{ fontSize: "0.75rem", color: "#6b7280" }}>
                              Size: {item.size} • Color: {item.color}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "0.75rem", fontFamily: "monospace", color: "#374151" }}>{item.sku}</td>
                        <td style={{ padding: "0.75rem", fontWeight: 600 }}>₹{item.price.toLocaleString("en-IN")}</td>
                        <td style={{ padding: "0.75rem", color: "#15803d", fontWeight: 600 }}>
                          {item.costPrice > 0 ? `₹${item.costPrice.toLocaleString("en-IN")}` : "—"}
                        </td>
                        <td style={{ padding: "0.75rem", fontWeight: 700 }}>{item.inventory} units</td>
                        <td style={{ padding: "0.75rem" }}>
                          <span
                            style={{
                              backgroundColor: badgeBg,
                              color: badgeColor,
                              padding: "3px 8px",
                              borderRadius: "4px",
                              fontSize: "0.75rem",
                              fontWeight: 700,
                            }}
                          >
                            {statusText}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem", textAlign: "right" }}>
                          <button
                            onClick={() => handleOpenAdjustModal(item)}
                            style={{
                              backgroundColor: "#f0f9ff",
                              color: "#0369a1",
                              border: "1px solid #bae6fd",
                              borderRadius: "6px",
                              padding: "0.35rem 0.65rem",
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 2: STOCK MOVEMENT LEDGER (AUDIT LOG) ── */}
      {activeTab === "LEDGER" && (
        <div className="seller-content-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
              marginBottom: "1.25rem",
            }}
          >
            <div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#111827", margin: "0 0 0.25rem" }}>
                Immutable Stock Movement Ledger
              </h3>
              <p style={{ fontSize: "0.825rem", color: "#6b7280", margin: 0 }}>
                Complete verifiable audit log of inbound shipments, sales decrements, and merchant adjustments.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ fontSize: "0.8rem", color: "#6b7280" }}>Filter Type:</span>
              <select
                value={ledgerTypeFilter}
                onChange={(e) => {
                  setLedgerTypeFilter(e.target.value);
                  setLedgerPage(1);
                }}
                style={{
                  padding: "0.45rem 0.75rem",
                  borderRadius: "6px",
                  border: "1px solid #d1d5db",
                  fontSize: "0.85rem",
                  backgroundColor: "#ffffff",
                }}
              >
                <option value="ALL">All Movement Types</option>
                <option value={String(InventoryTransactionType.StockIn)}>Stock In (Receiving)</option>
                <option value={String(InventoryTransactionType.SaleStockOut)}>Sale Stock Out (Orders)</option>
                <option value={String(InventoryTransactionType.DamageAdjustment)}>Damage Write-Off</option>
                <option value={String(InventoryTransactionType.ReturnRestock)}>Return Restock</option>
                <option value={String(InventoryTransactionType.AuditCorrection)}>Audit Correction</option>
              </select>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #e5e7eb", textAlign: "left", color: "#4b5563" }}>
                  <th style={{ padding: "0.75rem" }}>Date & Time</th>
                  <th style={{ padding: "0.75rem" }}>Movement Type</th>
                  <th style={{ padding: "0.75rem" }}>Product & SKU</th>
                  <th style={{ padding: "0.75rem" }}>Quantity Delta</th>
                  <th style={{ padding: "0.75rem" }}>Resulting Stock</th>
                  <th style={{ padding: "0.75rem" }}>Unit Cost</th>
                  <th style={{ padding: "0.75rem" }}>Reference / Order</th>
                  <th style={{ padding: "0.75rem" }}>Audit Notes</th>
                </tr>
              </thead>
              <tbody>
                {ledgerLoading ? (
                  <tr>
                    <td colSpan={8} style={{ padding: "2.5rem", textAlign: "center", color: "#6b7280" }}>
                      Loading ledger entries...
                    </td>
                  </tr>
                ) : ledgerTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ padding: "2.5rem", textAlign: "center", color: "#6b7280" }}>
                      No inventory ledger records found.
                    </td>
                  </tr>
                ) : (
                  ledgerTransactions.map((tx) => {
                    const badge = getTransactionTypeBadge(tx.transactionType);
                    const isPositive = tx.quantityDelta > 0;
                    return (
                      <tr key={tx.transactionId} style={{ borderBottom: "1px solid #f3f4f6" }}>
                        <td style={{ padding: "0.75rem", color: "#6b7280", whiteSpace: "nowrap" }}>
                          {new Date(tx.createdAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                        <td style={{ padding: "0.75rem" }}>
                          <span
                            style={{
                              backgroundColor: badge.bg,
                              color: badge.color,
                              padding: "3px 8px",
                              borderRadius: "4px",
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            {badge.icon} {badge.label}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem" }}>
                          <div style={{ fontWeight: 600, color: "#111827" }}>
                            {tx.productName || `Variant #${tx.productVariantId}`}
                          </div>
                          <div style={{ fontSize: "0.75rem", fontFamily: "monospace", color: "#6b7280" }}>
                            {tx.variantSKU || `VAR-${tx.productVariantId}`}
                          </div>
                        </td>
                        <td style={{ padding: "0.75rem", fontWeight: 700 }}>
                          <span
                            style={{
                              color: isPositive ? "#15803d" : "#b91c1c",
                              backgroundColor: isPositive ? "#dcfce7" : "#fee2e2",
                              padding: "2px 6px",
                              borderRadius: "4px",
                            }}
                          >
                            {isPositive ? `+${tx.quantityDelta}` : tx.quantityDelta}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem", fontWeight: 700, color: "#111827" }}>
                          {tx.resultingStock} units
                        </td>
                        <td style={{ padding: "0.75rem", color: "#15803d", fontWeight: 600 }}>
                          {tx.unitCostPrice ? `₹${tx.unitCostPrice.toLocaleString("en-IN")}` : "—"}
                        </td>
                        <td style={{ padding: "0.75rem", fontFamily: "monospace", fontSize: "0.75rem", color: "#4b5563" }}>
                          {tx.referenceNumber || "—"}
                        </td>
                        <td style={{ padding: "0.75rem", color: "#4b5563", fontSize: "0.8rem", maxWidth: "220px" }}>
                          {tx.notes || "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Ledger Pagination */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "1.25rem",
              paddingTop: "0.75rem",
              borderTop: "1px solid #f3f4f6",
              fontSize: "0.85rem",
              color: "#6b7280",
            }}
          >
            <div>
              Showing {ledgerTransactions.length} of {ledgerTotalCount} transactions
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                disabled={ledgerPage <= 1}
                onClick={() => setLedgerPage((p) => Math.max(1, p - 1))}
                style={{
                  padding: "0.35rem 0.75rem",
                  borderRadius: "6px",
                  border: "1px solid #d1d5db",
                  backgroundColor: ledgerPage <= 1 ? "#f3f4f6" : "#ffffff",
                  cursor: ledgerPage <= 1 ? "not-allowed" : "pointer",
                }}
              >
                Previous
              </button>
              <span style={{ padding: "0.35rem 0.5rem", fontWeight: 600 }}>Page {ledgerPage}</span>
              <button
                disabled={ledgerTransactions.length < 15 || ledgerPage * 15 >= ledgerTotalCount}
                onClick={() => setLedgerPage((p) => p + 1)}
                style={{
                  padding: "0.35rem 0.75rem",
                  borderRadius: "6px",
                  border: "1px solid #d1d5db",
                  backgroundColor:
                    ledgerTransactions.length < 15 || ledgerPage * 15 >= ledgerTotalCount ? "#f3f4f6" : "#ffffff",
                  cursor:
                    ledgerTransactions.length < 15 || ledgerPage * 15 >= ledgerTotalCount ? "not-allowed" : "pointer",
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STOCK ADJUSTMENT MODAL ── */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              maxWidth: "520px",
              width: "100%",
              padding: "1.5rem",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <FaFileInvoiceDollar style={{ color: "#0284c7", fontSize: "1.25rem" }} />
                <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: "#111827" }}>
                  Record Inventory Stock Adjustment
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: "none", border: "none", color: "#9ca3af", cursor: "pointer", fontSize: "1.1rem" }}
              >
                <FaTimes />
              </button>
            </div>

            {modalError && (
              <div
                style={{
                  backgroundColor: "#fee2e2",
                  color: "#b91c1c",
                  padding: "0.6rem 0.85rem",
                  borderRadius: "6px",
                  fontSize: "0.85rem",
                  marginBottom: "1rem",
                }}
              >
                {modalError}
              </div>
            )}

            {modalSuccess && (
              <div
                style={{
                  backgroundColor: "#dcfce7",
                  color: "#15803d",
                  padding: "0.6rem 0.85rem",
                  borderRadius: "6px",
                  fontSize: "0.85rem",
                  marginBottom: "1rem",
                }}
              >
                {modalSuccess}
              </div>
            )}

            <form onSubmit={handleAdjustSubmit}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "4px" }}>
                  Target Product Variant SKU *
                </label>
                <select
                  value={adjustForm.variantId}
                  onChange={(e) => {
                    const vId = Number(e.target.value);
                    const item = inventoryItems.find((i) => i.variantId === vId);
                    setAdjustForm((prev) => ({
                      ...prev,
                      variantId: vId,
                      unitCostPrice: item?.costPrice ? String(item.costPrice) : prev.unitCostPrice,
                    }));
                  }}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    borderRadius: "6px",
                    border: "1px solid #d1d5db",
                    fontSize: "0.85rem",
                    backgroundColor: "#ffffff",
                  }}
                  required
                >
                  <option value={0}>-- Select Product Variant --</option>
                  {inventoryItems.map((item) => (
                    <option key={item.variantId} value={item.variantId}>
                      {item.productTitle} — {item.sku} (Current Stock: {item.inventory})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "4px" }}>
                    Adjustment Movement Type *
                  </label>
                  <select
                    value={adjustForm.transactionType}
                    onChange={(e) =>
                      setAdjustForm((prev) => ({
                        ...prev,
                        transactionType: Number(e.target.value) as InventoryTransactionType,
                      }))
                    }
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      fontSize: "0.85rem",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <option value={InventoryTransactionType.StockIn}>Stock In (Inbound)</option>
                    <option value={InventoryTransactionType.DamageAdjustment}>Damage / Expiry Write-Off</option>
                    <option value={InventoryTransactionType.AuditCorrection}>Physical Audit Correction</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "4px" }}>
                    Quantity Units *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={adjustForm.quantity}
                    onChange={(e) =>
                      setAdjustForm((prev) => ({ ...prev, quantity: Math.max(1, Number(e.target.value) || 1) }))
                    }
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      fontSize: "0.85rem",
                      boxSizing: "border-box",
                    }}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "4px" }}>
                    Unit Cost Price (₹) [COGS]
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 350.00"
                    value={adjustForm.unitCostPrice}
                    onChange={(e) => setAdjustForm((prev) => ({ ...prev, unitCostPrice: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      fontSize: "0.85rem",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "4px" }}>
                    PO / Reference #
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. PO-2026-9021"
                    value={adjustForm.referenceNumber}
                    onChange={(e) => setAdjustForm((prev) => ({ ...prev, referenceNumber: e.target.value }))}
                    style={{
                      width: "100%",
                      padding: "0.55rem 0.75rem",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      fontSize: "0.85rem",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#374151", marginBottom: "4px" }}>
                  Audit Notes / Reason *
                </label>
                <textarea
                  rows={2}
                  placeholder="Reason for adjustment for financial ledger compliance..."
                  value={adjustForm.notes}
                  onChange={(e) => setAdjustForm((prev) => ({ ...prev, notes: e.target.value }))}
                  style={{
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    borderRadius: "6px",
                    border: "1px solid #d1d5db",
                    fontSize: "0.85rem",
                    boxSizing: "border-box",
                    resize: "vertical",
                  }}
                  required
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    padding: "0.55rem 1rem",
                    borderRadius: "6px",
                    border: "1px solid #d1d5db",
                    backgroundColor: "#ffffff",
                    color: "#374151",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAdjustment}
                  style={{
                    padding: "0.55rem 1.25rem",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#0284c7",
                    color: "#ffffff",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: submittingAdjustment ? "not-allowed" : "pointer",
                  }}
                >
                  {submittingAdjustment ? "Recording..." : "Save & Update Ledger"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerInventoryPage;
