import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./SellerPages.css";
import { useTenant } from "../../../Context/TenantContext";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../../../Store/ConfigureStore";
import { fetchProducts } from "../../../Store/EntitySlices";
import { Product } from "../../../Types/Interface/IProduct";
import { getSellerOrders } from "../../../Services/orderService";
import { CustomerOrder } from "../../../Types/Interface/IOrder";
import { TenantStatus } from "../../../Types/Interface/ITenant";
import { fetchSellerAnalytics } from "../../../Services/analyticsService";
import { SellerAnalyticsDto } from "../../../Types/Interface/IAnalytics";
import SellerOnboardingChecklist from "../components/SellerOnboardingChecklist";
import {
  FaBoxOpen,
  FaShoppingBag,
  FaChartLine,
  FaPlus,
  FaWarehouse,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaUserCheck,
  FaCoins,
  FaPercentage,
  FaFileInvoiceDollar,
} from "react-icons/fa";

export const SellerDashboard: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const { tenant, activeSlug } = useTenant();
  const { email, role, tenantRole, token } = useAuth();
  const dispatch = useDispatch<AppDispatch>();

  const currentSlug = storeSlug || activeSlug || "style-thread";
  const storeName = tenant?.storeName || currentSlug.replace(/-/g, " ");

  const productState = useSelector((state: RootState) => state.products);
  const products: Product[] = Array.isArray(productState.list) ? productState.list : [];

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [analytics, setAnalytics] = useState<SellerAnalyticsDto | null>(null);

  useEffect(() => {
    dispatch(fetchProducts({}));
    getSellerOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Error loading seller orders:", err));
    fetchSellerAnalytics(token)
      .then((data) => setAnalytics(data))
      .catch(() => {});
  }, [dispatch, currentSlug, token]);

  const totalProducts = products.length;
  const totalStock = products.reduce((acc: number, p: Product) => {
    const stock = p.productVariants?.reduce((s: number, v: any) => s + (v.inventory || 0), 0) || 0;
    return acc + stock;
  }, 0);

  const lowStockItems = products.filter((p: Product) => {
    const stock = p.productVariants?.reduce((s: number, v: any) => s + (v.inventory || 0), 0) || 0;
    return stock < 10;
  });

  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + (o.total || 0), 0);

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
          <h1>Seller Dashboard</h1>
          <p>
            Welcome, <strong>{email}</strong> ({tenantRole || role || "Seller"}). You have authorized access to manage products, monitor catalog inventory, and fulfill orders for <strong>{storeName}</strong>.
          </p>
        </div>

        <div className="seller-header-actions">
          <Link to={`/store/${currentSlug}`} className="btn-seller-secondary">
            <FaExternalLinkAlt size={12} />
            <span>Storefront View</span>
          </Link>
          <Link to={`/store/${currentSlug}/seller/products/new`} className="btn-seller-primary">
            <FaPlus size={12} />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {/* Quick Nav Bar */}
      <div className="seller-quick-nav">
        <Link to={`/store/${currentSlug}/seller/dashboard`} className="seller-quick-nav-link active">
          <FaUserCheck size={13} />
          <span>Dashboard Overview</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/products`} className="seller-quick-nav-link">
          <FaBoxOpen size={13} />
          <span>Manage Products ({totalProducts})</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/orders`} className="seller-quick-nav-link">
          <FaShoppingBag size={13} />
          <span>Manage Orders ({totalOrders})</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/inventory`} className="seller-quick-nav-link">
          <FaWarehouse size={13} />
          <span>Inventory Health</span>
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

      {/* Hold Alert Banner for Seller */}
      {tenant?.status === TenantStatus.OnHold && (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: "12px",
            padding: "1rem 1.25rem",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <FaExclamationTriangle size={24} style={{ color: "#d97706", flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: "0 0 4px 0", color: "#92400e", fontSize: "0.95rem", fontWeight: 700 }}>
              Storefront Currently On Hold (HTTP 503)
            </h4>
            <p style={{ margin: 0, color: "#78350f", fontSize: "0.85rem", lineHeight: 1.4 }}>
              <strong>Notice:</strong> {tenant.suspensionReason || "Administrative hold applied by platform management."}{" "}
              Your customer storefront is temporarily unavailable for shopping. You retain access here to process open orders and review billing invoices.
            </p>
          </div>
        </div>
      )}

      {/* Merchant Onboarding Checklist */}
      <SellerOnboardingChecklist
        storeSlug={currentSlug}
        storeName={storeName}
        totalProducts={totalProducts}
        totalStock={totalStock}
        totalOrders={totalOrders}
        hasCustomLogo={Boolean(tenant?.settings?.logoUrl)}
        isStoreAdmin={role === "StoreAdmin" || tenantRole === "StoreAdmin" || role === "Administrator" || role === "SuperAdministrator"}
      />

      {/* KPI Stats Grid */}
      <div className="seller-stats-grid">
        <div className="seller-stat-card">
          <div className="seller-stat-icon purple">
            <FaCoins />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Sales Revenue</span>
            <span className="seller-stat-value">
              ₹{(analytics?.totalRevenue ?? totalRevenue).toLocaleString("en-IN", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </span>
            <span className="seller-stat-subtext">Gross revenue (valid orders)</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon emerald">
            <FaPercentage />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">True Net Profit</span>
            <span className="seller-stat-value">
              ₹{(analytics?.netProfit ?? (totalRevenue * 0.35)).toLocaleString("en-IN", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </span>
            <span className="seller-stat-subtext">
              {analytics?.profitMarginPercentage ?? 35}% Net Margin (after COGS)
            </span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon blue">
            <FaBoxOpen />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Cost of Goods (COGS)</span>
            <span className="seller-stat-value">
              ₹{(analytics?.totalCostOfGoods ?? (totalRevenue * 0.55)).toLocaleString("en-IN", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })}
            </span>
            <span className="seller-stat-subtext">Product procurement cost</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon emerald">
            <FaShoppingBag />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Store Orders</span>
            <span className="seller-stat-value">{totalOrders}</span>
            <span className="seller-stat-subtext">Lifetime store orders</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon amber">
            <FaExclamationTriangle />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Low Stock Alerts</span>
            <span className="seller-stat-value">{lowStockItems.length}</span>
            <span className="seller-stat-subtext">SKUs needing restock</span>
          </div>
        </div>

        <div className="seller-stat-card">
          <div className="seller-stat-icon blue">
            <FaWarehouse />
          </div>
          <div className="seller-stat-info">
            <span className="seller-stat-label">Active Products</span>
            <span className="seller-stat-value">{totalProducts}</span>
            <span className="seller-stat-subtext">{totalStock} total units in stock</span>
          </div>
        </div>
      </div>

      {/* Low Stock Warning Card if any */}
      {lowStockItems.length > 0 && (
        <div className="seller-content-card" style={{ borderLeft: "4px solid #f59e0b" }}>
          <div className="seller-card-header">
            <h3 className="seller-card-title" style={{ color: "#b45309" }}>
              <FaExclamationTriangle />
              <span>Low-Stock Inventory Warnings ({lowStockItems.length} Products)</span>
            </h3>
            <Link to={`/store/${currentSlug}/seller/inventory`} style={{ fontSize: "0.85rem", color: "#0284c7", fontWeight: 600, textDecoration: "none" }}>
              Review Inventory →
            </Link>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#4b5563", margin: "0 0 1rem" }}>
            The following items have less than 10 units remaining in stock. Restock promptly to prevent order fulfillment delays.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {lowStockItems.map((p) => {
              const stock = p.productVariants?.reduce((s: number, v: any) => s + (v.inventory || 0), 0) || 0;
              return (
                <div
                  key={p.productId}
                  style={{
                    backgroundColor: "#fffbeb",
                    border: "1px solid #fde68a",
                    borderRadius: "8px",
                    padding: "0.5rem 0.85rem",
                    fontSize: "0.85rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}
                >
                  <span style={{ fontWeight: 600, color: "#1f2937" }}>{p.name}</span>
                  <span style={{ backgroundColor: stock === 0 ? "#fee2e2" : "#fef3c7", color: stock === 0 ? "#b91c1c" : "#b45309", padding: "2px 6px", borderRadius: "4px", fontSize: "0.75rem", fontWeight: 700 }}>
                    {stock === 0 ? "Out of Stock" : `${stock} left`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Launch Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.25rem" }}>
        <div className="seller-content-card">
          <div className="seller-card-header">
            <h3 className="seller-card-title">
              <FaBoxOpen style={{ color: "#0284c7" }} />
              <span>Catalog Management</span>
            </h3>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0 0 1.25rem", lineHeight: 1.5 }}>
            Update product details, upload variant imagery, manage apparel sizing matrices, and adjust prices for {storeName}.
          </p>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Link to={`/store/${currentSlug}/seller/products`} className="btn-seller-primary" style={{ fontSize: "0.8rem", padding: "0.45rem 0.85rem" }}>
              Product List
            </Link>
            <Link to={`/store/${currentSlug}/seller/products/new`} className="btn-seller-secondary" style={{ fontSize: "0.8rem", padding: "0.45rem 0.85rem" }}>
              + Add Product
            </Link>
          </div>
        </div>

        <div className="seller-content-card">
          <div className="seller-card-header">
            <h3 className="seller-card-title">
              <FaShoppingBag style={{ color: "#059669" }} />
              <span>Order Fulfillment</span>
            </h3>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0 0 1.25rem", lineHeight: 1.5 }}>
            Process incoming customer orders, assign courier tracking numbers (Delhivery, BlueDart), and handle return requests.
          </p>
          <div>
            <Link to={`/store/${currentSlug}/seller/orders`} className="btn-seller-primary" style={{ fontSize: "0.8rem", padding: "0.45rem 0.85rem" }}>
              Manage Orders ({totalOrders})
            </Link>
          </div>
        </div>

        <div className="seller-content-card">
          <div className="seller-card-header">
            <h3 className="seller-card-title">
              <FaChartLine style={{ color: "#7c3aed" }} />
              <span>Performance Analytics</span>
            </h3>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: "0 0 1.25rem", lineHeight: 1.5 }}>
            Review sales graphs, daily revenue velocities, top categories, and inventory turnover for your clothing store.
          </p>
          <div>
            <Link to={`/store/${currentSlug}/seller/analytics`} className="btn-seller-primary" style={{ fontSize: "0.8rem", padding: "0.45rem 0.85rem" }}>
              View Analytics
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
