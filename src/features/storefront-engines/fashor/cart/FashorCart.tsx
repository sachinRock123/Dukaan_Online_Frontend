import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../../../Services/apiClient";
import { useAuth } from "../../../../Pages/Login/useAuth";
import { useTenant } from "../../../../Context/TenantContext";
import { useToast } from "../../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart, getStoredToken } from "../../../../Utils/Helper/authHelpers";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  getPaymentErrorMessage,
} from "../../../../Services/paymentService";
import { CustomerAddressItem } from "../profile/FashorProfile";
import {
  FaCrown,
  FaPlus,
  FaMinus,
  FaTrashAlt,
  FaGift,
  FaTag,
  FaTruck,
  FaUndo,
  FaLock,
  FaShieldAlt,
  FaSpinner,
  FaCheckCircle,
  FaHome,
  FaBriefcase,
  FaBuilding,
  FaMapMarkerAlt,
  FaTimes,
} from "react-icons/fa";
import { SiRazorpay } from "react-icons/si";
import "./FashorCart.css";

interface LuxeCartItem {
  id: number;
  productId?: number;
  title: string;
  fabric: string;
  size: string;
  colorName: string;
  colorHex: string;
  price: number;
  originalPrice: number;
  quantity: number;
  imageUrl: string;
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const FashorCart: React.FC = () => {
  const navigate = useNavigate();
  const { tenant, activeSlug } = useTenant();
  const { userId, email: authEmail, token } = useAuth();
  const { showToast } = useToast();

  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const storePrefix = `/store/${currentSlug}`;
  const scopedToken = getStoredToken(currentSlug);
  const isLoggedIn = !!scopedToken || !!token;

  const [cartItems, setCartItems] = useState<LuxeCartItem[]>(() => {
    const scoped = getScopedCart(currentSlug);
    if (scoped && Array.isArray(scoped) && scoped.length > 0) {
      return scoped.map((it, idx) => ({
        id: it.id || it.productId || idx + 200,
        productId: it.productId || it.id || 501,
        title: it.name || it.title || "Haute Couture Ensemble",
        fabric: it.fabric || "Pure Mulberry Silk",
        size: it.size || "M",
        colorName: it.colorName || "Designer Tint",
        colorHex: it.colorHex || "#e11d48",
        price: it.price || 2499,
        originalPrice: it.originalPrice || 3999,
        quantity: it.quantity || 1,
        imageUrl: it.imageUrl || it.image || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80",
      }));
    }
    return [];
  });

  const [includeGiftWrap, setIncludeGiftWrap] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  // Dynamic Saved Addresses from Atelier Customer Profile
  const [addresses, setAddresses] = useState<CustomerAddressItem[]>(() => {
    try {
      const saved = localStorage.getItem(`fashor_addresses_${currentSlug}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [
      {
        customerAddressId: 101,
        fullName: "Aanya Sharma",
        phone: "9876543210",
        pincode: "560001",
        locality: "Central Business District",
        addressLine1: "Apt 12B, The Oberoi Residences, 100ft Road",
        city: "Bengaluru",
        state: "Karnataka",
        landmark: "Near Metro Pillar 140",
        alternatePhone: "9876543211",
        locationTypeTag: "HOME",
        isDefault: true,
      },
      {
        customerAddressId: 102,
        fullName: "Aanya Sharma (Couture Studio)",
        phone: "9876543210",
        pincode: "560038",
        locality: "Indiranagar 100ft Road",
        addressLine1: "Suite 402, Prestige Silicon Tower, 80ft Road",
        city: "Bengaluru",
        state: "Karnataka",
        landmark: "Opposite Atelier Hub",
        locationTypeTag: "OFFICE",
        isDefault: false,
      },
    ];
  });

  const [selectedAddressId, setSelectedAddressId] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`fashor_addresses_${currentSlug}`);
      if (saved) {
        const parsed: CustomerAddressItem[] = JSON.parse(saved);
        const def = parsed.find((a) => a.isDefault);
        if (def) return def.customerAddressId;
        if (parsed.length > 0) return parsed[0].customerAddressId;
      }
    } catch {}
    return 101;
  });

  const selectedAddress = addresses.find((a) => a.customerAddressId === selectedAddressId) || addresses[0];

  const formattedShippingAddress = selectedAddress
    ? `${selectedAddress.addressLine1}, ${selectedAddress.locality}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pincode}`
    : "Apt 12B, The Oberoi Residences, MG Road, Bengaluru - 560001";

  const [isChangingAddress, setIsChangingAddress] = useState(false);
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [newAddressForm, setNewAddressForm] = useState<Omit<CustomerAddressItem, "customerAddressId">>({
    fullName: "",
    phone: "",
    pincode: "",
    locality: "",
    addressLine1: "",
    city: "",
    state: "",
    landmark: "",
    alternatePhone: "",
    locationTypeTag: "HOME",
    isDefault: false,
  });

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressForm.fullName.trim()) {
      showToast("error", "Please provide recipient full name.");
      return;
    }
    if (!newAddressForm.phone.trim() || newAddressForm.phone.trim().length !== 10) {
      showToast("error", "Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!newAddressForm.pincode.trim() || newAddressForm.pincode.trim().length !== 6) {
      showToast("error", "Please enter a valid 6-digit PIN code.");
      return;
    }
    if (!newAddressForm.addressLine1.trim() || !newAddressForm.city.trim() || !newAddressForm.state.trim()) {
      showToast("error", "Please complete required address details (Address line, City, State).");
      return;
    }

    const newId = Date.now();
    const created: CustomerAddressItem = {
      customerAddressId: newId,
      customerId: userId ? Number(userId) : undefined,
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
      localStorage.setItem(`fashor_addresses_${currentSlug}`, JSON.stringify(updatedList));
    } catch {}

    setIsAddingNewAddress(false);
    setIsChangingAddress(false);
    showToast("success", `New ${created.locationTypeTag} address saved and selected for delivery!`);
  };

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  useEffect(() => {
    setScopedCart(cartItems, currentSlug);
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
        .filter(Boolean) as LuxeCartItem[]
    );
  };

  const removeItem = (id: number) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    showToast("info", "Garment removed from luxury shopping bag.");
  };

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === "FASHOR50") {
      const discount = Math.round(itemSubtotal * 0.5);
      setAppliedDiscount(discount);
      setAppliedCoupon("FASHOR50 (50% OFF)");
      showToast("success", "Couture coupon applied! 50% discount unlocked.");
    } else if (code === "LUXE10") {
      const discount = Math.round(itemSubtotal * 0.1);
      setAppliedDiscount(discount);
      setAppliedCoupon("LUXE10 (10% OFF)");
      showToast("success", "VIP coupon applied! 10% discount unlocked.");
    } else {
      showToast("error", "Invalid or expired coupon code. Try FASHOR50.");
    }
  };

  const removeCoupon = () => {
    setAppliedDiscount(0);
    setAppliedCoupon(null);
    setCouponCode("");
    showToast("info", "Coupon removed.");
  };

  const itemSubtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const giftWrapFee = includeGiftWrap ? 150 : 0;
  const shippingFee = 0; // Complimentary BlueDart insured shipping
  const grandTotal = Math.max(0, itemSubtotal - appliedDiscount + giftWrapFee + shippingFee);

  // Razorpay Checkout Execution
  const handleRazorpayPayment = async () => {
    if (!isLoggedIn) {
      showToast("error", "Please sign in to proceed with checkout and payment.");
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(`${storePrefix}/cart`)}`);
      return;
    }

    if (cartItems.length === 0) {
      showToast("error", "Your couture bag is empty.");
      return;
    }

    try {
      setIsProcessingPayment(true);
      showToast("info", "Connecting to Razorpay Secure Gateway...");

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        showToast("error", "Unable to load Razorpay payment gateway. Please check your internet connection.");
        setIsProcessingPayment(false);
        return;
      }

      // Step 1: Create Order on backend via Razorpay
      const amountInPaise = Math.round(grandTotal * 100);
      const razorpayOrder = await createRazorpayOrder({
        amount: amountInPaise,
        currency: "INR",
        receipt: `fsh_rcpt_${Date.now()}`.slice(0, 40),
        notes: {
          store: currentSlug,
          customerId: String(userId || "1"),
          customerEmail: authEmail || "connoisseur@fashor.com",
        },
      });

      // Step 2: Open Razorpay Checkout Modal
      const options = {
        key: razorpayOrder.keyId || "rzp_test_Td0KvUvzJFCtVH",
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || "INR",
        name: tenant?.storeName || "FASHOR Luxe Atelier",
        description: `Haute Couture Order (${cartItems.length} items)`,
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=120&q=80",
        order_id: razorpayOrder.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setIsVerifyingPayment(true);
            showToast("info", "Verifying payment signature with Razorpay...");

            // Step 3: Verify Razorpay Signature
            await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            // Step 4: Persist Order in DukaanOnline Backend
            const orderPayload = {
              customerId: userId ? Number(userId) : 1,
              total: grandTotal,
              subtotal: itemSubtotal,
              shippingCost: shippingFee,
              tax: 0,
              status: "Paid",
              deliveryAddress: formattedShippingAddress,
              razorpayOrderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              currency: "INR",
              couponCode: appliedCoupon || undefined,
              discount: appliedDiscount,
              items: cartItems.map((item) => ({
                productId: item.id || 501,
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
              } catch (orderSaveErr) {
                console.warn("Backend order creation warning:", orderSaveErr);
              }
            }

            // Save order locally for instant Atelier Milestone Tracking & GST Invoice
            const newOrderRecord = {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              date: new Date().toISOString(),
              total: grandTotal,
              subtotal: itemSubtotal,
              discount: appliedDiscount,
              itemsCount: cartItems.length,
              items: cartItems,
              status: "Allocated to Master Tailor",
              carrier: "BlueDart Air Express",
              trackingId: `BD-${Math.floor(100000 + Math.random() * 900000)}IN`,
              shippingAddress: formattedShippingAddress,
              selectedAddress,
              paymentMethod: "Razorpay Secure Gateway (Prepaid)",
              appliedCoupon,
              includeGiftWrap,
              giftWrapFee,
            };
            try {
              const existingOrders = JSON.parse(localStorage.getItem(`fashor_orders_${currentSlug}`) || "[]");
              localStorage.setItem(`fashor_orders_${currentSlug}`, JSON.stringify([newOrderRecord, ...existingOrders]));
            } catch {}

            // Step 5: Clear cart and redirect to Thank You page
            setScopedCart([], currentSlug);
            setCartItems([]);
            showToast("success", `Razorpay Payment of ₹${grandTotal} Confirmed!`);

            navigate(`${storePrefix}/thank-you`, {
              state: {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                grandTotal,
                itemsCount: cartItems.length,
                shippingAddress: formattedShippingAddress,
                appliedCoupon,
                includeGiftWrap,
              },
            });
          } catch (verErr: any) {
            const errDetail = getPaymentErrorMessage(verErr, "Payment signature could not be verified.");
            showToast("error", errDetail);
          } finally {
            setIsVerifyingPayment(false);
            setIsProcessingPayment(false);
          }
        },
        prefill: {
          name: (tenant as any)?.storeName ? `${(tenant as any).storeName} Member` : "Valued Member",
          email: authEmail || "connoisseur@fashor.com",
          contact: "9876543210",
        },
        theme: {
          color: "#881337", // FASHOR luxury wine theme
        },
        modal: {
          ondismiss: () => {
            setIsProcessingPayment(false);
            showToast("info", "Razorpay checkout closed. Your items remain in your bag.");
          },
        },
      };

      const rzpInstance = new (window as any).Razorpay(options);
      rzpInstance.open();
    } catch (err: any) {
      setIsProcessingPayment(false);
      const msg = getPaymentErrorMessage(err, "Could not initialize Razorpay checkout. Please try again.");
      showToast("error", msg);
    }
  };

