import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaCheckCircle,
  FaRegCircle,
  FaArrowRight,
  FaRocket,
  FaTimes,
  FaChevronDown,
  FaChevronUp,
  FaBoxOpen,
  FaWarehouse,
  FaPalette,
  FaShoppingBag,
} from "react-icons/fa";

interface SellerOnboardingChecklistProps {
  storeSlug: string;
  storeName: string;
  totalProducts: number;
  totalStock: number;
  totalOrders: number;
  hasCustomLogo?: boolean;
  isStoreAdmin?: boolean;
}

export const SellerOnboardingChecklist: React.FC<SellerOnboardingChecklistProps> = ({
  storeSlug,
  storeName,
  totalProducts,
  totalStock,
  totalOrders,
  hasCustomLogo = false,
  isStoreAdmin = false,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [dismissed, setDismissed] = useState<boolean>(false);

  const steps = [
    {
      id: "provisioned",
      title: "Storefront Provisioned & Online",
      description: `Your tenant "${storeName}" is registered with slug /${storeSlug}.`,
      completed: true,
      actionText: "Live",
      actionUrl: `/store/${storeSlug}`,
      icon: <FaRocket style={{ color: "#10b981" }} />,
    },
    {
      id: "branding",
      title: "Configure Brand Colors & Logo",
      description: "Set your custom store logo, primary header color, and promotional announcements.",
      completed: hasCustomLogo,
      actionText: isStoreAdmin ? "Branding Settings" : "View Store",
      actionUrl: isStoreAdmin ? "/admin/store-settings" : `/store/${storeSlug}`,
      icon: <FaPalette style={{ color: "#0d9488" }} />,
    },
    {
      id: "products",
      title: "Add Products to Catalog",
      description: totalProducts > 0
        ? `${totalProducts} product(s) added to your store.`
        : "Create your first product with images, variant pricing, and description.",
      completed: totalProducts > 0,
      actionText: totalProducts > 0 ? "Manage Products" : "Add First Product",
      actionUrl: totalProducts > 0
        ? `/store/${storeSlug}/seller/products`
        : `/store/${storeSlug}/seller/products/new`,
      icon: <FaBoxOpen style={{ color: "#ea580c" }} />,
    },
    {
      id: "inventory",
      title: "Initialize Stock & Inventory",
      description: totalStock > 0
        ? `${totalStock} total inventory units tracked in stock.`
        : "Set inventory quantities for variants to enable quick customer checkout.",
      completed: totalStock > 0,
      actionText: "Manage Inventory",
      actionUrl: `/store/${storeSlug}/seller/inventory`,
      icon: <FaWarehouse style={{ color: "#3b82f6" }} />,
    },
    {
      id: "orders",
      title: "Verify Checkout & First Order",
      description: totalOrders > 0
        ? `${totalOrders} customer order(s) received!`
        : "Visit your live storefront, add an item to cart, and test the checkout flow.",
      completed: totalOrders > 0,
      actionText: totalOrders > 0 ? "View Orders" : "Test Checkout",
      actionUrl: totalOrders > 0 ? `/store/${storeSlug}/seller/orders` : `/store/${storeSlug}`,
      icon: <FaShoppingBag style={{ color: "#8b5cf6" }} />,
    },
  ];

  const completedCount = steps.filter((s) => s.completed).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  if (dismissed) return null;

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        marginBottom: "1.75rem",
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "1rem 1.25rem",
          background: "linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%)",
          borderBottom: collapsed ? "none" : "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "#0d9488",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1rem",
            }}
          >
            <FaRocket />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "#0f172a" }}>
              Merchant Launch Checklist ({completedCount}/{steps.length} Complete • {progressPercent}%)
            </h3>
            <span style={{ fontSize: "0.775rem", color: "#64748b" }}>
              {progressPercent === 100
                ? "Congratulations! Your store is fully operational and ready for sales."
                : "Complete these steps to optimize your storefront for maximum customer conversion."}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            style={{
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              borderRadius: "6px",
              padding: "0.3rem 0.6rem",
              cursor: "pointer",
              fontSize: "0.75rem",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: "0.3rem",
              color: "#475569",
            }}
          >
            {collapsed ? <><FaChevronDown size={10} /> Expand</> : <><FaChevronUp size={10} /> Collapse</>}
          </button>
          {progressPercent === 100 && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              title="Dismiss Checklist"
              style={{
                border: "none",
                background: "transparent",
                color: "#94a3b8",
                cursor: "pointer",
                padding: "0.3rem",
              }}
            >
              <FaTimes />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: "4px", background: "#e2e8f0", width: "100%" }}>
        <div
          style={{
            height: "100%",
            background: progressPercent === 100 ? "#10b981" : "#0d9488",
            width: `${progressPercent}%`,
            transition: "width 0.3s ease",
          }}
        />
      </div>

      {/* Checklist Items */}
      {!collapsed && (
        <div style={{ padding: "0.85rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {steps.map((step, index) => (
            <div
              key={step.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.65rem 0.85rem",
                borderRadius: "8px",
                border: "1px solid #f1f5f9",
                background: step.completed ? "#f8fafc" : "#ffffff",
                gap: "1rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1 }}>
                <div style={{ fontSize: "1.1rem", display: "flex", alignItems: "center" }}>
                  {step.completed ? (
                    <FaCheckCircle style={{ color: "#10b981" }} />
                  ) : (
                    <FaRegCircle style={{ color: "#94a3b8" }} />
                  )}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "0.875rem",
                      fontWeight: 700,
                      color: step.completed ? "#475569" : "#0f172a",
                      textDecoration: step.completed ? "none" : "none",
                    }}
                  >
                    {index + 1}. {step.title}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    {step.description}
                  </div>
                </div>
              </div>

              <div>
                <Link
                  to={step.actionUrl}
                  style={{
                    padding: "0.35rem 0.75rem",
                    borderRadius: "6px",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                    backgroundColor: step.completed ? "#f1f5f9" : "#0d9488",
                    color: step.completed ? "#475569" : "#ffffff",
                    border: step.completed ? "1px solid #cbd5e1" : "none",
                  }}
                >
                  <span>{step.actionText}</span>
                  <FaArrowRight size={9} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerOnboardingChecklist;
