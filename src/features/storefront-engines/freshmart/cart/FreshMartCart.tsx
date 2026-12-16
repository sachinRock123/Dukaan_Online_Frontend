import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../../../Services/apiClient";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart, getStoredToken } from "../../../../Utils/Helper/authHelpers";
import {
  FaBolt,
  FaPlus,
  FaMinus,
  FaTrashAlt,
  FaShoppingBasket,
  FaMoneyBillWave,
  FaQrcode,
  FaHome,
  FaBriefcase,
  FaBuilding,
  FaMapMarkerAlt,
  FaTimes,
} from "react-icons/fa";
import "./FreshMartCart.css";

export interface FreshGroceryCartItem {
  id: number;
  productId?: number;
  name: string;
  weight: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  imageEmoji?: string;
  imageUrl?: string;
}

export interface GroceryAddressItem {
  customerAddressId: number;
  fullName: string;
  phone: string;
  pincode: string;
  locality: string;
  addressLine1: string;
  city: string;
  state: string;
  locationTypeTag: "HOME" | "OFFICE" | "OTHER";
  isDefault: boolean;
}

const DEFAULT_GROCERY_ADDRESSES: GroceryAddressItem[] = [
  {
    customerAddressId: 101,
    fullName: "Aanya Sharma",
    phone: "9876543210",
    pincode: "560038",
    locality: "Indiranagar 100ft Road",
    addressLine1: "Flat 302, Green Glen Layout",
    city: "Bengaluru",
    state: "Karnataka",
    locationTypeTag: "HOME",
    isDefault: true,
  },
  {
    customerAddressId: 102,
    fullName: "Aanya Sharma (Office Tech Park)",
    phone: "9876543210",
    pincode: "560103",
    locality: "Outer Ring Road",
    addressLine1: "Block 4B, Embassy Tech Village",
    city: "Bengaluru",
    state: "Karnataka",
    locationTypeTag: "OFFICE",
    isDefault: false,
  },
];

const DEFAULT_FRESHMART_ITEMS: FreshGroceryCartItem[] = [
  {
    id: 101,
    productId: 101,
    name: "Vine-Ripened Hybrid Tomatoes",
    weight: "1 kg Pack",
    price: 38,
    originalPrice: 50,
    quantity: 1,
    imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80",
    imageEmoji: "🍅",
  },
  {
    id: 102,
    productId: 102,
    name: "Nashik Export Red Onions",
    weight: "1 kg Pack",
    price: 42,
    originalPrice: 55,
    quantity: 1,
    imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=400&q=80",
    imageEmoji: "🧅",
  },
  {
    id: 301,
    productId: 301,
    name: "Amul Taaza Homogenised Toned Milk",
    weight: "1 L Pouch",
    price: 54,
    originalPrice: 56,
    quantity: 2,
    imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&q=80",
    imageEmoji: "🥛",
  },
];