  // Doorstep Pay / COD Handler
  const handleCODOrder = async () => {
    if (!isLoggedIn) {
      showToast("error", "Please sign in to complete your order.");
      navigate(`${storePrefix}/signin?redirect=${encodeURIComponent(`${storePrefix}/cart`)}`);
      return;
    }

    const orderId = `COD-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderPayload = {
      customerId: userId ? Number(userId) : 1,
      total: grandTotal,
      subtotal: itemSubtotal,
      shippingCost: shippingFee,
      tax: 0,
      status: "Confirmed",
      deliveryAddress: formattedShippingAddress,
      paymentId: orderId,
      currency: "INR",
      couponCode: appliedCoupon || undefined,
      discount: appliedDiscount,
      items: cartItems.map((item) => ({
        productId: item.id || 501,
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
        console.warn("COD order persistence warning:", err);
      }
    }

    // Save order locally for instant Atelier Milestone Tracking & GST Invoice
    const newOrderRecord = {
      orderId,
      paymentId: "Doorstep Cash on Delivery",
      date: new Date().toISOString(),
      total: grandTotal,
      subtotal: itemSubtotal,
      discount: appliedDiscount,
      itemsCount: cartItems.length,
      items: cartItems,
      status: "Allocated to Master Tailor",
      carrier: "BlueDart Air Express",
      trackingId: `BD-${Math.floor(100000 + Math.random() * 900000)}IN`,
      shippingAddress: formattedShippingAddress,
      selectedAddress,
      paymentMethod: "Cash on Delivery (Doorstep)",
      appliedCoupon,
      includeGiftWrap,
      giftWrapFee,
    };
    try {
      const existingOrders = JSON.parse(localStorage.getItem(`fashor_orders_${currentSlug}`) || "[]");
      localStorage.setItem(`fashor_orders_${currentSlug}`, JSON.stringify([newOrderRecord, ...existingOrders]));
    } catch {}

    setScopedCart([], currentSlug);
    setCartItems([]);
    showToast("success", `Haute Couture Order ${orderId} registered with master tailor.`);

    navigate(`${storePrefix}/thank-you`, {
      state: {
        orderId,
        paymentId: "Pay on Doorstep Delivery",
        grandTotal,
        itemsCount: cartItems.length,
        shippingAddress: formattedShippingAddress,
        appliedCoupon,
        includeGiftWrap,
      },
    });
  };

  // If user is not authenticated, render the dedicated Member Gateway Screen
  if (!isLoggedIn) {
    return (
      <div className="fsh-cart-container" style={{ maxWidth: "760px", margin: "2rem auto" }}>
        <div
          style={{
            textAlign: "center",
            padding: "4.5rem 2rem",
            background: "#ffffff",
            borderRadius: "24px",
            border: "1px solid #f1e7dd",
            boxShadow: "0 10px 40px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>🔒</div>
          <span
            style={{
              fontFamily: "Cinzel, serif",
              fontSize: "0.75rem",
              fontWeight: 800,
              letterSpacing: "0.25em",
              color: "#881337",
              textTransform: "uppercase",
            }}
          >
            {(tenant?.storeName || "SHOPPING BAG").toUpperCase()}
          </span>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "#0f172a", margin: "0.75rem 0 1rem 0" }}>
            Member Sign-In Required
          </h2>
          <p
            style={{
              color: "#64748b",
              fontSize: "0.95rem",
              lineHeight: 1.6,
              marginBottom: "2.5rem",
              maxWidth: "520px",
              marginLeft: "auto",
              marginRight: "auto",
            }}
          >
            To protect your personalized measurements, tailoring specifications, and private festive pricing, your shopping bag is reserved for authenticated {tenant?.storeName || "store"} members.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              to={`${storePrefix}/signin?redirect=${encodeURIComponent(`${storePrefix}/cart`)}`}
              className="fsh-luxury-btn"
              style={{ width: "auto", padding: "0.85rem 2.25rem", textDecoration: "none", background: "#881337" }}
            >
              Sign In to Your Bag
            </Link>
            <Link
              to={`${storePrefix}/signup?redirect=${encodeURIComponent(`${storePrefix}/cart`)}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0.85rem 2rem",
                borderRadius: "14px",
                border: "1.5px solid #cbd5e1",
                color: "#0f172a",
                fontWeight: 800,
                textDecoration: "none",
                fontSize: "0.85rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Join Luxe Circle &rarr;
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fsh-cart-container">
      {/* 1. Header Banner */}
      <div className="fsh-cart-header">
        <div>
          <span style={{ fontSize: "0.75rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#881337", fontWeight: 800 }}>
            {(tenant?.storeName || "SHOPPING BAG").toUpperCase()}
          </span>
          <h1 className="fsh-cart-title">Your Couture Selection</h1>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.85rem", color: "#64748b" }}>
          <span>🔒 256-Bit SSL Encrypted Razorpay</span>
          <span>•</span>
          <span>👑 Complimentary Concierge Packaging</span>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div style={{ textAlign: "center", padding: "5rem 1rem", background: "#ffffff", borderRadius: "20px", border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🛍️</div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 900, color: "#0f172a", marginBottom: "0.5rem" }}>
            Your Couture Bag is Empty
          </h2>
          <p style={{ color: "#64748b", marginBottom: "2rem", fontSize: "0.95rem" }}>
            Explore our curated festive collections, zardozi embroidery ensembles, and raw silk sarees.
          </p>
          <Link
            to={storePrefix}
            style={{
              display: "inline-block",
              background: "#881337",
              color: "#ffffff",
              padding: "0.85rem 2.25rem",
              borderRadius: "12px",
              fontWeight: 800,
              textDecoration: "none",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: "0.85rem",
            }}
          >
            Explore Atelier Catalog
          </Link>
        </div>
      ) : (
        <div className="fsh-cart-grid">
          {/* Left Column: Garment Itemization & Atelier Add-ons */}
          <div>
            {/* Items Card */}
            <div className="fsh-cart-card">
              <div className="fsh-cart-card-header">
                <span>Garments in Bag ({cartItems.reduce((acc, it) => acc + it.quantity, 0)})</span>
                <span style={{ color: "#881337", fontSize: "0.8rem", textTransform: "none" }}>Inspected for Stitch Precision</span>
              </div>

              {cartItems.map((item) => (
                <div key={item.id} className="fsh-item-card">
                  <img src={item.imageUrl} alt={item.title} className="fsh-item-thumb" />

                  <div>
                    <h3 style={{ margin: "0 0 6px 0", fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                      {item.title}
                    </h3>
                    <p style={{ margin: "0 0 8px 0", fontSize: "0.8rem", color: "#64748b" }}>
                      Fabric: <strong>{item.fabric}</strong>
                    </p>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                      <span className="fsh-size-chip">Size: {item.size}</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.75rem", color: "#475569" }}>
                        <span style={{ width: 12, height: 12, borderRadius: "50%", background: item.colorHex, border: "1px solid #cbd5e1" }} />
                        {item.colorName}
                      </span>
                    </div>

                    <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <span style={{ fontSize: "1.15rem", fontWeight: 900, color: "#0f172a" }}>
                        ₹{item.price}
                      </span>
                      <span style={{ fontSize: "0.85rem", color: "#94a3b8", textDecoration: "line-through" }}>
                        ₹{item.originalPrice}
                      </span>
                      <span style={{ fontSize: "0.75rem", color: "#881337", fontWeight: 800 }}>
                        {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% OFF
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", border: "1.5px solid #cbd5e1", borderRadius: "8px", overflow: "hidden" }}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        style={{ background: "#f8fafc", border: "none", padding: "6px 10px", cursor: "pointer", color: "#0f172a" }}
                      >
                        <FaMinus style={{ fontSize: "0.7rem" }} />
                      </button>
                      <span style={{ padding: "0 10px", fontWeight: 800, fontSize: "0.85rem", color: "#0f172a" }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        style={{ background: "#f8fafc", border: "none", padding: "6px 10px", cursor: "pointer", color: "#0f172a" }}
                      >
                        <FaPlus style={{ fontSize: "0.7rem" }} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 4 }}
                    >
                      <FaTrashAlt /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Luxury Gift Packaging Card */}
            <div className="fsh-cart-card">
              <div className="fsh-cart-card-header">
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <FaGift style={{ color: "#881337" }} /> Signature Concierge Gift Packaging (+₹150)
                </span>
                <input
                  type="checkbox"
                  checked={includeGiftWrap}
                  onChange={(e) => setIncludeGiftWrap(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "#881337", cursor: "pointer" }}
                />
              </div>
              <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.85rem", color: "#475569", lineHeight: 1.5 }}>
                Includes our hallmark matte black rigid presentation box, fragrant tissue wrapping, hand-tied satin bow, and personalized calligraphy greeting card.
              </p>
              {includeGiftWrap && (
                <div style={{ marginTop: "0.75rem", background: "#fef2f2", border: "1px dashed #fca5a5", borderRadius: "10px", padding: "0.75rem" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#991b1b", textTransform: "uppercase" }}>
                    🎁 Personalized Calligraphy Note
                  </span>
                  <input
                    type="text"
                    defaultValue="With warm wishes and celebration from our family to yours."
                    placeholder="Enter customized message for the recipient..."
                    style={{ width: "100%", marginTop: "4px", padding: "0.4rem 0.6rem", border: "1px solid #fecaca", borderRadius: "6px", fontSize: "0.8rem", color: "#7f1d1d" }}
                  />
                </div>
              )}
            </div>

            {/* Atelier Trust Strip */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "1.25rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <FaTruck style={{ fontSize: "1.75rem", color: "#0f172a" }} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.85rem", color: "#0f172a" }}>Insured BlueDart Express</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Complimentary courier with doorstep trial</div>
                </div>
              </div>

              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "1.25rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <FaUndo style={{ fontSize: "1.75rem", color: "#881337" }} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: "0.85rem", color: "#0f172a" }}>7-Day Doorstep Trial</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Effortless exchange or instant refund</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Coupon, Order Summary & Checkout */}
          <div>
            {/* Coupon Card */}
            <div className="fsh-cart-card">
              <div className="fsh-cart-card-header">
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <FaTag style={{ color: "#881337" }} /> Atelier Privilege Coupon
                </span>
              </div>

              {appliedCoupon ? (
                <div style={{ background: "#f0fdf4", border: "1.5px solid #86efac", borderRadius: "10px", padding: "0.75rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span style={{ fontWeight: 800, color: "#166534", fontSize: "0.85rem" }}>{appliedCoupon}</span>
                    <div style={{ fontSize: "0.75rem", color: "#15803d" }}>Saved ₹{appliedDiscount} on this order</div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    style={{ background: "none", border: "none", color: "#dc2626", fontWeight: 800, fontSize: "0.75rem", cursor: "pointer" }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <div className="fsh-coupon-box">
                    <input
                      type="text"
                      className="fsh-coupon-input"
                      placeholder="TRY 'FASHOR50' OR 'LUXE10'"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                    />
                    <button type="button" className="fsh-coupon-btn" onClick={applyCoupon}>
                      Apply
                    </button>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "6px" }}>
                    Use code <strong>FASHOR50</strong> for 50% discount on first couture order!
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic Shipping Destination with 1-Click Switcher */}
            <div className="fsh-cart-card">
              <div className="fsh-cart-card-header">
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <FaMapMarkerAlt style={{ color: "#881337" }} /> Shipping Destination
                </span>
                <button
                  type="button"
                  onClick={() => setIsChangingAddress(true)}
                  style={{
                    background: "none",
                    border: "1px solid #881337",
                    color: "#881337",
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "6px" }}>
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
                  {formattedShippingAddress}
                </p>
              )}

              <div style={{ fontSize: "0.75rem", color: "#0f172a", background: "#f8fafc", padding: "6px 10px", borderRadius: "8px", fontWeight: 700 }}>
                📦 Estimated Delivery: Within 48 Hours via BlueDart Air
              </div>
            </div>

            {/* Order Price Breakdown */}
            <div className="fsh-cart-card">
              <div className="fsh-cart-card-header">
                <span>Price Details</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.85rem", color: "#475569" }}>
                <span>Subtotal (Garments)</span>
                <span style={{ fontWeight: 700, color: "#0f172a" }}>₹{itemSubtotal}</span>
              </div>

              {appliedDiscount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.85rem", color: "#16a34a" }}>
                  <span>Coupon Discount ({appliedCoupon})</span>
                  <span style={{ fontWeight: 800 }}>-₹{appliedDiscount}</span>
                </div>
              )}

              {includeGiftWrap && (
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.85rem", color: "#475569" }}>
                  <span>Signature Velvet Gift Packaging</span>
                  <span>₹{giftWrapFee}</span>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", fontSize: "0.85rem", color: "#475569" }}>
                <span>Insured Express Shipping</span>
                <span style={{ color: "#16a34a", fontWeight: 800 }}>FREE (VIP Benefit)</span>
              </div>

              <div style={{ borderTop: "2px solid #0f172a", paddingTop: "1rem", marginTop: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: "1.1rem", color: "#0f172a", textTransform: "uppercase" }}>Total Payable</div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Inclusive of all luxury taxes &amp; GST</div>
                </div>
                <div style={{ fontWeight: 900, fontSize: "1.5rem", color: "#881337" }}>
                  ₹{grandTotal}
                </div>
              </div>

              {/* Payment Methods */}
              <div style={{ marginTop: "1.5rem", borderTop: "1px solid #f1f5f9", paddingTop: "1rem" }}>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", marginBottom: "0.6rem" }}>
                  SELECT PAYMENT PREFERENCE
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "0.75rem", marginBottom: "1.25rem" }}>
                  {/* Razorpay Online Gateway (Default & Highlighted) */}
                  <div
                    onClick={() => setPaymentMethod("razorpay")}
                    style={{
                      border: "2px solid",
                      borderColor: paymentMethod === "razorpay" ? "#881337" : "#e2e8f0",
                      background: paymentMethod === "razorpay" ? "rgba(136, 19, 55, 0.03)" : "#ffffff",
                      borderRadius: "14px",
                      padding: "1rem",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      position: "relative",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "10px",
                            background: "#0c2340",
                            color: "#528ff0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "1.2rem",
                          }}
                        >
                          <SiRazorpay />
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#0f172a" }}>
                            Razorpay Secure Online Payment
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                            UPI (Google Pay, PhonePe, Paytm), Cards, NetBanking
                          </div>
                        </div>
                      </div>
                      <div style={{ color: paymentMethod === "razorpay" ? "#881337" : "#cbd5e1", fontSize: "1.25rem" }}>
                        {paymentMethod === "razorpay" ? <FaCheckCircle /> : <div style={{ width: 18, height: 18, borderRadius: "50%", border: "2px solid #cbd5e1" }} />}
                      </div>
                    </div>

                    <div style={{ marginTop: "0.6rem", display: "flex", alignItems: "center", gap: 8, fontSize: "0.725rem", color: "#166534", background: "#f0fdf4", padding: "4px 8px", borderRadius: "6px", width: "fit-content" }}>
                      <FaShieldAlt /> 256-Bit Bank Grade Encryption
                    </div>
                  </div>

                  {/* COD Alternative */}
                  <div
                    onClick={() => setPaymentMethod("cod")}
                    style={{
                      border: "1.5px solid",
                      borderColor: paymentMethod === "cod" ? "#0f172a" : "#e2e8f0",
                      background: paymentMethod === "cod" ? "#f8fafc" : "#ffffff",
                      borderRadius: "14px",
                      padding: "0.85rem 1rem",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <FaLock style={{ color: "#64748b" }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a" }}>
                          Doorstep Pay / COD
                        </div>
                        <div style={{ fontSize: "0.725rem", color: "#64748b" }}>
                          Inspect fit at delivery, then pay cash or UPI
                        </div>
                      </div>
                    </div>
                    <div style={{ color: paymentMethod === "cod" ? "#0f172a" : "#cbd5e1", fontSize: "1.1rem" }}>
                      {paymentMethod === "cod" ? <FaCheckCircle /> : <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid #cbd5e1" }} />}
                    </div>
                  </div>
                </div>

                {paymentMethod === "razorpay" ? (
                  <button
                    type="button"
                    className="fsh-luxury-btn"
                    style={{ background: "#881337" }}
                    onClick={handleRazorpayPayment}
                    disabled={isProcessingPayment || isVerifyingPayment}
                  >
                    {isProcessingPayment ? (
                      <>
                        <FaSpinner className="spin" /> Initiating Razorpay Gateway...
                      </>
                    ) : isVerifyingPayment ? (
                      <>
                        <FaSpinner className="spin" /> Verifying Bank Payment...
                      </>
                    ) : (
                      <>
                        <SiRazorpay /> Pay with Razorpay (₹{grandTotal})
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="fsh-luxury-btn"
                    onClick={handleCODOrder}
                  >
                    <FaCrown /> Confirm &amp; Place COD Order (₹{grandTotal})
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Address Selection Modal */}
      {isChangingAddress && (
        <div className="fsh-cart-modal-overlay" onClick={() => setIsChangingAddress(false)}>
          <div className="fsh-cart-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="fsh-cart-modal-header">
              <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", textTransform: "uppercase" }}>
                Select Delivery Address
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
                      borderColor: isSelected ? "#881337" : "#e2e8f0",
                      background: isSelected ? "rgba(136, 19, 55, 0.03)" : "#ffffff",
                      borderRadius: "14px",
                      padding: "1rem",
                      marginBottom: "0.75rem",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                          type="radio"
                          name="selectedAddressOption"
                          checked={isSelected}
                          onChange={() => setSelectedAddressId(addr.customerAddressId)}
                          style={{ accentColor: "#881337", cursor: "pointer" }}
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
                            border: "1px solid currentColor",
                          }}
                        >
                          {addr.locationTypeTag === "HOME" && "🏠 "}
                          {addr.locationTypeTag === "OFFICE" && "🏢 "}
                          {addr.locationTypeTag === "OTHER" && "📍 "}
                          {addr.locationTypeTag}
                        </span>
                        {addr.isDefault && (
                          <span style={{ fontSize: "0.65rem", background: "#fef3c7", color: "#92400e", padding: "2px 6px", borderRadius: "4px", fontWeight: 700 }}>
                            DEFAULT
                          </span>
                        )}
                      </div>
                    </div>
                    <p style={{ margin: "0 0 4px 26px", fontSize: "0.85rem", color: "#475569", lineHeight: 1.4 }}>
                      {addr.addressLine1}, {addr.locality}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <div style={{ marginLeft: "26px", fontSize: "0.75rem", color: "#64748b" }}>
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
                  showToast("success", `Delivery set to ${selectedAddress?.locationTypeTag || "selected"} address.`);
                }}
                style={{
                  flex: 1,
                  background: "#881337",
                  border: "none",
                  color: "#ffffff",
                  padding: "0.75rem",
                  borderRadius: "10px",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Deliver to This Address
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Add New Address Modal */}
      {isAddingNewAddress && (
        <div className="fsh-cart-modal-overlay" onClick={() => setIsAddingNewAddress(false)}>
          <div className="fsh-cart-modal-card" style={{ maxWidth: "560px" }} onClick={(e) => e.stopPropagation()}>
            <div className="fsh-cart-modal-header">
              <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#0f172a", textTransform: "uppercase" }}>
                Add New Delivery Address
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
                    placeholder="560001"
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
                  FLAT / HOUSE NO. / BUILDING / APARTMENT *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Penthouse 14A, The Oberoi Residences"
                  value={newAddressForm.addressLine1}
                  onChange={(e) => setNewAddressForm({ ...newAddressForm, addressLine1: e.target.value })}
                  style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    CITY / DISTRICT *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Bengaluru"
                    value={newAddressForm.city}
                    onChange={(e) => setNewAddressForm({ ...newAddressForm, city: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 4 }}>
                    STATE *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Karnataka"
                    value={newAddressForm.state}
                    onChange={(e) => setNewAddressForm({ ...newAddressForm, state: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1.5px solid #cbd5e1", borderRadius: "8px", fontSize: "0.85rem" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#475569", marginBottom: 6 }}>
                  ADDRESS TYPE / LOCATION TAG *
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
                        borderColor: newAddressForm.locationTypeTag === tag ? "#881337" : "#cbd5e1",
                        background: newAddressForm.locationTypeTag === tag ? "rgba(136, 19, 55, 0.05)" : "#ffffff",
                        color: newAddressForm.locationTypeTag === tag ? "#881337" : "#475569",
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

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                <input
                  type="checkbox"
                  id="cartSetDefaultAddress"
                  checked={newAddressForm.isDefault}
                  onChange={(e) => setNewAddressForm({ ...newAddressForm, isDefault: e.target.checked })}
                  style={{ width: "16px", height: "16px", accentColor: "#881337", cursor: "pointer" }}
                />
                <label htmlFor="cartSetDefaultAddress" style={{ fontSize: "0.8rem", color: "#475569", cursor: "pointer" }}>
                  Set as default shipping address for all future couture purchases
                </label>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", borderTop: "1px solid #f1f5f9", paddingTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() => setIsAddingNewAddress(false)}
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
                  type="submit"
                  style={{
                    flex: 1,
                    background: "#881337",
                    border: "none",
                    color: "#ffffff",
                    padding: "0.75rem",
                    borderRadius: "10px",
                    fontWeight: 800,
                    cursor: "pointer",
                    boxShadow: "0 4px 15px rgba(136, 19, 55, 0.3)",
                  }}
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

export default FashorCart;
