import React from "react";
import { Link, useParams } from "react-router-dom";
import "./SellerPages.css";
import ProductList from "../../../Components/ProductList/ProductList";
import { useTenant } from "../../../Context/TenantContext";
import { FaPlus, FaBoxOpen, FaUserCheck, FaShoppingBag, FaWarehouse, FaChartLine } from "react-icons/fa";

export const SellerProductsPage: React.FC = () => {
  const { storeSlug } = useParams<{ storeSlug: string }>();
  const { tenant, activeSlug } = useTenant();

  const currentSlug = storeSlug || activeSlug || "style-thread";
  const storeName = tenant?.storeName || currentSlug.replace(/-/g, " ");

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
          <h1>Manage Products</h1>
          <p>
            Create, update, and manage products, sizes, color variants, pricing, and stock levels for <strong>{storeName}</strong>.
          </p>
        </div>

        <div className="seller-header-actions">
          <Link
            to={`/store/${currentSlug}/seller/products/new`}
            className="btn-seller-primary"
          >
            <FaPlus size={12} />
            <span>Add New Product</span>
          </Link>
        </div>
      </div>

      {/* Quick Nav Bar */}
      <div className="seller-quick-nav">
        <Link to={`/store/${currentSlug}/seller/dashboard`} className="seller-quick-nav-link">
          <FaUserCheck size={13} />
          <span>Dashboard Overview</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/products`} className="seller-quick-nav-link active">
          <FaBoxOpen size={13} />
          <span>Manage Products</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/orders`} className="seller-quick-nav-link">
          <FaShoppingBag size={13} />
          <span>Manage Orders</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/inventory`} className="seller-quick-nav-link">
          <FaWarehouse size={13} />
          <span>Inventory Health</span>
        </Link>
        <Link to={`/store/${currentSlug}/seller/analytics`} className="seller-quick-nav-link">
          <FaChartLine size={13} />
          <span>Store Analytics</span>
        </Link>
      </div>

      <div className="seller-content-card" style={{ padding: "1rem" }}>
        <ProductList />
      </div>
    </div>
  );
};

export default SellerProductsPage;
