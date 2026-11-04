import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./SellerPages.css";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../../../Store/ConfigureStore";
import { fetchProducts } from "../../../Store/EntitySlices";
import { Product } from "../../../Types/Interface/IProduct";
import { useTenant } from "../../../Context/TenantContext";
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
  inventory: number;
  image: string;
}

export const SellerInventoryPage: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const { tenant, activeSlug } = useTenant();
  const dispatch = useDispatch<AppDispatch>();

  const currentSlug = storeSlug || activeSlug || "style-thread";
  const storeName = tenant?.storeName || currentSlug.replace(/-/g, " ");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");

  const productState = useSelector((state: RootState) => state.products);
  const products: Product[] = Array.isArray(productState.list) ? productState.list : [];
  const loading = productState.loading;

  useEffect(() => {
    dispatch(fetchProducts({}));
  }, [dispatch, currentSlug]);

  // Flatten all product variants into SKU items
  const inventoryItems: InventoryItem[] = (products || []).flatMap((product: Product) =>
    (product.productVariants || []).map((v: any) => ({
      variantId: v.productVariantId || 0,
      productId: product.productId || 0,
      productTitle: product.name || "",
      category: (product as any).category || (product as any).categoryName || "",
      sku: v.sku || `SKU-${product.productId}-${v.size || "M"}-${v.color || "DEF"}`,
      size: v.size || "M",
      color: v.color || "Default",
      price: v.price || 0,
      inventory: v.inventory ?? 0,
      image: v.image || (product.productVariants?.[0]?.image ?? ""),
    }))
  );

  const filteredItems = inventoryItems.filter((item) => {
    const matchesSearch =
      item.productTitle.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (filter === "LOW") return item.inventory > 0 && item.inventory < 10;
    if (filter === "OUT") return item.inventory === 0;
    return true;
  });

  const totalSKUs = inventoryItems.length;
  const inStockCount = inventoryItems.filter((i) => i.inventory >= 10).length;
  const lowStockCount = inventoryItems.filter((i) => i.inventory > 0 && i.inventory < 10).length;
  const outOfStockCount = inventoryItems.filter((i) => i.inventory === 0).length;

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
          <h1>Inventory Health & SKU Stock</h1>
          <p>
            Monitor real-time inventory levels, variant stock health, and out-of-stock warning triggers for <strong>{storeName}</strong>.
          </p>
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
          <span>Inventory Health</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/analytics`} className="seller-quick-nav-link">
          <FaChartLine size={13} />
          <span>Store Analytics</span>
        </Link>
      </div>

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
            <span className="seller-stat-subtext">10+ units available</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon amber">
            <FaExclamationTriangle />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Low Stock</span>
            <span className="seller-stat-value">{lowStockCount}</span>
            <span className="seller-stat-subtext">1 to 9 units left</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon purple" style={{ color: "#ef4444", backgroundColor: "#fee2e2" }}>
            <FaTimesCircle />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Out of Stock</span>
            <span className="seller-stat-value">{outOfStockCount}</span>
            <span className="seller-stat-subtext">Sold out / zero units</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="seller-content-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
          <div style={{ position: "relative", minWidth: "260px", flex: 1 }}>
            <FaSearch style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }} />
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
                boxSizing: "border-box"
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
                <th style={{ padding: "0.75rem" }}>Price</th>
                <th style={{ padding: "0.75rem" }}>Inventory Units</th>
                <th style={{ padding: "0.75rem" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}>
                    Loading inventory data...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}>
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
                  } else if (item.inventory < 10) {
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
                      <td style={{ padding: "0.75rem", fontWeight: 700 }}>{item.inventory}</td>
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
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SellerInventoryPage;
