import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import "./FreshMart.css";
import { StorefrontEngineProps } from "../shared/types";
import { Product } from "../../../Types/Interface/IProduct";
import FreshMartProductCard from "./FreshMartProductCard";
import { getScopedCart } from "../../../Utils/Helper/authHelpers";
import {
  FaBolt,
  FaLeaf,
  FaShoppingBag,
  FaSearch,
  FaPercentage,
  FaTruck,
  FaShieldAlt,
  FaFire,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";

export interface FreshMartItem extends Product {
  unit?: string;
  weightOptions?: string[];
  shelfLife?: string;
  origin?: string;
}

export const POPULAR_BUBBLES = [
  { id: 0, label: "All Items", icon: "🛒", sub: "Complete Pantry" },
  { id: 1, label: "Fresh Vegetables", icon: "🥦", sub: "Daily Mandi" },
  { id: 2, label: "Farm Fruits", icon: "🍎", sub: "Seasonal Picks" },
  { id: 3, label: "Dairy & Breakfast", icon: "🥛", sub: "Milk & Eggs" },
  { id: 4, label: "Atta, Rice & Dals", icon: "🌾", sub: "Grains & Pulses" },
  { id: 5, label: "Oils & Ghee", icon: "🫒", sub: "Kitchen Essentials" },
  { id: 6, label: "Snacks & Munchies", icon: "🍪", sub: "Biscuits & Chips" },
  { id: 7, label: "Drinks & Juices", icon: "🧃", sub: "Cool Beverages" },
  { id: 8, label: "Cleaning & Care", icon: "🧼", sub: "Home Hygiene" },
];

export const CURATED_FRESHMART_CATALOG: FreshMartItem[] = [
  // 1. Fresh Vegetables
  {
    productId: 101,
    name: "Vine-Ripened Hybrid Tomatoes",
    description: "Farm-fresh crisp tomatoes directly harvested from Kolar growers at dawn. Rich in lycopene and perfect for curries and salads.",
    basePrice: 38,
    categoryId: 1,
    unit: "1 kg Pack",
    weightOptions: ["500 g", "1 kg", "2 kg Mandi Crate"],
    shelfLife: "3–4 days (store in cool place)",
    origin: "Kolar Hydroponic Farms, Karnataka",
    productVariants: [
      {
        productVariantId: 2101,
        productId: 101,
        price: 50,
        salePrice: 38,
        image: ["https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 102,
    name: "Nashik Export Red Onions",
    description: "Firm, pungent, and sun-cured export grade red onions from Nashik. Long shelf life with crisp layers.",
    basePrice: 42,
    categoryId: 1,
    unit: "1 kg Pack",
    weightOptions: ["1 kg", "2 kg Mandi Bag", "5 kg Kitchen Crate"],
    shelfLife: "14–20 days (dry ventilated storage)",
    origin: "Nashik Mandi Direct, Maharashtra",
    productVariants: [
      {
        productVariantId: 2102,
        productId: 102,
        price: 55,
        salePrice: 42,
        image: ["https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 103,
    name: "Farm Fresh Table Potatoes (Aloo)",
    description: "Smooth skinned, soil-dusted table potatoes with high starch and rich flavor. Ideal for frying, boiling, or baking.",
    basePrice: 32,
    categoryId: 1,
    unit: "1 kg Pack",
    weightOptions: ["1 kg", "2 kg Mandi Bag", "5 kg Bag"],
    shelfLife: "15–25 days",
    origin: "Hassan Farms, Karnataka",
    productVariants: [
      {
        productVariantId: 2103,
        productId: 103,
        price: 45,
        salePrice: 32,
        image: ["https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 104,
    name: "Crisp Green Shimla Capsicum",
    description: "Vibrant deep green bell peppers with thick juicy walls. High in vitamin C and perfect for stir-fries and fajitas.",
    basePrice: 48,
    categoryId: 1,
    unit: "500 g Pack",
    weightOptions: ["250 g", "500 g", "1 kg"],
    shelfLife: "5–7 days (refrigerate)",
    origin: "Ooty Greenhouses, Tamil Nadu",
    productVariants: [
      {
        productVariantId: 2104,
        productId: 104,
        price: 65,
        salePrice: 48,
        image: ["https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 105,
    name: "Hydroponic Baby Spinach (Palak)",
    description: "Tender, dirt-free hydroponically nurtured baby spinach leaves. Pre-washed with mineral water and ready to cook.",
    basePrice: 28,
    categoryId: 1,
    unit: "250 g Bunch",
    weightOptions: ["250 g", "500 g Double Bunch"],
    shelfLife: "3 days (keep chilled)",
    origin: "Bengaluru Urban Hyperlocal Farms",
    productVariants: [
      {
        productVariantId: 2105,
        productId: 105,
        price: 40,
        salePrice: 28,
        image: ["https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },

  // 2. Farm Fruits
  {
    productId: 201,
    name: "Royal Delicious Shimla Apples",
    description: "Crisp, sweet, and aromatic crimson apples plucked from high-altitude orchard trees. Hand-graded for perfect crunch.",
    basePrice: 149,
    categoryId: 2,
    unit: "1 kg Pack",
    weightOptions: ["500 g (2 pcs)", "1 kg (4-5 pcs)", "2 kg Gift Box"],
    shelfLife: "7–10 days",
    origin: "Kotgarh Valley, Himachal Pradesh",
    productVariants: [
      {
        productVariantId: 2201,
        productId: 201,
        price: 199,
        salePrice: 149,
        image: ["https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 202,
    name: "Naturally Ripened Robusta Bananas",
    description: "Golden yellow sweet bananas ripened naturally without calcium carbide. Rich in potassium and instant energy.",
    basePrice: 48,
    categoryId: 2,
    unit: "1 Dozen (12 pcs)",
    weightOptions: ["6 pcs (Half Dozen)", "12 pcs (1 Dozen)"],
    shelfLife: "3–4 days",
    origin: "Theni Orchards, Tamil Nadu",
    productVariants: [
      {
        productVariantId: 2202,
        productId: 202,
        price: 65,
        salePrice: 48,
        image: ["https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 203,
    name: "Sweet Nagpur Mandarins (Oranges)",
    description: "Easy-to-peel juicy Nagpur oranges bursting with sweet citrus nectar and vitamin C.",
    basePrice: 85,
    categoryId: 2,
    unit: "1 kg Pack",
    weightOptions: ["1 kg (5-6 pcs)", "2 kg Value Box"],
    shelfLife: "6–8 days",
    origin: "Nagpur Groves, Maharashtra",
    productVariants: [
      {
        productVariantId: 2203,
        productId: 203,
        price: 110,
        salePrice: 85,
        image: ["https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },

  // 3. Dairy & Breakfast
  {
    productId: 301,
    name: "Amul Taaza Homogenised Toned Milk",
    description: "Pure pasteurised toned milk with 3.0% fat and 8.5% SNF. Wholesome and nourishing for morning tea and coffee.",
    basePrice: 54,
    categoryId: 3,
    unit: "1 L Pouch",
    weightOptions: ["500 ml", "1 L Pouch", "Pack of 2 (2L)"],
    shelfLife: "2 days (keep refrigerated below 4°C)",
    origin: "Gujarat Cooperative Milk Federation",
    productVariants: [
      {
        productVariantId: 2301,
        productId: 301,
        price: 56,
        salePrice: 54,
        image: ["https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 302,
    name: "Fresh Malai Paneer (Cottage Cheese)",
    description: "Ultra-soft and rich dairy malai paneer crafted from whole cow milk. Melt-in-mouth texture for shahi gravies.",
    basePrice: 89,
    categoryId: 3,
    unit: "200 g Block",
    weightOptions: ["200 g", "500 g Family Pack"],
    shelfLife: "15 days vacuum sealed",
    origin: "Amul Dairy, Anand",
    productVariants: [
      {
        productVariantId: 2302,
        productId: 302,
        price: 105,
        salePrice: 89,
        image: ["https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 303,
    name: "Farm Fresh Brown Country Eggs",
    description: "Nutritious brown eggs laid by free-range, grain-fed hens. Certified salmonella free and rich in Omega-3.",
    basePrice: 62,
    categoryId: 3,
    unit: "Pack of 6",
    weightOptions: ["Pack of 6", "Pack of 12", "Crate of 30"],
    shelfLife: "18 days in refrigerator",
    origin: "Namakkal Poultry Hub, Tamil Nadu",
    productVariants: [
      {
        productVariantId: 2303,
        productId: 303,
        price: 75,
        salePrice: 62,
        image: ["https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },

  // 4. Atta, Rice & Dals
  {
    productId: 401,
    name: "Aashirvaad Shudh Chakki Whole Wheat Atta",
    description: "100% whole wheat flour stone ground on traditional chakki. Absorbs more water for extra soft, fluffy rotis.",
    basePrice: 245,
    categoryId: 4,
    unit: "5 kg Bag",
    weightOptions: ["1 kg", "5 kg Bag", "10 kg Mega Saver"],
    shelfLife: "90 days",
    origin: "ITC Agri Business, Madhya Pradesh",
    productVariants: [
      {
        productVariantId: 2401,
        productId: 401,
        price: 275,
        salePrice: 245,
        image: ["https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 402,
    name: "Daawat Super Basmati Long Grain Rice",
    description: "Aged Himalayan foothills basmati rice with slender grains that elongate up to twice their length upon cooking.",
    basePrice: 129,
    categoryId: 4,
    unit: "1 kg Bag",
    weightOptions: ["1 kg", "5 kg Bag"],
    shelfLife: "24 months",
    origin: "Punjab & Haryana Terai",
    productVariants: [
      {
        productVariantId: 2402,
        productId: 402,
        price: 165,
        salePrice: 129,
        image: ["https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 403,
    name: "Tata Sampann Unpolished Toor Dal (Arhar)",
    description: "Naturally unpolished yellow pigeon peas that retain their protein and dietary fiber layers without water polishing.",
    basePrice: 168,
    categoryId: 4,
    unit: "1 kg Pack",
    weightOptions: ["500 g", "1 kg", "2 kg"],
    shelfLife: "12 months",
    origin: "Gulbarga Pulse Mandi, Karnataka",
    productVariants: [
      {
        productVariantId: 2403,
        productId: 403,
        price: 195,
        salePrice: 168,
        image: ["https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },

  // 5. Oils & Ghee
  {
    productId: 501,
    name: "Fortune Sunlite Refined Sunflower Oil",
    description: "Light, transparent edible sunflower oil fortified with Vitamin A and D. Zero cholesterol with high smoke point.",
    basePrice: 138,
    categoryId: 5,
    unit: "1 L Pouch",
    weightOptions: ["1 L Pouch", "5 L Can"],
    shelfLife: "9 months",
    origin: "Adani Wilmar Mills",
    productVariants: [
      {
        productVariantId: 2501,
        productId: 501,
        price: 160,
        salePrice: 138,
        image: ["https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 502,
    name: "Amul Pure Cow Desi Ghee",
    description: "Traditional golden granulated desi cow ghee prepared from fresh curd milk fat. Divine aroma and authentic taste.",
    basePrice: 340,
    categoryId: 5,
    unit: "500 ml Tin",
    weightOptions: ["500 ml Tin", "1 L Carton"],
    shelfLife: "12 months",
    origin: "Amul Federation, Anand",
    productVariants: [
      {
        productVariantId: 2502,
        productId: 502,
        price: 365,
        salePrice: 340,
        image: ["https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },

  // 6. Snacks & Munchies
  {
    productId: 601,
    name: "Haldiram's Nagpur Aloo Bhujia",
    description: "Classic spicy and crispy potato sev noodles blended with aromatic mint, chili, and authentic Indian spices.",
    basePrice: 115,
    categoryId: 6,
    unit: "400 g Pack",
    weightOptions: ["200 g", "400 g Family Pack"],
    shelfLife: "6 months",
    origin: "Haldiram Snacks, Nagpur",
    productVariants: [
      {
        productVariantId: 2601,
        productId: 601,
        price: 130,
        salePrice: 115,
        image: ["https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 602,
    name: "Britannia Good Day Cashew Cookies",
    description: "Rich buttery cookies loaded with premium roasted cashew nuts. Pairs wonderfully with evening tea.",
    basePrice: 45,
    categoryId: 6,
    unit: "200 g Pack",
    weightOptions: ["100 g", "200 g", "600 g Saver"],
    shelfLife: "6 months",
    origin: "Britannia Industries",
    productVariants: [
      {
        productVariantId: 2602,
        productId: 602,
        price: 50,
        salePrice: 45,
        image: ["https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },

  // 7. Drinks & Juices
  {
    productId: 701,
    name: "Real Fruit Power Mixed Fruit Juice",
    description: "Natural blend of apples, guavas, oranges, and mangoes with no added preservatives. Refreshing breakfast juice.",
    basePrice: 110,
    categoryId: 7,
    unit: "1 L Tetrapack",
    weightOptions: ["200 ml", "1 L Tetrapack"],
    shelfLife: "8 months",
    origin: "Dabur India Ltd",
    productVariants: [
      {
        productVariantId: 2701,
        productId: 701,
        price: 130,
        salePrice: 110,
        image: ["https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 702,
    name: "Coca-Cola Zero Sugar Sparkling Drink",
    description: "Crisp, delicious, and refreshing original Coca-Cola taste with zero sugar and zero calories.",
    basePrice: 45,
    categoryId: 7,
    unit: "750 ml Bottle",
    weightOptions: ["300 ml Can", "750 ml Bottle"],
    shelfLife: "6 months",
    origin: "Coca-Cola Bottlers India",
    productVariants: [
      {
        productVariantId: 2702,
        productId: 702,
        price: 50,
        salePrice: 45,
        image: ["https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },

  // 8. Cleaning & Hygiene
  {
    productId: 801,
    name: "Vim Lemon Dishwash Gel with Real Lime Juice",
    description: "Power of 100 lemons in every drop. Cleans tough burnt grease on utensils without scratching delicate non-stick cookware.",
    basePrice: 142,
    categoryId: 8,
    unit: "750 ml Bottle",
    weightOptions: ["250 ml", "750 ml Bottle", "2 L Refill"],
    shelfLife: "24 months",
    origin: "Hindustan Unilever Ltd",
    productVariants: [
      {
        productVariantId: 2801,
        productId: 801,
        price: 175,
        salePrice: 142,
        image: ["https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
  {
    productId: 802,
    name: "Dettol Original Germ Protection Liquid Handwash",
    description: "Trusted germ protection formula enriched with moisturizers. 10x better protection against bacteria and viruses.",
    basePrice: 99,
    categoryId: 8,
    unit: "675 ml Refill Pouch",
    weightOptions: ["200 ml Pump", "675 ml Refill Pouch"],
    shelfLife: "24 months",
    origin: "Reckitt Benckiser India",
    productVariants: [
      {
        productVariantId: 2802,
        productId: 802,
        price: 125,
        salePrice: 99,
        image: ["https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&w=600&q=80"],
      },
    ],
  },
] as unknown as FreshMartItem[];

export const FreshMartHome: React.FC<StorefrontEngineProps> = ({
  tenant,
  products,
  loading,
  searchTerm,
  onCardClick,
  onRequireLogin,
  dropdownOptions,
}) => {
  const [selectedCatId, setSelectedCatId] = useState<number>(0);
  const currentSlug = tenant?.slug || "fresh-mart";
  const storePrefix = `/store/${currentSlug}`;

  // Mini-cart tracking for floating quick-commerce bar
  const [cartState, setCartState] = useState<{ count: number; subtotal: number }>(() => {
    const scoped = getScopedCart(currentSlug);
    if (scoped && Array.isArray(scoped) && scoped.length > 0) {
      const count = scoped.reduce((sum: number, it: any) => sum + (it.quantity || 1), 0);
      const subtotal = scoped.reduce((sum: number, it: any) => sum + (it.price || 40) * (it.quantity || 1), 0);
      return { count, subtotal };
    }
    return { count: 0, subtotal: 0 };
  });

  useEffect(() => {
    const syncCart = () => {
      const scoped = getScopedCart(currentSlug);
      if (scoped && Array.isArray(scoped) && scoped.length > 0) {
        const count = scoped.reduce((sum: number, it: any) => sum + (it.quantity || 1), 0);
        const subtotal = scoped.reduce((sum: number, it: any) => sum + (it.price || 40) * (it.quantity || 1), 0);
        setCartState({ count, subtotal });
      } else {
        setCartState({ count: 0, subtotal: 0 });
      }
    };

    syncCart();
    window.addEventListener("cartUpdated", syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.removeEventListener("cartUpdated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, [currentSlug]);

  // Categories
  const categories = useMemo(() => {
    if (dropdownOptions?.categories && dropdownOptions.categories.length > 0) {
      return [
        { id: 0, label: "All Items", icon: "🛒", sub: "Complete Pantry" },
        ...dropdownOptions.categories.map((c) => ({
          id: c.categoryId,
          label: c.name,
          icon: "🥦",
          sub: "Fresh Category",
        })),
      ];
    }
    return POPULAR_BUBBLES;
  }, [dropdownOptions]);

  // Filter out any apparel or fashion items that may be in global seed database
  const isGroceryItem = (p: Product) => {
    const text = (p.name + " " + (p.description || "")).toLowerCase();
    const clothingKeywords = [
      "kurti", "saree", "anarkali", "lehenga", "dress", "jeans", "t-shirt",
      "tunic", "garment", "chanderi", "zardozi", "silk blend", "trouser", "shirt"
    ];
    return !clothingKeywords.some((k) => text.includes(k));
  };

  // Combine curated grocery catalog with valid database grocery products
  const allGroceryProducts = useMemo(() => {
    const validDbGroceries = (products || []).filter(isGroceryItem).filter(
      (p) => !CURATED_FRESHMART_CATALOG.some((c) => c.productId === p.productId)
    );
    return [...CURATED_FRESHMART_CATALOG, ...validDbGroceries];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = allGroceryProducts;
    if (selectedCatId !== 0) {
      list = list.filter((p) => p.categoryId === selectedCatId);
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
  }, [allGroceryProducts, selectedCatId, searchTerm]);

  // Featured "Today's Mandi Fresh Picks"
  const freshPicks = useMemo(() => {
    return allGroceryProducts.slice(0, 4);
  }, [allGroceryProducts]);

  const freeDeliveryThreshold = 199;
  const isFreeDeliveryUnlocked = cartState.subtotal >= freeDeliveryThreshold;
  const amountNeededForFree = Math.max(0, freeDeliveryThreshold - cartState.subtotal);

  return (
    <div className="freshmart-wrapper">
      {/* 1. Hyperlocal 15-Minute Express Bar */}
      <div className="freshmart-delivery-banner">
        <div className="freshmart-delivery-left">
          <span className="freshmart-badge-pill">
            <FaBolt size={10} style={{ marginRight: "3px" }} /> HYPERLOCAL
          </span>
          <span>⚡ Delivering to your door in <strong>15–20 mins</strong> from Indiranagar Dark Store</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem" }}>
          <FaLeaf style={{ color: "#a7f3d0" }} />
          <span>Farm-Fresh Mandi Guarantee • Harvested Today at 04:00 AM</span>
        </div>
      </div>

      {/* 2. Quick-Commerce Hero Banner */}
      {!searchTerm && (
        <div className="freshmart-hero">
          <div className="freshmart-hero-content">
            <div className="freshmart-hero-text">
              <span className="freshmart-hero-tag">
                <FaBolt size={11} /> 15-MINUTE MANDI DELIVERY
              </span>
              <h1>Farm Fresh Vegetables, Fruits &amp; Daily Staples</h1>
              <p>Direct from wholesale mandis and farmer collectives at unbeatable prices, delivered right to your kitchen.</p>
              <div className="freshmart-hero-badge-container">
                <span style={{ fontSize: "0.85rem", color: "#fef08a", fontWeight: 700 }}>
                  🌟 Certified Organic Harvests
                </span>
                <span style={{ fontSize: "0.85rem", color: "#fef08a", fontWeight: 700 }}>
                  🚚 Free Delivery over ₹{freeDeliveryThreshold}
                </span>
                <span style={{ fontSize: "0.85rem", color: "#fef08a", fontWeight: 700 }}>
                  🛡️ Zero-Question Doorstep Return
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Value Proposition Strip */}
      {!searchTerm && (
        <div className="freshmart-value-strip">
          <div className="freshmart-value-card">
            <div className="freshmart-value-icon">
              <FaPercentage />
            </div>
            <div>
              <h4 className="freshmart-value-title">Flat 10% Off First Mandi Order</h4>
              <p className="freshmart-value-desc">Use code <strong>FRESH10</strong> on checkout</p>
            </div>
          </div>

          <div className="freshmart-value-card">
            <div className="freshmart-value-icon">
              <FaTruck />
            </div>
            <div>
              <h4 className="freshmart-value-title">Free Express Shipping</h4>
              <p className="freshmart-value-desc">On all mandi baskets above ₹{freeDeliveryThreshold}</p>
            </div>
          </div>

          <div className="freshmart-value-card">
            <div className="freshmart-value-icon">
              <FaShieldAlt />
            </div>
            <div>
              <h4 className="freshmart-value-title">100% Farm Fresh Guarantee</h4>
              <p className="freshmart-value-desc">Inspected &amp; hand-graded with instant doorstep replacement</p>
            </div>
          </div>
        </div>
      )}

      {/* 4. Popular Categories Bubble Grid */}
      <div className="freshmart-bubble-section">
        <div className="freshmart-section-heading">
          <h2 className="freshmart-section-title">
            <span>🛒</span> Grocery Departments
          </h2>
          {selectedCatId !== 0 && (
            <button
              onClick={() => setSelectedCatId(0)}
              style={{
                background: "none",
                border: "none",
                color: "#059669",
                fontWeight: 700,
                fontSize: "0.85rem",
                cursor: "pointer",
              }}
            >
              Reset to All Items
            </button>
          )}
        </div>

        <div className="freshmart-bubble-grid">
          {categories.map((c) => (
            <div
              key={c.id}
              className={`freshmart-bubble-card ${selectedCatId === c.id ? "active" : ""}`}
              onClick={() => setSelectedCatId(c.id)}
            >
              <div className="freshmart-bubble-icon">{c.icon}</div>
              <span className="freshmart-bubble-name">{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Main Catalog Grid */}
      <div className="freshmart-container">
        {searchTerm && (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "0.6rem 1rem",
              marginBottom: "1rem",
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <FaSearch style={{ color: "#059669" }} />
            <span>
              Showing {filteredProducts.length} items for "<strong>{searchTerm}</strong>"
            </span>
          </div>
        )}

        {/* Today's Fresh Picks (Shelf) */}
        {!searchTerm && selectedCatId === 0 && freshPicks.length > 0 && (
          <div className="freshmart-picks-shelf">
            <div className="freshmart-section-heading" style={{ marginBottom: "1.25rem" }}>
              <h2 className="freshmart-section-title">
                <FaFire style={{ color: "#f59e0b" }} /> Today's Mandi Fresh Picks
              </h2>
              <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>
                Directly harvested this morning at wholesale mandi rates
              </span>
            </div>

            <div className="freshmart-picks-grid">
              {freshPicks.map((p) => (
                <FreshMartProductCard
                  key={`pick-${p.productId}`}
                  product={p}
                  onCardClick={onCardClick}
                  onRequireLogin={onRequireLogin}
                />
              ))}
            </div>
          </div>
        )}

        {/* Main Catalog Heading */}
        <div className="freshmart-section-heading" style={{ marginTop: "1rem" }}>
          <h2 className="freshmart-section-title">
            <span>🥦</span>
            {selectedCatId === 0
              ? "All Grocery Staples & Daily Produce"
              : categories.find((c) => c.id === selectedCatId)?.label || "Groceries"}
          </h2>
          <span style={{ fontSize: "0.825rem", color: "#64748b" }}>
            {filteredProducts.length} items available
          </span>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                border: "3px solid #e2e8f0",
                borderTopColor: "#059669",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 1rem",
              }}
            />
            <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Loading fresh grocery catalog...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="freshmart-grid">
            {filteredProducts.map((p) => (
              <FreshMartProductCard
                key={p.productId}
                product={p}
                onCardClick={onCardClick}
                onRequireLogin={onRequireLogin}
              />
            ))}
          </div>
        ) : (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              border: "1px dashed #cbd5e1",
              padding: "4rem 2rem",
              textAlign: "center",
              color: "#64748b",
            }}
          >
            <FaShoppingBag size={48} style={{ color: "#cbd5e1", marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "#1e293b", margin: "0 0 0.5rem" }}>
              No groceries found in this category
            </h3>
            <p style={{ fontSize: "0.875rem", margin: "0 0 1.25rem" }}>
              Try selecting "All Items" or searching for a different vegetable, fruit, or staple.
            </p>
            <button
              onClick={() => setSelectedCatId(0)}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "8px",
                background: "#059669",
                color: "#ffffff",
                border: "none",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              View All Groceries
            </button>
          </div>
        )}
      </div>

      {/* 6. Floating Quick-Commerce Sticky Basket Bar */}
      {cartState.count > 0 && (
        <div className="fm-floating-cart-bar">
          <div className="fm-floating-cart-inner">
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div className="fm-floating-cart-badge">
                <FaShoppingBag />
                <span>{cartState.count}</span>
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#ffffff" }}>
                  ₹{cartState.subtotal}
                </div>
                <div style={{ fontSize: "0.725rem", color: "#a7f3d0" }}>
                  {isFreeDeliveryUnlocked ? (
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <FaCheckCircle style={{ color: "#facc15" }} /> FREE 15-Min Delivery Unlocked
                    </span>
                  ) : (
                    `Add ₹${amountNeededForFree} more for FREE Delivery`
                  )}
                </div>
              </div>
            </div>

            <Link to={`${storePrefix}/cart`} className="fm-floating-cart-cta">
              View Basket <FaArrowRight />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default FreshMartHome;