export const FreshMartCart: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { userId, token } = useAuth();
  const { showToast } = useToast();

  const currentSlug = activeSlug || tenant?.slug || "fresh-mart";
  const storePrefix = `/store/${currentSlug}`;
  const scopedToken = getStoredToken(currentSlug);
  void scopedToken;

  const [cartItems, setCartItems] = useState<FreshGroceryCartItem[]>(() => {
    const scoped = getScopedCart(currentSlug);
    if (scoped && Array.isArray(scoped) && scoped.length > 0) {
      return scoped.map((it, idx) => ({
        id: it.id || it.productId || idx + 100,
        productId: it.productId || it.id || 101,
        name: it.name || it.title || "Fresh Farm Produce",
        weight: it.weight || "1 kg Pack",
        price: it.price || 40,
        originalPrice: it.originalPrice || Math.round((it.price || 40) * 1.25),
        quantity: it.quantity || 1,
        imageUrl: it.imageUrl || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80",
        imageEmoji: it.imageEmoji || "🥦",
      }));
    }
    return DEFAULT_FRESHMART_ITEMS;
  });

  // Saved Delivery Addresses
  const [addresses, setAddresses] = useState<GroceryAddressItem[]>(() => {
    try {
      const saved = localStorage.getItem(`freshmart_addresses_${currentSlug}`) || localStorage.getItem(`fashor_addresses_${currentSlug}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_GROCERY_ADDRESSES;
  });

  const [selectedAddressId, setSelectedAddressId] = useState<number>(() => {
    const def = addresses.find((a) => a.isDefault);
    return def ? def.customerAddressId : addresses[0]?.customerAddressId || 101;
  });

  const selectedAddress = addresses.find((a) => a.customerAddressId === selectedAddressId) || addresses[0];

  const formattedAddress = selectedAddress
    ? `${selectedAddress.addressLine1}, ${selectedAddress.locality}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pincode} (${selectedAddress.locationTypeTag})`
    : "Flat 302, Green Glen Layout, Indiranagar, Bengaluru - 560038 (HOME)";

  const [isChangingAddress, setIsChangingAddress] = useState(false);
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [newAddressForm, setNewAddressForm] = useState<Omit<GroceryAddressItem, "customerAddressId">>({
    fullName: "",
    phone: "",
    pincode: "",
    locality: "",
    addressLine1: "",
    city: "Bengaluru",
    state: "Karnataka",
    locationTypeTag: "HOME",
    isDefault: false,
  });

  const [deliverySlot, setDeliverySlot] = useState<"instant" | "morning" | "evening">("instant");
  const [includeEcoBag, setIncludeEcoBag] = useState(true);
  const [noContactDelivery, setNoContactDelivery] = useState(false);
  const [riderTip, setRiderTip] = useState<number>(30);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "cod">("upi");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  useEffect(() => {
    setScopedCart(cartItems, currentSlug);
    window.dispatchEvent(new Event("cartUpdated"));
  }, [cartItems, currentSlug]);

  const updateQuantity = (id: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as FreshGroceryCartItem[]
    );
  };

  const removeItem = (id: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    showToast("info", "Item removed from fresh basket.");
  };

  const itemTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const freeDeliveryThreshold = 199;
  const deliveryFee = itemTotal >= freeDeliveryThreshold ? 0 : 29;
  const ecoBagFee = includeEcoBag ? 6 : 0;
  const grandTotal = itemTotal + deliveryFee + ecoBagFee + riderTip;

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressForm.fullName.trim() || newAddressForm.phone.length !== 10) {
      showToast("error", "Please provide recipient name and 10-digit mobile number.");
      return;
    }
    if (!newAddressForm.addressLine1.trim() || newAddressForm.pincode.length !== 6) {
      showToast("error", "Please provide complete address and 6-digit pin code.");
      return;
    }

    const newId = Date.now();
    const created: GroceryAddressItem = {
      customerAddressId: newId,
      ...newAddressForm,
    };

    let updatedList = [...addresses];
    if (created.isDefault) {
      updatedList = updatedList.map((a) => ({ ...a, isDefault: false }));
    }
    updatedList.push(created);

    setAddresses(updatedList);
    setSelectedAddressId(newId);
    try {
      localStorage.setItem(`freshmart_addresses_${currentSlug}`, JSON.stringify(updatedList));
    } catch {}

    setIsAddingNewAddress(false);
    setIsChangingAddress(false);
    showToast("success", `New ${created.locationTypeTag} delivery location saved!`);
  };

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      showToast("error", "Your mandi basket is empty!");
      return;
    }

    setIsPlacingOrder(true);
    const orderId = `FM-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderPayload = {
      customerId: userId ? Number(userId) : 1,
      total: grandTotal,
      subtotal: itemTotal,
      shippingCost: deliveryFee,
      tax: 0,
      status: "Confirmed",
      deliveryAddress: formattedAddress,
      paymentId: paymentMethod === "upi" ? `upi_${Date.now()}` : "Doorstep Cash on Delivery",
      currency: "INR",
      items: cartItems.map((item) => ({
        productId: item.productId || item.id || 101,
        quantity: item.quantity,
        price: item.price,
      })),
    };

    const authToken = scopedToken || token;
    if (authToken) {
      try {
        await apiClient.post("/api/Orders", orderPayload, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "X-Tenant-Slug": currentSlug,
          },
        });
      } catch (err) {
        console.warn("Grocery order backend persistence note:", err);
      }
    }

    // Persist order locally for instant 15-minute rider tracking & invoice
    const newOrderRecord = {
      orderId,
      date: new Date().toISOString(),
      total: grandTotal,
      subtotal: itemTotal,
      deliveryFee,
      riderTip,
      ecoBagFee,
      status: "Packing at Indiranagar Dark Store",
      eta: deliverySlot === "instant" ? "12–15 mins" : "Scheduled Slot",
      deliverySlot,
      partnerName: "Ravi Kumar",
      partnerPhone: "9876543210",
      shippingAddress: formattedAddress,
      selectedAddress,
      paymentMethod: paymentMethod === "upi" ? "Instant UPI Payment" : "Doorstep Cash / QR on Delivery",
      noContactDelivery,
      itemsCount: cartItems.length,
      items: cartItems,
    };

    try {
      const existing = JSON.parse(localStorage.getItem(`freshmart_orders_${currentSlug}`) || "[]");
      localStorage.setItem(`freshmart_orders_${currentSlug}`, JSON.stringify([newOrderRecord, ...existing]));
    } catch {}

    setScopedCart([], currentSlug);
    setCartItems([]);
    window.dispatchEvent(new Event("cartUpdated"));
    setIsPlacingOrder(false);

    showToast("success", `Grocery Order #${orderId} confirmed! 15-min delivery countdown active.`);

    navigate(`${storePrefix}/thank-you`, {
      state: {
        orderId,
        grandTotal,
        deliverySlot,
        address: formattedAddress,
        itemCount: cartItems.length,
        paymentMethod,
      },
    });
  };

  return (
    <div className="fm-cart-container">
      {/* 1. Free Delivery Meter */}
      <div className="fm-cart-banner">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FaBolt style={{ color: "#facc15" }} />
            <span style={{ fontWeight: 800, fontSize: "1.05rem" }}>
              {itemTotal >= freeDeliveryThreshold
                ? "🎉 You have unlocked FREE 15-Minute Express Delivery!"
                : `Add ₹${freeDeliveryThreshold - itemTotal} more to unlock FREE 15-Minute Express Delivery!`}
            </span>
          </div>
          <div className="fm-progress-bar-bg">
            <div
              className="fm-progress-bar-fill"
              style={{ width: `${Math.min(100, (itemTotal / freeDeliveryThreshold) * 100)}%` }}
            />
          </div>
        </div>

        <div style={{ fontSize: "0.85rem", opacity: 0.9 }}>
          Dispatch dark store: <strong>Indiranagar Mandi Hub (1.4 km)</strong>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 1rem", background: "#ffffff", borderRadius: "20px", border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>🛒</div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.5rem" }}>Your Mandi Basket is Empty</h2>
          <p style={{ color: "#64748b", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
            Add fresh farm vegetables, fruits, and daily staples to enjoy 15-minute delivery!
          </p>
          <Link
            to={storePrefix}
            style={{
              display: "inline-block",
              background: "#15803d",
              color: "#ffffff",
              padding: "0.75rem 1.75rem",
              borderRadius: "12px",
              fontWeight: 800,
              textDecoration: "none",
            }}
          >
            Explore Fresh Mandi
          </Link>
        </div>
      ) : (
        <div className="fm-cart-grid">
          {/* Left Column: Basket Items, Delivery Slot & Preferences */}
          <div>
            {/* Basket Items Card */}
            <div className="fm-cart-card">
              <div className="fm-cart-card-header">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <FaShoppingBasket style={{ color: "#15803d" }} />
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800 }}>
                    Grocery Basket ({cartItems.reduce((acc, it) => acc + it.quantity, 0)} items)
                  </h3>
                </div>
                <span style={{ fontSize: "0.8rem", color: "#166534", fontWeight: 700, background: "#dcfce7", padding: "3px 8px", borderRadius: 6 }}>
                  ⚡ Dark Store Pick in 3 mins
                </span>
              </div>

              {cartItems.map((item) => (
                <div key={item.id} className="fm-cart-item-row">
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        style={{ width: "52px", height: "52px", objectFit: "cover", borderRadius: "8px", background: "#f8fafc" }}
                      />
                    ) : (
                      <div className="fm-cart-item-emoji">{item.imageEmoji || "🥦"}</div>
                    )}
                    <div>
                      <div className="fm-cart-item-title">{item.name}</div>
                      <div className="fm-cart-item-weight">{item.weight}</div>
                      <div className="fm-cart-item-price">
                        ₹{item.price * item.quantity}
                        {item.quantity > 1 && (
                          <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 400, marginLeft: 4 }}>
                            (₹{item.price} each)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div className="fm-cart-qty-box">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="fm-qty-btn"
                        aria-label="Decrease quantity"
                      >
                        <FaMinus size={10} />
                      </button>
                      <span className="fm-qty-val">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="fm-qty-btn"
                        aria-label="Increase quantity"
                      >
                        <FaPlus size={10} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="fm-item-del-btn"
                      title="Remove from basket"
                      aria-label="Remove item"
                    >
                      <FaTrashAlt size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery Slot Selection */}
            <div className="fm-cart-card">
              <div className="fm-cart-card-header">
                <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>Choose Delivery Slot</h3>
                <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Fast dark store dispatch</span>
              </div>

              <div
                className={`fm-slot-option ${deliverySlot === "instant" ? "selected" : ""}`}
                onClick={() => setDeliverySlot("instant")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <input type="radio" checked={deliverySlot === "instant"} readOnly />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#15803d" }}>
                      ⚡ Instant Express (15 - 20 Mins)
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      Assigned to nearest dark store rider immediately
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "2px 8px", borderRadius: 4 }}>
                  RECOMMENDED
                </span>
              </div>

              <div
                className={`fm-slot-option ${deliverySlot === "morning" ? "selected" : ""}`}
                onClick={() => setDeliverySlot("morning")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <input type="radio" checked={deliverySlot === "morning"} readOnly />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#0f172a" }}>
                      🌅 Morning Slot (Tomorrow 6:30 AM - 8:30 AM)
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      Fresh morning milk, bread &amp; vegetable supply
                    </div>
                  </div>
                </div>
              </div>

              <div
                className={`fm-slot-option ${deliverySlot === "evening" ? "selected" : ""}`}
                onClick={() => setDeliverySlot("evening")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <input type="radio" checked={deliverySlot === "evening"} readOnly />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#0f172a" }}>
                      🌆 Evening Slot (Today 6:00 PM - 8:00 PM)
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      Dinner prep and evening grocery essentials
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Preferences */}
            <div className="fm-cart-card">
              <div className="fm-cart-card-header">
                <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>Delivery Preferences</h3>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 0", borderBottom: "1px solid #f1f5f9" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a" }}>
                    🌱 Reusable Cloth Mandi Bag (+₹6)
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    100% biodegradable heavy-duty bag for fresh produce
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeEcoBag}
                  onChange={(e) => setIncludeEcoBag(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "#15803d", cursor: "pointer" }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 0" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a" }}>
                    🚪 No-Contact Doorstep Delivery
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    Rider will place package at doorstep and ring doorbell once
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={noContactDelivery}
                  onChange={(e) => setNoContactDelivery(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "#15803d", cursor: "pointer" }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Address, Rider Tip, Bill Breakdown & Checkout */}
          <div>
            {/* Dynamic Delivery Address with 1-Click Switcher */}
            <div className="fm-cart-card">
              <div className="fm-cart-card-header">
                <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 800 }}>
                  <FaMapMarkerAlt style={{ color: "#16a34a" }} /> Delivery Destination
                </span>
                <button
                  type="button"
                  onClick={() => setIsChangingAddress(true)}
                  style={{
                    background: "none",
                    border: "1px solid #16a34a",
                    color: "#16a34a",
                    padding: "3px 10px",
                    borderRadius: "6px",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Change Address
                </button>
              </div>

              {selectedAddress ? (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "4px" }}>
                    <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "#0f172a" }}>
                      {selectedAddress.fullName}
                    </span>
                    <span
                      style={{
                        fontSize: "0.65rem",
                        fontWeight: 800,
                        padding: "2px 8px",
                        borderRadius: "10px",
                        background:
                          selectedAddress.locationTypeTag === "HOME"
                            ? "#ecfdf5"
                            : selectedAddress.locationTypeTag === "OFFICE"
                            ? "#eff6ff"
                            : "#fdf4ff",
                        color:
                          selectedAddress.locationTypeTag === "HOME"
                            ? "#065f46"
                            : selectedAddress.locationTypeTag === "OFFICE"
                            ? "#1e40af"
                            : "#86198f",
                        border: "1px solid currentColor",
                      }}
                    >
                      {selectedAddress.locationTypeTag === "HOME" && "🏠 "}
                      {selectedAddress.locationTypeTag === "OFFICE" && "🏢 "}
                      {selectedAddress.locationTypeTag === "OTHER" && "📍 "}
                      {selectedAddress.locationTypeTag}
                    </span>
                    {selectedAddress.isDefault && (
                      <span style={{ fontSize: "0.65rem", background: "#fef3c7", color: "#92400e", padding: "2px 6px", borderRadius: "4px", fontWeight: 700 }}>
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.85rem", color: "#475569", lineHeight: 1.5 }}>
                    {selectedAddress.addressLine1}, {selectedAddress.locality}, {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                  </p>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", marginBottom: "0.75rem" }}>
                    Contact Phone: <strong>+91 {selectedAddress.phone}</strong>
                  </div>
                </div>
              ) : (
                <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.85rem", color: "#334155", lineHeight: 1.5 }}>
                  {formattedAddress}
                </p>
              )}

              <div style={{ fontSize: "0.75rem", color: "#166534", background: "#f0fdf4", padding: "6px 10px", borderRadius: "8px", fontWeight: 700 }}>
                ⚡ Dark Store Delivery Partner Reachable in 15 mins
              </div>
            </div>

            {/* Rider Tip */}
            <div className="fm-cart-card">
              <div className="fm-cart-card-header">
                <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>Delivery Rider Tip</h3>
                <span style={{ fontSize: "0.75rem", color: "#64748b" }}>100% goes to rider</span>
              </div>
              <p style={{ margin: "0 0 0.75rem 0", fontSize: "0.775rem", color: "#64748b" }}>
                Support our dark store delivery partners who navigate rain and peak traffic.
              </p>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {[0, 20, 30, 50].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    className={`fm-tip-btn ${riderTip === amount ? "active" : ""}`}
                    onClick={() => setRiderTip(amount)}
                  >
                    {amount === 0 ? "No Tip" : `₹${amount}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Bill Summary */}
            <div className="fm-cart-card">
              <div className="fm-cart-card-header">
                <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>Bill Details</h3>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#475569" }}>
                <span>Produce &amp; Items Total</span>
                <span style={{ fontWeight: 700, color: "#0f172a" }}>₹{itemTotal}</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#475569" }}>
                <span>Delivery Fee (15-Min Dark Store)</span>
                {deliveryFee === 0 ? (
                  <span style={{ color: "#15803d", fontWeight: 800 }}>FREE</span>
                ) : (
                  <span>₹{deliveryFee}</span>
                )}
              </div>

              {includeEcoBag && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#475569" }}>
                  <span>Eco Mandi Cloth Bag</span>
                  <span>₹{ecoBagFee}</span>
                </div>
              )}

              {riderTip > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem", fontSize: "0.85rem", color: "#475569" }}>
                  <span>Delivery Partner Tip</span>
                  <span>₹{riderTip}</span>
                </div>
              )}

              <div style={{ borderTop: "1.5px solid #e2e8f0", paddingTop: "0.85rem", marginTop: "0.85rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: "1.15rem", color: "#0f172a" }}>Total to Pay</div>
                  <div style={{ fontSize: "0.75rem", color: "#166534", fontWeight: 700 }}>Saved ₹42 with Mandi Direct Pricing</div>
                </div>
                <div style={{ fontWeight: 900, fontSize: "1.4rem", color: "#15803d" }}>
                  ₹{grandTotal}
                </div>
              </div>

              {/* Payment Methods */}
              <div style={{ marginTop: "1.25rem", borderTop: "1px solid #f1f5f9", paddingTop: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.775rem", fontWeight: 800, color: "#64748b", marginBottom: "0.5rem" }}>
                  SELECT PAYMENT PREFERENCE
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "1rem" }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    style={{
                      border: "1.5px solid",
                      borderColor: paymentMethod === "upi" ? "#15803d" : "#e2e8f0",
                      background: paymentMethod === "upi" ? "#f0fdf4" : "#ffffff",
                      borderRadius: "10px",
                      padding: "0.6rem",
                      fontSize: "0.775rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <FaQrcode style={{ color: "#15803d" }} /> Instant UPI / Online
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    style={{
                      border: "1.5px solid",
                      borderColor: paymentMethod === "cod" ? "#15803d" : "#e2e8f0",
                      background: paymentMethod === "cod" ? "#f0fdf4" : "#ffffff",
                      borderRadius: "10px",
                      padding: "0.6rem",
                      fontSize: "0.775rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <FaMoneyBillWave style={{ color: "#15803d" }} /> Cash / QR on Delivery
                  </button>
                </div>

                <button
                  type="button"
                  className="fm-pay-btn"
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                >
                  <FaBolt /> {isPlacingOrder ? "Confirming Order..." : `Place 15-Minute Grocery Order (₹${grandTotal})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Address Selection Modal */}
      {isChangingAddress && (
        <div className="fm-cart-modal-overlay" onClick={() => setIsChangingAddress(false)}>
          <div className="fm-cart-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="fm-cart-modal-header">
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>
                Select Delivery Location
              </h3>
              <button
                type="button"
                onClick={() => setIsChangingAddress(false)}
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}
              >
                <FaTimes />
              </button>
            </div>

            <div style={{ maxHeight: "380px", overflowY: "auto", padding: "1rem 0" }}>
              {addresses.map((addr) => {
                const isSelected = addr.customerAddressId === selectedAddressId;
                return (
                  <div
                    key={addr.customerAddressId}
                    onClick={() => setSelectedAddressId(addr.customerAddressId)}
                    style={{
                      border: "2px solid",
                      borderColor: isSelected ? "#16a34a" : "#e2e8f0",
                      background: isSelected ? "#f0fdf4" : "#ffffff",
                      borderRadius: "12px",
                      padding: "1rem",
                      marginBottom: "0.75rem",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                          type="radio"
                          name="selectedAddressOption"
                          checked={isSelected}
                          onChange={() => setSelectedAddressId(addr.customerAddressId)}
                          style={{ accentColor: "#16a34a", cursor: "pointer" }}
                        />
                        <strong style={{ fontSize: "0.95rem", color: "#0f172a" }}>{addr.fullName}</strong>
                        <span
                          style={{
                            fontSize: "0.65rem",
                            fontWeight: 800,
                            padding: "2px 8px",
                            borderRadius: "10px",
                            background:
                              addr.locationTypeTag === "HOME"
                                ? "#ecfdf5"
                                : addr.locationTypeTag === "OFFICE"
                                ? "#eff6ff"
                                : "#fdf4ff",
                            color:
                              addr.locationTypeTag === "HOME"
                                ? "#065f46"
                                : addr.locationTypeTag === "OFFICE"
                                ? "#1e40af"
                                : "#86198f",
                          }}
                        >
                          {addr.locationTypeTag}
                        </span>
                        {addr.isDefault && (
                          <span style={{ fontSize: "0.65rem", background: "#fef3c7", color: "#92400e", padding: "2px 6px", borderRadius: "4px", fontWeight: 700 }}>
                            DEFAULT
                          </span>
                        )}
                      </div>
                    </div>
                    <p style={{ margin: "0 0 4px 24px", fontSize: "0.825rem", color: "#475569" }}>
                      {addr.addressLine1}, {addr.locality}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <div style={{ marginLeft: "24px", fontSize: "0.75rem", color: "#64748b" }}>
                      Phone: +91 {addr.phone}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", borderTop: "1px solid #f1f5f9", paddingTop: "1rem" }}>
              <button
                type="button"
                onClick={() => {
                  setIsChangingAddress(false);
                  setIsAddingNewAddress(true);
                }}
                style={{
                  flex: 1,
                  background: "#f8fafc",
                  border: "1.5px dashed #cbd5e1",
                  color: "#0f172a",
                  padding: "0.75rem",
                  borderRadius: "10px",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                + Add New Address
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsChangingAddress(false);
                  showToast("success", `Delivery location set to ${selectedAddress?.locationTypeTag || "selected"} address.`);
                }}
                style={{
                  flex: 1,
                  background: "#16a34a",
                  border: "none",
                  color: "#ffffff",
                  padding: "0.75rem",
                  borderRadius: "10px",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Deliver Here
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Add New Address Modal */}
      {isAddingNewAddress && (
        <div className="fm-cart-modal-overlay" onClick={() => setIsAddingNewAddress(false)}>
          <div className="fm-cart-modal-card" style={{ maxWidth: "540px" }} onClick={(e) => e.stopPropagation()}>
            <div className="fm-cart-modal-header">
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>
                Add New Delivery Location
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingNewAddress(false)}
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveNewAddress} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    RECIPIENT FULL NAME *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aanya Sharma"
                    value={newAddressForm.fullName}
                    onChange={(e) => setNewAddressForm({ ...newAddressForm, fullName: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    MOBILE NUMBER (10 DIGITS) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={newAddressForm.phone}
                    onChange={(e) => setNewAddressForm({ ...newAddressForm, phone: e.target.value.replace(/\D/g, "") })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    PIN CODE (6 DIGITS) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="560038"
                    value={newAddressForm.pincode}
                    onChange={(e) => setNewAddressForm({ ...newAddressForm, pincode: e.target.value.replace(/\D/g, "") })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    LOCALITY / AREA *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Indiranagar 100ft Road"
                    value={newAddressForm.locality}
                    onChange={(e) => setNewAddressForm({ ...newAddressForm, locality: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                  HOUSE / FLAT / BUILDING / APARTMENT *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 302, Green Glen Layout"
                  value={newAddressForm.addressLine1}
                  onChange={(e) => setNewAddressForm({ ...newAddressForm, addressLine1: e.target.value })}
                  style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 6 }}>
                  LOCATION TAG *
                </label>
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  {(["HOME", "OFFICE", "OTHER"] as const).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setNewAddressForm({ ...newAddressForm, locationTypeTag: tag })}
                      style={{
                        flex: 1,
                        padding: "0.6rem",
                        borderRadius: "8px",
                        border: "2px solid",
                        borderColor: newAddressForm.locationTypeTag === tag ? "#16a34a" : "#cbd5e1",
                        background: newAddressForm.locationTypeTag === tag ? "#f0fdf4" : "#ffffff",
                        color: newAddressForm.locationTypeTag === tag ? "#15803d" : "#475569",
                        fontWeight: 800,
                        fontSize: "0.8rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                      }}
                    >
                      {tag === "HOME" && <FaHome />}
                      {tag === "OFFICE" && <FaBriefcase />}
                      {tag === "OTHER" && <FaBuilding />}
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", borderTop: "1px solid #f1f5f9", paddingTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() => setIsAddingNewAddress(false)}
                  style={{ flex: 1, background: "#f1f5f9", border: "none", color: "#475569", padding: "0.75rem", borderRadius: "10px", fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ flex: 1, background: "#16a34a", border: "none", color: "#ffffff", padding: "0.75rem", borderRadius: "10px", fontWeight: 800, cursor: "pointer" }}
                >
                  Save &amp; Deliver Here
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FreshMartCart;
