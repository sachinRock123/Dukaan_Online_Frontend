import React from "react";
import { Product } from "../../../Types/Interface/IProduct";
import { FaClock, FaPlus } from "react-icons/fa";

interface FoodlyProductCardProps {
  product: Product;
  onCardClick: (product: Product) => void;
  onOpenCustomise: (product: Product) => void;
  onRequireLogin: () => void;
}

export const FoodlyProductCard: React.FC<FoodlyProductCardProps> = ({
  product,
  onCardClick,
  onOpenCustomise,
}) => {
  const primaryVariant = product.productVariants?.[0];
  const imageUrl = primaryVariant?.image?.[0] || "/default-image.jpg";
  const basePrice = Number(primaryVariant?.salePrice || primaryVariant?.price || product.basePrice || 199);

  // Parse industry attributes (isVeg, prepTimeMinutes, spiceLevel)
  let isVeg = true;
  let prepTime = 20;
  let spiceLevel = "Medium";

  try {
    if (product.industryAttributesJson) {
      const parsed = JSON.parse(product.industryAttributesJson);
      if (typeof parsed.isVeg === "boolean") isVeg = parsed.isVeg;
      if (parsed.prepTimeMinutes) prepTime = parsed.prepTimeMinutes;
      if (parsed.spiceLevel) spiceLevel = parsed.spiceLevel;
    } else {
      const lower = (product.name + " " + product.description).toLowerCase();
      if (lower.includes("chicken") || lower.includes("mutton") || lower.includes("fish") || lower.includes("egg")) {
        isVeg = false;
      }
    }
  } catch {
    // Keep defaults
  }

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpenCustomise(product);
  };

  return (
    <div className="foodly-card" onClick={() => onCardClick(product)}>
      {/* Top Image & Prep Time Badge */}
      <div className="foodly-card-top">
        <img src={imageUrl} alt={product.name} loading="lazy" />
        <span className="foodly-prep-badge">
          <FaClock size={10} style={{ marginRight: "3px" }} />
          {prepTime}m
        </span>
      </div>

      {/* Body */}
      <div className="foodly-card-body">
        <div className="foodly-card-header">
          {/* FSSAI Indicator */}
          {isVeg ? (
            <span className="foodly-veg-icon" title="Vegetarian Dish">
              <span className="foodly-veg-circle" />
            </span>
          ) : (
            <span className="foodly-nonveg-icon" title="Non-Vegetarian Dish">
              <span className="foodly-nonveg-triangle" />
            </span>
          )}

          <h3 className="foodly-dish-title" title={product.name}>
            {product.name}
          </h3>
          {spiceLevel.toLowerCase().includes("spic") && (
            <span style={{ fontSize: "0.7rem", color: "#dc2626", fontWeight: 700 }}>🌶️</span>
          )}
        </div>

        <p className="foodly-dish-desc">
          {product.description || "Prepared fresh with aromatic spices and authentic chef recipe."}
        </p>

        {/* Price and Add/Customise CTA */}
        <div className="foodly-card-footer">
          <span className="foodly-price">₹{basePrice.toFixed(0)}</span>

          <div>
            <button
              type="button"
              className="foodly-add-btn"
              onClick={handleAddClick}
            >
              <FaPlus size={10} />
              <span>ADD</span>
            </button>
            <span className="foodly-customise-hint">Customisable</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodlyProductCard;
