import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../../Store/ConfigureStore";
import { CartItem } from "../../../Types/Interface/ICart";
import { Product } from "../../../Types/Interface/IProduct";
import { useTenant } from "../../../Context/TenantContext";
import { FaShoppingBag, FaArrowRight } from "react-icons/fa";

export const FoodlyStickyCartBar: React.FC = () => {
  const navigate = useNavigate();
  const { activeSlug } = useTenant();
  const cartItems = useSelector((state: RootState) => state.cartItem?.list) as CartItem[];
  const products = useSelector((state: RootState) => state.products?.list) as Product[];

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return null;
  }

  const totalCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const totalPrice = cartItems.reduce((sum, item) => {
    const prod = products.find((p) => p.productId === item.productId);
    const price = Number(prod?.productVariants?.[0]?.salePrice || prod?.productVariants?.[0]?.price || prod?.basePrice || 150);
    return sum + price * (item.quantity || 1);
  }, 0);

  const handleGoToCart = () => {
    navigate(`/store/${activeSlug || "style-thread"}/cart`);
  };

  return (
    <div className="foodly-sticky-cart" onClick={handleGoToCart}>
      <div className="foodly-sticky-cart-left">
        <div
          style={{
            background: "rgba(255, 255, 255, 0.2)",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FaShoppingBag size={16} />
        </div>
        <div>
          <span style={{ fontSize: "0.8rem", color: "#ffedd5", display: "block" }}>
            {totalCount} {totalCount === 1 ? "Item" : "Items"} in Cart
          </span>
          <strong style={{ fontSize: "1.05rem", color: "#ffffff" }}>₹{totalPrice.toFixed(0)}</strong>
        </div>
      </div>

      <div className="foodly-cart-cta">
        <span>View Order</span>
        <FaArrowRight size={12} />
      </div>
    </div>
  );
};

export default FoodlyStickyCartBar;
