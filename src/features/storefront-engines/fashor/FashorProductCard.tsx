import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Product } from "../../../Types/Interface/IProduct";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../../../Store/ConfigureStore";
import { addToCart, setCartList, fetchCart } from "../../../Store/EntitySlices";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useTenant } from "../../../Context/TenantContext";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import { CartItem } from "../../../Types/Interface/ICart";
import { getScopedCart, setScopedCart, getStoredToken } from "../../../Utils/Helper/authHelpers";
import { FaHeart, FaRegHeart, FaCheck } from "react-icons/fa";

interface FashorProductCardProps {
  product: Product;
  onCardClick: (product: Product) => void;
  onRequireLogin: () => void;
}

const DEFAULT_FASHOR_SIZES = ["S", "M", "XL", "2XL", "3XL", "4XL", "5XL"];

export const FashorProductCard: React.FC<FashorProductCardProps> = ({
  product,
  onCardClick,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { userId, token } = useAuth();
  const customerId = userId ? Number(userId) : null;
  const { tenant, activeSlug } = useTenant();
  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;
  const { showToast } = useToast();

  const [inWishlist, setInWishlist] = useState<boolean>(false);
  const [loadingAdd, setLoadingAdd] = useState<boolean>(false);
  const [addedAnimation, setAddedAnimation] = useState<boolean>(false);

  const primaryVariant = product.productVariants?.[0];
  const imageUrl = primaryVariant?.image?.[0] || "/default-image.jpg";
  const basePrice = Number(primaryVariant?.salePrice || primaryVariant?.price || product.basePrice || 1500);
  const mrpPrice = Number(primaryVariant?.price || (basePrice > 0 ? Math.round(basePrice * 1.33) : 2000));
  const discountPct = mrpPrice > basePrice ? Math.round(((mrpPrice - basePrice) / mrpPrice) * 100) : 25;

  // Exact sizes from reference image 2
  const sizes = DEFAULT_FASHOR_SIZES;
  const [selectedSize, setSelectedSize] = useState<string>("S");

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    setInWishlist(!inWishlist);
    showToast(
      inWishlist ? "info" : "success",
      inWishlist
        ? `Removed from wishlist.`
        : `Added ${product.name} to wishlist!`
    );
  };

  const handleQuickAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();

    // Enforce authenticated member status
    const scopedToken = getStoredToken(currentSlug);
    if (!scopedToken && !token) {
      showToast("error", "Please sign in to your FASHOR account to add items to your shopping bag.");
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    setLoadingAdd(true);

    // 1. Scoped localStorage cart for authenticated member
    const currentCart = getScopedCart(currentSlug);
    const existingIndex = currentCart.findIndex(
      (item: any) => (item.id === product.productId || item.productId === product.productId) && item.size === selectedSize
    );

    let updatedCart;
    if (existingIndex > -1) {
      updatedCart = [...currentCart];
      updatedCart[existingIndex].quantity = (updatedCart[existingIndex].quantity || 1) + 1;
    } else {
      updatedCart = [
        ...currentCart,
        {
          id: product.productId,
          productId: product.productId,
          title: product.name,
          name: product.name,
          size: selectedSize,
          price: basePrice,
          originalPrice: mrpPrice,
          imageUrl: imageUrl,
          fabric: "Pure Chanderi Silk",
          colorName: "Designer Tint",
          colorHex: "#881337",
          quantity: 1,
        },
      ];
    }
    setScopedCart(updatedCart, currentSlug);

    // 2. If logged in, also sync with backend API
    if (token && customerId) {
      try {
        const entity: CartItem = {
          cartId: 0,
          customerId,
          productId: product.productId,
          quantity: 1,
        };
        const res = (await dispatch(addToCart({ url: "/api/Cart", entity })).unwrap()) as any;
        if (res?.success) {
          const refreshed = (await dispatch(fetchCart({ customerId })).unwrap()) as any;
          if (refreshed?.success && refreshed.content) {
            dispatch(setCartList(Array.isArray(refreshed.content) ? refreshed.content : [refreshed.content]));
          }
        }
      } catch {
        // Fallback to scoped local storage
      }
    }

    setLoadingAdd(false);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1800);
    showToast("success", `Added ${product.name} (Size: ${selectedSize}) to bag!`);
  };

  return (
    <div className="fsh-product-card" onClick={() => onCardClick(product)}>
      {/* 1. Image Container with Badges */}
      <div className="fsh-card-image-wrap">
        <img
          src={imageUrl}
          alt={product.name}
          className="fsh-card-img"
          loading="lazy"
        />

        {/* Top-Left: "NEW" Capsule Badge from Reference Image */}
        <span className="fsh-badge-new">NEW</span>

        {/* Bottom-Left: Silhouette Icon from Reference Image */}
        <div className="fsh-badge-silhouette" title="Garment Silhouette">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M12 2L9 7H6L8 14L5 22H19L16 14L18 7H15L12 2Z" />
          </svg>
        </div>

        {/* Bottom-Right: Frosted Glass Wishlist Button from Reference Image */}
        <button
          type="button"
          className={`fsh-badge-wishlist ${inWishlist ? "active" : ""}`}
          onClick={handleToggleWishlist}
          title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          aria-label="Wishlist toggle"
        >
          {inWishlist ? <FaHeart style={{ color: "#e11d48" }} /> : <FaRegHeart />}
        </button>
      </div>

      {/* 2. Content Body */}
      <div className="fsh-card-details">
        {/* Title */}
        <h3 className="fsh-card-title" title={product.name}>
          {product.name}
        </h3>

        {/* Price Strip: ₹1500 ₹2000 (25% OFF) */}
        <div className="fsh-card-pricing">
          <span className="fsh-card-price">₹{basePrice}</span>
          {mrpPrice > basePrice && (
            <span className="fsh-card-mrp">₹{mrpPrice}</span>
          )}
          {discountPct > 0 && (
            <span className="fsh-card-discount">({discountPct}% OFF)</span>
          )}
        </div>

        {/* Sizing Chips Row: S, M, XL, 2XL, 3XL, 4XL, 5XL */}
        <div className="fsh-card-sizes" onClick={(e) => e.stopPropagation()}>
          {sizes.map((sz) => (
            <button
              key={sz}
              type="button"
              className={`fsh-size-pill ${selectedSize === sz ? "active" : ""}`}
              onClick={() => setSelectedSize(sz)}
            >
              {sz}
            </button>
          ))}
        </div>

        {/* Full-Width Action Button: ADD TO CART */}
        <button
          type="button"
          className={`fsh-card-btn-add ${addedAnimation ? "added" : ""}`}
          onClick={handleQuickAddToCart}
          disabled={loadingAdd}
        >
          {addedAnimation ? (
            <>
              <FaCheck /> ADDED TO BAG
            </>
          ) : loadingAdd ? (
            "ADDING..."
          ) : (
            "ADD TO CART"
          )}
        </button>
      </div>
    </div>
  );
};

export default FashorProductCard;
