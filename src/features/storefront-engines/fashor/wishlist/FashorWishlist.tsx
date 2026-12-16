import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../../Store/ConfigureStore";
import { toggleWishlistAction } from "../../../../Store/WishlistSlice";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart, getStoredToken } from "../../../../Utils/Helper/authHelpers";
import {
  FaHeart,
  FaShoppingBag,
  FaTrashAlt,
  FaCheck,
  FaArrowRight,
} from "react-icons/fa";
import "./FashorWishlist.css";

const SIZES = ["S", "M", "XL", "2XL", "3XL", "4XL", "5XL"];

// Curated lookup for full ethnic details
const CURATED_LOOKUP: Record<number, any> = {
  501: {
    productId: 501,
    name: "Handcrafted Zardozi Banarasi Anarkali Set",
    fabric: "Pure Chanderi Silk with Organza Dupatta",
    price: 2499,
    originalPrice: 3499,
    imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
    stockStatus: "In Stock (Atelier Handloom)",
  },
  502: {
    productId: 502,
    name: "Hand-Embroidered Chanderi Kurti & Palazzo Set",
    fabric: "Pure Chanderi Silk with Resham Embroidery",
    price: 1899,
    originalPrice: 2699,
    imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    stockStatus: "Only 3 Pieces Left",
  },
  503: {
    productId: 503,
    name: "Bandhani Silk Festive Straight Kurti Set",
    fabric: "Rajasthani Bandhani Raw Silk",
    price: 1650,
    originalPrice: 2499,
    imageUrl: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=800&q=80",
    stockStatus: "In Stock (Atelier Handloom)",
  },
  504: {
    productId: 504,
    name: "Royal Blue Zardozi Anarkali Suit with Dupatta",
    fabric: "Royal Blue Silk with Gota Patti",
    price: 2899,
    originalPrice: 3999,
    imageUrl: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80",
    stockStatus: "Atelier Limited Edition",
  },
  511: {
    productId: 511,
    name: "Lucknowi Chikankari Modal Silk Kurta",
    fabric: "Soft Modal Silk with Hand Chikankari",
    price: 1299,
    originalPrice: 1999,
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    stockStatus: "In Stock",
  },
};

