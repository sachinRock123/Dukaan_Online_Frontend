import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTenant } from "../../../../Context/TenantContext";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart, getStoredToken } from "../../../../Utils/Helper/authHelpers";
import {
  FaTimes,
  FaShoppingBag,
  FaTrash,
  FaPlus,
  FaMinus,
  FaTruck,
  FaShieldAlt,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";
import "./FashorCartDrawer.css";

interface CartDrawerItem {
  id: number | string;
  productId?: number;
  title?: string;
  name?: string;
  price: number;
  originalPrice?: number;
  imageUrl?: string;
  size?: string;
  colorName?: string;
  colorHex?: string;
  fabric?: string;
  quantity: number;
}

interface FashorCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FashorCartDrawer: React.FC<FashorCartDrawerProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { token } = useAuth();
  const { showToast } = useToast();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const isStyleThread =
    currentSlug === "style-thread" ||
    tenant?.slug === "style-thread" ||
    tenant?.storeName?.toLowerCase().includes("stylethread");
  const brandName = tenant?.storeName || (isStyleThread ? "StyleThread" : "FASHOR");
  const storePrefix = `/store/${currentSlug}`;

  const [items, setItems] = useState<CartDrawerItem[]>(() => {
    return getScopedCart(currentSlug) || [];
  });

  const syncCartFromStorage = () => {
    const list = getScopedCart(currentSlug) || [];
    setItems(list);
  };

  useEffect(() => {
    syncCartFromStorage();
    const handleCartUpdated = () => syncCartFromStorage();
    window.addEventListener("cartUpdated", handleCartUpdated);
    window.addEventListener("storage", handleCartUpdated);
    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdated);
      window.removeEventListener("storage", handleCartUpdated);
    };
  }, [currentSlug, isOpen]);

  // Handle ESC key to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const updateQuantity = (index: number, newQty: number) => {
    if (newQty < 1) {
      removeItem(index);
      return;
    }
    const updated = [...items];
    updated[index] = { ...updated[index], quantity: newQty };
    setItems(updated);
    setScopedCart(updated, currentSlug);
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const removeItem = (index: number) => {
    const itemToRemove = items[index];
    const updated = items.filter((_, idx) => idx !== index);
    setItems(updated);
    setScopedCart(updated, currentSlug);
    window.dispatchEvent(new Event("cartUpdated"));
    showToast("info", `Removed ${itemToRemove?.title || itemToRemove?.name || "item"} from bag.`);
  };

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1), 0);
  }, [items]);

  const totalItemsCount = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [items]);

  const shippingThreshold = Number(tenant?.settings?.freeShippingThreshold || 999);
  const isFreeShippingUnlocked = subtotal >= shippingThreshold;
  const amountNeeded = Math.max(0, shippingThreshold - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / shippingThreshold) * 100));

  const handleProceedToCheckout = () => {
    onClose();
    const scopedToken = getStoredToken(currentSlug);
    if (!scopedToken && !token) {
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(`${storePrefix}/cart`)}`);
    } else {
      navigate(`${storePrefix}/cart`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fsh-drawer-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="fsh-drawer-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="fsh-drawer-header">
          <div className="fsh-drawer-title-group">
            <h3 className="fsh-drawer-title">{brandName.toUpperCase()} BAG</h3>
            <span className="fsh-drawer-badge">{totalItemsCount}</span>
          </div>
          <button
            type="button"
            className="fsh-drawer-close-btn"
            onClick={onClose}
            aria-label="Close Shopping Bag"
            title="Close (Esc)"
          >
            <FaTimes />
          </button>
        </div>

        {/* Dynamic Free Express Delivery Progress Bar */}
        <div className={`fsh-drawer-shipping-meter ${isFreeShippingUnlocked ? "unlocked" : ""}`}>
          <div className="fsh-drawer-meter-text">
            {isFreeShippingUnlocked ? (
              <>
                <FaCheckCircle style={{ color: "#059669" }} />
                <span>Complimentary Express Delivery Unlocked!</span>
              </>
            ) : (
              <>
                <FaTruck />
                <span>
                  Add <strong>₹{amountNeeded}</strong> more for Free Express Delivery!
                </span>
              </>
            )}
          </div>
          <div className="fsh-drawer-progress-bg">
            <div className="fsh-drawer-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        {/* Scrollable Items List */}
        {items.length === 0 ? (
          <div className="fsh-drawer-empty">
            <div className="fsh-drawer-empty-icon">
              <FaShoppingBag />
            </div>
            <h4 className="fsh-drawer-empty-title">Your Bag is Empty</h4>
            <p className="fsh-drawer-empty-text">
              Discover {brandName}&apos;s handcrafted pure fabrics, bespoke tailoring, and contemporary silhouettes.
            </p>
            <Link to={storePrefix} className="fsh-drawer-empty-btn" onClick={onClose}>
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="fsh-drawer-items-list">
            {items.map((item, idx) => {
              const displayName = item.title || item.name || "Haute Couture Garment";
              const itemPrice = Number(item.price) || 0;
              const originalPrice = item.originalPrice ? Number(item.originalPrice) : null;

              return (
                <div key={`${item.id}-${item.size || "std"}-${idx}`} className="fsh-drawer-item-card">
                  <div className="fsh-drawer-item-img-box">
                    <img
                      src={
                        item.imageUrl ||
                        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80"
                      }
                      alt={displayName}
                      className="fsh-drawer-item-img"
                    />
                  </div>

                  <div className="fsh-drawer-item-details">
                    <h5 className="fsh-drawer-item-title">{displayName}</h5>

                    <div className="fsh-drawer-item-meta">
                      {item.size && (
                        <span>
                          Size: <span className="fsh-drawer-size-chip">{item.size}</span>
                        </span>
                      )}
                      {item.colorName && <span>• {item.colorName}</span>}
                    </div>

                    <div className="fsh-drawer-item-pricing">
                      <span className="fsh-drawer-price-current">₹{itemPrice}</span>
                      {originalPrice && originalPrice > itemPrice && (
                        <span className="fsh-drawer-price-original">₹{originalPrice}</span>
                      )}
                    </div>

                    <div className="fsh-drawer-item-actions">
                      <div className="fsh-drawer-stepper">
                        <button
                          type="button"
                          className="fsh-drawer-stepper-btn"
                          onClick={() => updateQuantity(idx, (item.quantity || 1) - 1)}
                          aria-label="Decrease quantity"
                        >
                          <FaMinus />
                        </button>
                        <span className="fsh-drawer-stepper-qty">{item.quantity || 1}</span>
                        <button
                          type="button"
                          className="fsh-drawer-stepper-btn"
                          onClick={() => updateQuantity(idx, (item.quantity || 1) + 1)}
                          aria-label="Increase quantity"
                        >
                          <FaPlus />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="fsh-drawer-remove-btn"
                        onClick={() => removeItem(idx)}
                        aria-label="Remove item"
                        title="Remove"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer with Subtotal & Checkout */}
        {items.length > 0 && (
          <div className="fsh-drawer-footer">
            <div className="fsh-drawer-subtotal-row">
              <span className="fsh-drawer-subtotal-label">Subtotal</span>
              <span className="fsh-drawer-subtotal-val">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <span className="fsh-drawer-taxes-note">
              Inclusive of all applicable GST taxes &bull; Free reverse trials
            </span>

            <button type="button" className="fsh-drawer-checkout-btn" onClick={handleProceedToCheckout}>
              <span>Proceed to Checkout</span>
              <FaArrowRight size={13} />
            </button>

            <Link
              to={`${storePrefix}/cart`}
              className="fsh-drawer-viewcart-btn"
              onClick={onClose}
            >
              View Full Shopping Bag ({totalItemsCount})
            </Link>

            <div className="fsh-drawer-security-badge">
              <FaShieldAlt style={{ color: "#059669" }} />
              <span>100% Genuine Artisan Verification &bull; 7-Day Exchange</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FashorCartDrawer;
