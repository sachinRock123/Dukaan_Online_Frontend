import React, { useState, useEffect } from "react";
import { Product } from "../../../Types/Interface/IProduct";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../Store/ConfigureStore";
import { addToCart, updateCart, removeCart, setCartList, fetchCart } from "../../../Store/EntitySlices";
import { useAuth } from "../../../Pages/Login/useAuth";
import { useTenant } from "../../../Context/TenantContext";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import { CartItem } from "../../../Types/Interface/ICart";
import { getScopedCart, setScopedCart } from "../../../Utils/Helper/authHelpers";
import { FaPlus, FaMinus, FaShoppingBasket, FaCheck } from "react-icons/fa";

interface FreshMartProductCardProps {
  product: Product;
  onCardClick: (product: Product) => void;
  onRequireLogin: () => void;
}

export const FreshMartProductCard: React.FC<FreshMartProductCardProps> = ({
  product,
  onCardClick,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { userId, token } = useAuth();
  const customerId = userId ? Number(userId) : null;
  const { tenant, activeSlug } = useTenant();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "fresh-mart";

  const cartItems = useSelector((state: RootState) => state.cartItem?.list) as CartItem[];
  const existingCartItem = Array.isArray(cartItems)
    ? cartItems.find((item) => item.productId === product.productId)
    : undefined;

  const [loadingAction, setLoadingAction] = useState<boolean>(false);

  // Variant & Price resolution
  const primaryVariant = product.productVariants?.[0];
  const imageUrl =
    primaryVariant?.image?.[0] ||
    "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80";
  const basePrice = Number(primaryVariant?.salePrice || primaryVariant?.price || product.basePrice || 40);
  const mrpPrice = Number(primaryVariant?.price || Math.round(basePrice * 1.25));
  const savingsPct = mrpPrice > basePrice ? Math.round(((mrpPrice - basePrice) / mrpPrice) * 100) : 15;

  // Available units
  const units = (product as any).weightOptions || ["1 kg Pack", "500 g", "2 kg Mandi Bag"];
  const [selectedUnit, setSelectedUnit] = useState<string>(units[0]);

  // Read quantity from scoped cart and Redux
  const [cartQty, setCartQty] = useState<number>(() => {
    const scoped = getScopedCart(currentSlug);
    const item = scoped?.find((c: any) => c.productId === product.productId || c.id === product.productId);
    return item ? item.quantity || 1 : existingCartItem?.quantity || 0;
  });

  useEffect(() => {
    const syncCard = () => {
      const scoped = getScopedCart(currentSlug);
      const item = scoped?.find((c: any) => c.productId === product.productId || c.id === product.productId);
      setCartQty(item ? item.quantity || 1 : existingCartItem?.quantity || 0);
    };
    window.addEventListener("cartUpdated", syncCard);
    window.addEventListener("storage", syncCard);
    return () => {
      window.removeEventListener("cartUpdated", syncCard);
      window.removeEventListener("storage", syncCard);
    };
  }, [currentSlug, product.productId, existingCartItem]);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoadingAction(true);

    // 1. Scoped cart update
    const currentCart = getScopedCart(currentSlug) || [];
    const existingIndex = currentCart.findIndex(
      (item: any) => item.id === product.productId || item.productId === product.productId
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
          name: product.name,
          title: product.name,
          weight: selectedUnit,
          price: basePrice,
          originalPrice: mrpPrice,
          imageUrl: imageUrl,
          imageEmoji: "🥦",
          quantity: 1,
        },
      ];
    }
    setScopedCart(updatedCart, currentSlug);
    setCartQty(1);
    window.dispatchEvent(new Event("cartUpdated"));

    // 2. Sync to backend if authenticated
    if (token && customerId) {
      try {
        const entity: CartItem = {
          cartId: existingCartItem?.cartId || 0,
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
      } catch {}
    }

    setLoadingAction(false);
    showToast("success", `Added ${product.name} to fresh mandi basket!`);
  };

  const handleUpdateQty = async (e: React.MouseEvent, delta: number) => {
    e.stopPropagation();
    setLoadingAction(true);

    const currentCart = getScopedCart(currentSlug) || [];
    const existingIndex = currentCart.findIndex(
      (item: any) => item.id === product.productId || item.productId === product.productId
    );

    let updatedCart = [...currentCart];
    const newQty = cartQty + delta;

    if (newQty <= 0) {
      if (existingIndex > -1) {
        updatedCart.splice(existingIndex, 1);
      }
      setCartQty(0);
      showToast("info", `Removed ${product.name} from basket.`);
    } else {
      if (existingIndex > -1) {
        updatedCart[existingIndex].quantity = newQty;
      } else {
        updatedCart.push({
          id: product.productId,
          productId: product.productId,
          name: product.name,
          title: product.name,
          weight: selectedUnit,
          price: basePrice,
          originalPrice: mrpPrice,
          imageUrl: imageUrl,
          imageEmoji: "🥦",
          quantity: newQty,
        });
      }
      setCartQty(newQty);
    }

    setScopedCart(updatedCart, currentSlug);
    window.dispatchEvent(new Event("cartUpdated"));

    // Backend sync if logged in
    if (token && customerId && existingCartItem) {
      try {
        if (newQty <= 0) {
          await dispatch(removeCart({ url: `/api/Cart/${existingCartItem.cartId}` })).unwrap();
        } else {
          const entity: CartItem = {
            ...existingCartItem,
            quantity: newQty,
          };
          await dispatch(updateCart({ url: `/api/Cart/${entity.cartId}`, entity })).unwrap();
        }
      } catch {}
    }

    setLoadingAction(false);
  };

  return (
    <div className="freshmart-card" onClick={() => onCardClick(product)}>
      {savingsPct > 0 && (
        <span className="freshmart-card-badge">{savingsPct}% OFF</span>
      )}

      <div className="freshmart-img-wrap">
        <img src={imageUrl} alt={product.name} loading="lazy" />
      </div>

      <div className="freshmart-card-body">
        <div className="freshmart-veg-row">
          <span className="freshmart-veg-icon" title="100% Vegetarian">
            <span className="freshmart-veg-dot" />
          </span>
          <span className="freshmart-stock-tag">
            <FaCheck size={9} /> In Stock • Mandi Fresh
          </span>
        </div>

        <h3 className="freshmart-card-title" title={product.name}>
          {product.name}
        </h3>

        <p className="freshmart-card-desc">
          {product.description || "Farm fresh harvest directly sourced from local growers."}
        </p>

        <select
          className="freshmart-unit-selector"
          value={selectedUnit}
          onChange={(e) => {
            e.stopPropagation();
            setSelectedUnit(e.target.value);
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {units.map((u: string) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>

        <div className="freshmart-card-footer">
          <div className="freshmart-price-box">
            <span className="freshmart-current-price">₹{basePrice.toFixed(0)}</span>
            {mrpPrice > basePrice && (
              <span className="freshmart-mrp-price">₹{mrpPrice.toFixed(0)}</span>
            )}
          </div>

          {cartQty > 0 ? (
            <div className="freshmart-stepper" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                disabled={loadingAction}
                onClick={(e) => handleUpdateQty(e, -1)}
                title="Decrease quantity"
                aria-label="Decrease quantity"
              >
                <FaMinus size={9} />
              </button>
              <span style={{ fontWeight: 800, minWidth: "20px", textAlign: "center" }}>{cartQty}</span>
              <button
                type="button"
                disabled={loadingAction}
                onClick={(e) => handleUpdateQty(e, 1)}
                title="Increase quantity"
                aria-label="Increase quantity"
              >
                <FaPlus size={9} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="freshmart-add-btn"
              disabled={loadingAction}
              onClick={handleQuickAdd}
            >
              <FaShoppingBasket size={11} />
              <span>+ ADD</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FreshMartProductCard;