export const FashorWishlist: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { tenant, activeSlug } = useTenant();
  const { token } = useAuth();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;
  const scopedToken = getStoredToken(currentSlug);
  const isLoggedIn = !!scopedToken || !!token;

  const wishlistIds = useSelector(
    (state: RootState) => state.wishlist?.itemIds || []
  );

  const productList = useSelector(
    (state: RootState) => state.products?.list || []
  );

  const [sizeDrawerProduct, setSizeDrawerProduct] = useState<any | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("M");

  // Resolve items: from lookup or product list
  const wishlistedItems = wishlistIds.map((id) => {
    if (CURATED_LOOKUP[id]) return CURATED_LOOKUP[id];
    const itemsArray = Array.isArray(productList) ? (productList as any[]) : [];
    const found = itemsArray.find((p: any) => p.productId === id);
    if (found) {
      const variant = found.productVariants?.[0];
      return {
        productId: found.productId,
        name: found.name,
        fabric: "Pure Mulberry Silk",
        price: Number(variant?.salePrice || found.basePrice || 1899),
        originalPrice: Number(variant?.price || Math.round((found.basePrice || 1899) * 1.33)),
        imageUrl: variant?.image?.[0] || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
        stockStatus: "In Stock in Atelier",
      };
    }
    return {
      productId: id,
      name: "Haute Couture Ensemble",
      fabric: "Handcrafted Pure Silk",
      price: 2499,
      originalPrice: 3499,
      imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
      stockStatus: "In Stock in Atelier",
    };
  });

  const handleRemove = (productId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(toggleWishlistAction({ productId }));
    showToast("info", "Garment removed from Atelier Wishlist.");
  };

  const handleOpenMoveToBag = (product: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLoggedIn) {
      showToast("error", "Please sign in to add garments to your luxury shopping bag.");
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(`${storePrefix}/wishlist`)}`);
      return;
    }
    setSizeDrawerProduct(product);
  };

  const handleConfirmMoveToBag = () => {
    if (!sizeDrawerProduct) return;

    const currentCart = getScopedCart(currentSlug);
    const existingIdx = currentCart.findIndex(
      (item: any) =>
        (item.id === sizeDrawerProduct.productId || item.productId === sizeDrawerProduct.productId) &&
        item.size === selectedSize
    );

    let updatedCart;
    if (existingIdx > -1) {
      updatedCart = [...currentCart];
      updatedCart[existingIdx].quantity = (updatedCart[existingIdx].quantity || 1) + 1;
    } else {
      updatedCart = [
        ...currentCart,
        {
          id: sizeDrawerProduct.productId,
          productId: sizeDrawerProduct.productId,
          title: sizeDrawerProduct.name,
          name: sizeDrawerProduct.name,
          size: selectedSize,
          price: sizeDrawerProduct.price,
          originalPrice: sizeDrawerProduct.originalPrice,
          imageUrl: sizeDrawerProduct.imageUrl,
          fabric: sizeDrawerProduct.fabric,
          colorName: "Designer Tint",
          colorHex: "#881337",
          quantity: 1,
        },
      ];
    }

    setScopedCart(updatedCart, currentSlug);
    dispatch(toggleWishlistAction({ productId: sizeDrawerProduct.productId }));
    showToast("success", `Moved ${sizeDrawerProduct.name} (Size: ${selectedSize}) to your bag!`);
    setSizeDrawerProduct(null);
  };

  return (
    <div className="fsh-wishlist-page">
      {/* 1. Breadcrumbs */}
      <nav className="fsh-wishlist-breadcrumbs" aria-label="Breadcrumb">
        <Link to={storePrefix}>Home</Link>
        <span>/</span>
        <span style={{ color: "#0f172a", fontWeight: 700 }}>Atelier Wishlist</span>
      </nav>

      {/* 2. Editorial Header */}
      <div className="fsh-wishlist-header">
        <div>
          <span className="fsh-wishlist-badge">VIP CURATION</span>
          <h1 className="fsh-wishlist-title">My Atelier Wishlist</h1>
          <p className="fsh-wishlist-subtitle">
            Your private collection of reserved handloom weaves, festive trousseau ensembles, and haute couture silhouettes.
          </p>
        </div>
        <div className="fsh-wishlist-count-badge">
          <FaHeart style={{ color: "#be123c" }} />
          <span>{wishlistedItems.length} {wishlistedItems.length === 1 ? "Garment" : "Garments"} Reserved</span>
        </div>
      </div>

      {/* 3. Wishlist Content Grid */}
      {wishlistedItems.length === 0 ? (
        <div className="fsh-wishlist-empty">
          <div className="fsh-wishlist-empty-icon">
            <FaHeart />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.5rem" }}>
            Your Atelier Wishlist is Empty
          </h2>
          <p style={{ color: "#64748b", maxWidth: "460px", margin: "0 auto 1.75rem auto", lineHeight: 1.6, fontSize: "0.9rem" }}>
            Explore our curated collections of pure Chanderi silk kurti sets, Banarasi anarkalis, and festive bridal ensembles to save your favorite designs.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <Link to={`${storePrefix}?collection=new-arrivals`} className="fsh-wishlist-empty-btn primary">
              Explore New Arrivals <FaArrowRight />
            </Link>
            <Link to={`${storePrefix}?category=kurti-sets`} className="fsh-wishlist-empty-btn secondary">
              Browse Kurti Sets
            </Link>
          </div>
        </div>
      ) : (
        <div className="fsh-wishlist-grid">
          {wishlistedItems.map((item) => {
            const savings = item.originalPrice - item.price;
            const discountPct = Math.round((savings / item.originalPrice) * 100);

            return (
              <div
                key={item.productId}
                className="fsh-wishlist-card"
                onClick={() => navigate(`${storePrefix}/product/${item.productId}`)}
              >
                {/* Image Container with Badges */}
                <div className="fsh-wishlist-card-media">
                  <img src={item.imageUrl} alt={item.name} loading="lazy" />
                  <span className="fsh-wishlist-stock-pill">{item.stockStatus}</span>
                  <button
                    type="button"
                    className="fsh-wishlist-remove-btn"
                    title="Remove from wishlist"
                    onClick={(e) => handleRemove(item.productId, e)}
                    aria-label="Remove item"
                  >
                    <FaTrashAlt />
                  </button>
                </div>

                {/* Garment Details */}
                <div className="fsh-wishlist-card-body">
                  <div className="fsh-wishlist-fabric-tag">{item.fabric}</div>
                  <h3 className="fsh-wishlist-card-name" title={item.name}>
                    {item.name}
                  </h3>

                  <div className="fsh-wishlist-price-row">
                    <span className="fsh-wishlist-sale-price">₹{item.price}</span>
                    {item.originalPrice > item.price && (
                      <>
                        <span className="fsh-wishlist-mrp">₹{item.originalPrice}</span>
                        <span className="fsh-wishlist-discount">({discountPct}% OFF)</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    className="fsh-wishlist-move-btn"
                    onClick={(e) => handleOpenMoveToBag(item, e)}
                  >
                    <FaShoppingBag /> Move to Shopping Bag
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Quick Size Selection Modal */}
      {sizeDrawerProduct && (
        <div className="fsh-wishlist-modal-overlay" onClick={() => setSizeDrawerProduct(null)}>
          <div className="fsh-wishlist-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", marginBottom: "1.5rem" }}>
              <img
                src={sizeDrawerProduct.imageUrl}
                alt={sizeDrawerProduct.name}
                style={{ width: "80px", height: "100px", objectFit: "cover", borderRadius: "10px" }}
              />
              <div>
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#881337", textTransform: "uppercase" }}>
                  Select Tailored Size
                </span>
                <h4 style={{ margin: "4px 0", fontSize: "1rem", fontWeight: 800, color: "#0f172a" }}>
                  {sizeDrawerProduct.name}
                </h4>
                <div style={{ fontSize: "1.1rem", fontWeight: 900, color: "#881337" }}>
                  ₹{sizeDrawerProduct.price}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 800, color: "#475569", textTransform: "uppercase", marginBottom: "0.6rem" }}>
                AVAILABLE ATELIER SIZES
              </label>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    style={{
                      minWidth: "44px",
                      padding: "8px 14px",
                      borderRadius: "8px",
                      border: "2px solid",
                      borderColor: selectedSize === sz ? "#881337" : "#e2e8f0",
                      background: selectedSize === sz ? "#881337" : "#ffffff",
                      color: selectedSize === sz ? "#ffffff" : "#0f172a",
                      fontWeight: 800,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                type="button"
                onClick={() => setSizeDrawerProduct(null)}
                style={{
                  flex: 1,
                  background: "#f1f5f9",
                  border: "none",
                  color: "#475569",
                  padding: "0.75rem",
                  borderRadius: "10px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmMoveToBag}
                style={{
                  flex: 2,
                  background: "#881337",
                  border: "none",
                  color: "#ffffff",
                  padding: "0.75rem",
                  borderRadius: "10px",
                  fontWeight: 800,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  boxShadow: "0 4px 15px rgba(136, 19, 55, 0.3)",
                }}
              >
                <FaCheck /> Add Size {selectedSize} to Bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FashorWishlist;
