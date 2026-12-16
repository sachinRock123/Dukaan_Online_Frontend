import React, { useState, useMemo } from "react";
import "./Foodly.css";
import { StorefrontEngineProps } from "../shared/types";
import { Product } from "../../../Types/Interface/IProduct";
import FoodlyProductCard from "./FoodlyProductCard";
import FoodlyCustomizationModal from "./FoodlyCustomizationModal";
import FoodlyStickyCartBar from "./FoodlyStickyCartBar";
import { FaUtensils, FaSearch, FaLeaf, FaFire } from "react-icons/fa";

const RESTAURANT_CATEGORIES = [
  { id: 0, label: "Full Menu", icon: "🍽️" },
  { id: 1, label: "Starters & Appetizers", icon: "🥟" },
  { id: 2, label: "Main Course Curries", icon: "🍲" },
  { id: 3, label: "Breads & Roti", icon: "🫓" },
  { id: 4, label: "Biryani & Rice", icon: "🍚" },
  { id: 5, label: "Combos & Thalis", icon: "🍱" },
  { id: 6, label: "Desserts & Shakes", icon: "🍨" },
];

export const FoodlyHome: React.FC<StorefrontEngineProps> = ({
  tenant,
  products,
  loading,
  searchTerm,
  onCardClick,
  onRequireLogin,
  dropdownOptions,
}) => {
  const [selectedCatId, setSelectedCatId] = useState<number>(0);
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [customiseProduct, setCustomiseProduct] = useState<Product | null>(null);

  const categories = useMemo(() => {
    if (dropdownOptions?.categories && dropdownOptions.categories.length > 0) {
      return [
        { id: 0, label: "Full Menu", icon: "🍽️" },
        ...dropdownOptions.categories.map((c) => ({
          id: c.categoryId,
          label: c.name,
          icon: "🍛",
        })),
      ];
    }
    return RESTAURANT_CATEGORIES;
  }, [dropdownOptions]);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (selectedCatId !== 0) {
      list = list.filter((p) => p.categoryId === selectedCatId);
    }
    if (vegOnly) {
      list = list.filter((p) => {
        const text = (p.name + " " + p.description + " " + (p.industryAttributesJson || "")).toLowerCase();
        return (
          !text.includes("chicken") &&
          !text.includes("mutton") &&
          !text.includes("fish") &&
          !text.includes("egg") &&
          !text.includes("non-veg")
        );
      });
    }
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, selectedCatId, vegOnly, searchTerm]);

  const chefSpecials = useMemo(() => {
    return products.slice(0, 3);
  }, [products]);

  const restaurantName = tenant?.storeName || "Artisan Kitchen & Dining";
  const heroTitle = tenant?.settings?.heroTitle || `${restaurantName} Kitchen`;
  const heroSubtitle =
    tenant?.settings?.heroSubtitle ||
    "Delivering hot artisanal meals, authentic slow-cooked gravies & freshly baked breads.";

  return (
    <div className="foodly-wrapper">
      {/* Restaurant Header Banner */}
      <div className="foodly-restaurant-banner">
        <div className="foodly-banner-inner">
          <div className="foodly-banner-title">
            <span className="foodly-status-live">
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#22c55e",
                  display: "inline-block",
                }}
              />
              OPEN FOR ORDERING
            </span>
            <h1>{heroTitle}</h1>
            <p style={{ margin: "0.25rem 0 0.5rem", fontSize: "0.95rem", color: "#ffedd5" }}>
              {heroSubtitle}
            </p>
            <div className="foodly-banner-tags">
              <span>⏱️ Delivering in 25–40 mins</span>
              <span>&bull;</span>
              <span>⭐ 4.8 (850+ reviews)</span>
              <span>&bull;</span>
              <span>🔥 Fresh Cooked to Order</span>
              <span>&bull;</span>
              <span>🚚 Free Delivery over ₹{tenant?.settings?.freeShippingThreshold || 399}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Categories Bar & Veg Filter */}
      <div className="foodly-menu-nav">
        <div className="foodly-menu-inner">
          <div className="foodly-tabs">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`foodly-tab-btn ${selectedCatId === c.id ? "active" : ""}`}
                onClick={() => setSelectedCatId(c.id)}
              >
                <span>{c.icon}</span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="foodly-veg-filter"
            style={{
              backgroundColor: vegOnly ? "#059669" : "#ecfdf5",
              color: vegOnly ? "#ffffff" : "#065f46",
            }}
            onClick={() => setVegOnly(!vegOnly)}
          >
            <FaLeaf size={11} />
            <span>{vegOnly ? "Pure Veg Active" : "Pure Veg Only"}</span>
          </button>
        </div>
      </div>

      {/* Dishes Container */}
      <div className="foodly-container">
        {searchTerm && (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #fed7aa",
              borderRadius: "8px",
              padding: "0.6rem 1rem",
              marginBottom: "1rem",
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <FaSearch style={{ color: "#ea580c" }} />
            <span>
              Showing {filteredProducts.length} dishes for "<strong>{searchTerm}</strong>"
            </span>
          </div>
        )}

        {/* Recommended Pairings / Chef's Specials Shelf */}
        {!searchTerm && selectedCatId === 0 && !vegOnly && chefSpecials.length > 0 && (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #fed7aa",
              borderRadius: "16px",
              padding: "1.5rem",
              marginBottom: "2rem",
              boxShadow: "0 4px 12px rgba(234, 88, 12, 0.05)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#1c1917", margin: 0, display: "flex", alignItems: "center", gap: "6px" }}>
                <FaFire style={{ color: "#ea580c" }} /> Chef's Signature Specials
              </h2>
              <span style={{ fontSize: "0.8rem", color: "#78716c", fontWeight: 600 }}>
                Most loved recipes & pairing combos
              </span>
            </div>

            <div className="foodly-grid">
              {chefSpecials.map((p) => (
                <FoodlyProductCard
                  key={`special-${p.productId}`}
                  product={p}
                  onCardClick={onCardClick}
                  onOpenCustomise={(prod) => setCustomiseProduct(prod)}
                  onRequireLogin={onRequireLogin}
                />
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#1c1917", margin: 0, display: "flex", alignItems: "center", gap: "6px" }}>
            <span>🍽️</span>
            {selectedCatId === 0
              ? "All Kitchen Delicacies & Entrees"
              : categories.find((c) => c.id === selectedCatId)?.label || "Menu"}
          </h2>
          <span style={{ fontSize: "0.85rem", color: "#78716c" }}>
            {filteredProducts.length} dishes available
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem" }}>
            <div
              style={{
                width: "42px",
                height: "42px",
                border: "3px solid #fed7aa",
                borderTopColor: "#ea580c",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 1rem",
              }}
            />
            <p style={{ color: "#78716c", fontSize: "0.9rem" }}>Preparing restaurant menu...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="foodly-grid">
            {filteredProducts.map((p) => (
              <FoodlyProductCard
                key={p.productId}
                product={p}
                onCardClick={onCardClick}
                onOpenCustomise={(prod) => setCustomiseProduct(prod)}
                onRequireLogin={onRequireLogin}
              />
            ))}
          </div>
        ) : (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "14px",
              border: "1px dashed #cbd5e1",
              padding: "4rem 2rem",
              textAlign: "center",
              color: "#78716c",
            }}
          >
            <FaUtensils size={44} style={{ color: "#cbd5e1", marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#1c1917", margin: "0 0 0.5rem" }}>
              No dishes found
            </h3>
            <p style={{ fontSize: "0.875rem", margin: "0 0 1.25rem" }}>
              Try switching categories or clearing the Pure Veg filter to browse the complete dining menu.
            </p>
            <button
              onClick={() => {
                setSelectedCatId(0);
                setVegOnly(false);
              }}
              style={{
                padding: "0.55rem 1.25rem",
                borderRadius: "8px",
                background: "#ea580c",
                color: "#ffffff",
                border: "none",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              View Full Menu
            </button>
          </div>
        )}
      </div>

      {/* Sticky Bottom Cart Bar */}
      <FoodlyStickyCartBar />

      {/* Meal Customization Modal */}
      {customiseProduct && (
        <FoodlyCustomizationModal
          product={customiseProduct}
          onClose={() => setCustomiseProduct(null)}
          onRequireLogin={onRequireLogin}
        />
      )}
    </div>
  );
};

export default FoodlyHome;
