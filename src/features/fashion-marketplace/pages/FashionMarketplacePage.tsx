import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import "./FashionMarketplace.css";
import fashionService, { FALLBACK_FASHION_CATEGORIES } from "../../../Services/fashionService";
import {
  FashionCategory,
  FashionMarketplaceProduct,
  FashionStore,
  FashionFilterParams,
} from "../../../Types/Interface/IFashionMarketplace";
import { useToast } from "../../../Utils/Helper/ToastNotifications";
import { getScopedCart, setScopedCart } from "../../../Utils/Helper/authHelpers";
import {
  FaSearch,
  FaFilter,
  FaTimes,
  FaStar,
  FaStore,
  FaCrown,
  FaCheckCircle,
  FaChevronRight,
  FaRedo,
  FaEye,
  FaBalanceScale,
  FaShoppingBag,
  FaArrowRight,
} from "react-icons/fa";

// Curated multi-seller fallback product items covering all 11 Fashion categories
const CURATED_MARKETPLACE_PRODUCTS: FashionMarketplaceProduct[] = [
  // Women / Ethnic Wear (Fashor Boutique)
  {
    productId: 501,
    tenantId: 3,
    storeName: "Fashor Boutique & Trends",
    storeSlug: "fashor-boutique",
    name: "Handcrafted Banarasi Zardozi Anarkali Set",
    sku: "FSH-ZRD-01",
    description: "Pure Chanderi silk kurti set with intricate antique gold zari needlework, organza dupatta, and churidar pants.",
    categoryId: 1,
    categoryName: "Women",
    categorySlug: "women",
    subcategoryId: 104,
    subcategoryName: "Kurtis & Ethnic Wear",
    subcategorySlug: "women-kurtis",
    gender: "Women",
    basePrice: 3499,
    salePrice: 2499,
    discountPercentage: 29,
    rating: 4.9,
    reviewCount: 42,
    images: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Crimson", "Gold"],
    fabric: "Chanderi Silk",
    occasion: "Weddings",
    fit: "Anarkali Flare",
    inStock: true,
  },
  {
    productId: 502,
    tenantId: 3,
    storeName: "Fashor Boutique & Trends",
    storeSlug: "fashor-boutique",
    name: "Hand-Embroidered Chanderi Kurti & Palazzo Set",
    sku: "FSH-CHD-02",
    description: "Pure Chanderi silk kurti with delicate resham threadwork, scalloped organza borders, and silk palazzo.",
    categoryId: 1,
    categoryName: "Women",
    categorySlug: "women",
    subcategoryId: 104,
    subcategoryName: "Kurtis & Ethnic Wear",
    subcategorySlug: "women-kurtis",
    gender: "Women",
    basePrice: 2699,
    salePrice: 1899,
    discountPercentage: 30,
    rating: 4.8,
    reviewCount: 38,
    images: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"],
    sizes: ["M", "L", "XL"],
    colors: ["Emerald", "Teal"],
    fabric: "Chanderi Silk",
    occasion: "Festive",
    fit: "Straight",
    inStock: true,
  },
  {
    productId: 503,
    tenantId: 3,
    storeName: "Fashor Boutique & Trends",
    storeSlug: "fashor-boutique",
    name: "Royal Heritage Banarasi Katan Silk Saree",
    sku: "FSH-SAR-03",
    description: "Master-woven heirloom Banarasi Katan silk saree with antique zari floral jaal and contrast pallu.",
    categoryId: 7,
    categoryName: "Ethnic & Traditional Wear",
    categorySlug: "ethnic-wear",
    subcategoryId: 701,
    subcategoryName: "Banarasi & Silk Sarees",
    subcategorySlug: "ethnic-sarees",
    gender: "Women",
    basePrice: 4999,
    salePrice: 3899,
    discountPercentage: 22,
    rating: 5.0,
    reviewCount: 64,
    images: ["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"],
    sizes: ["Free Size"],
    colors: ["Royal Blue", "Gold"],
    fabric: "Mulberry Silk",
    occasion: "Weddings",
    fit: "Traditional Drape",
    inStock: true,
  },
  {
    productId: 504,
    tenantId: 3,
    storeName: "Fashor Boutique & Trends",
    storeSlug: "fashor-boutique",
    name: "Tiered Mulberry Silk Evening Maxi Gown",
    sku: "FSH-DRS-04",
    description: "Fluid mulberry silk maxi dress with cowl neckline, pleated empire waist, and gathered flared hem.",
    categoryId: 1,
    categoryName: "Women",
    categorySlug: "women",
    subcategoryId: 101,
    subcategoryName: "Dresses",
    subcategorySlug: "women-dresses",
    gender: "Women",
    basePrice: 3200,
    salePrice: 2199,
    discountPercentage: 31,
    rating: 4.7,
    reviewCount: 29,
    images: ["https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=800&q=80"],
    sizes: ["XS", "S", "M", "L"],
    colors: ["Dusty Pink", "Mauve"],
    fabric: "Georgette",
    occasion: "Evening",
    fit: "A-Line",
    inStock: true,
  },

  // Men (StyleThread Studio)
  {
    productId: 601,
    tenantId: 6,
    storeName: "StyleThread",
    storeSlug: "style-thread",
    name: "Pure Linen Slim Mandarin Collar Shirt",
    sku: "STS-SHR-01",
    description: "Tailored European flax pure linen casual shirt with breathable weave, mother-of-pearl buttons, and barrel cuffs.",
    categoryId: 2,
    categoryName: "Men",
    categorySlug: "men",
    subcategoryId: 201,
    subcategoryName: "Shirts",
    subcategorySlug: "men-shirts",
    gender: "Men",
    basePrice: 1999,
    salePrice: 1499,
    discountPercentage: 25,
    rating: 4.6,
    reviewCount: 51,
    images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["Ivory", "Sky Blue", "Olive"],
    fabric: "Linen",
    fit: "Slim Fit",
    inStock: true,
  },
  {
    productId: 602,
    tenantId: 6,
    storeName: "StyleThread",
    storeSlug: "style-thread",
    name: "Raw Indigo Selvedge Tapered Denim Jeans",
    sku: "STS-DEN-02",
    description: "13.5oz shuttle-loom Japanese selvedge denim with natural indigo rope-dyeing and custom copper hardware.",
    categoryId: 2,
    categoryName: "Men",
    categorySlug: "men",
    subcategoryId: 203,
    subcategoryName: "Jeans & Trousers",
    subcategorySlug: "men-jeans",
    gender: "Men",
    basePrice: 2899,
    salePrice: 2199,
    discountPercentage: 24,
    rating: 4.8,
    reviewCount: 33,
    images: ["https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80"],
    sizes: ["30", "32", "34", "36"],
    colors: ["Raw Indigo"],
    fabric: "Denim",
    fit: "Tapered",
    inStock: true,
  },
  {
    productId: 603,
    tenantId: 6,
    storeName: "StyleThread",
    storeSlug: "style-thread",
    name: "Artisanal Silk Blend Kurta & Churidar Set",
    sku: "STS-ETH-03",
    description: "Self-textured tussar silk festive kurta with subtle thread embroidery on placket, paired with churidar.",
    categoryId: 2,
    categoryName: "Men",
    categorySlug: "men",
    subcategoryId: 204,
    subcategoryName: "Ethnic Wear",
    subcategorySlug: "men-ethnic",
    gender: "Men",
    basePrice: 3199,
    salePrice: 2299,
    discountPercentage: 28,
    rating: 4.7,
    reviewCount: 22,
    images: ["https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80"],
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["Mustard", "Ivory"],
    fabric: "Silk Blend",
    occasion: "Festive",
    fit: "Regular Fit",
    inStock: true,
  },

  // Sportswear & Activewear
  {
    productId: 701,
    tenantId: 6,
    storeName: "StyleThread",
    storeSlug: "style-thread",
    name: "Aerotech Dry-Fit Performance Training Tee",
    sku: "STS-SPT-01",
    description: "Ultralight moisture-wicking training t-shirt with 4-way stretch fabric and antimicrobial finish.",
    categoryId: 5,
    categoryName: "Sportswear & Activewear",
    categorySlug: "sportswear",
    subcategoryId: 504,
    subcategoryName: "Sports T-Shirts",
    subcategorySlug: "sportswear-tees",
    gender: "Unisex",
    basePrice: 1299,
    salePrice: 899,
    discountPercentage: 30,
    rating: 4.6,
    reviewCount: 45,
    images: ["https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Jet Black", "Charcoal", "Volt Blue"],
    fabric: "Polyester Dry-Fit",
    activityType: "Gym & Training",
    inStock: true,
  },
  {
    productId: 702,
    tenantId: 6,
    storeName: "StyleThread",
    storeSlug: "style-thread",
    name: "Pro-Athlete Flex Compression Track Pants",
    sku: "STS-SPT-02",
    description: "Tapered athletic joggers with zippered side pockets, ergonomic knee paneling, and reflective accents.",
    categoryId: 5,
    categoryName: "Sportswear & Activewear",
    categorySlug: "sportswear",
    subcategoryId: 505,
    subcategoryName: "Track Pants",
    subcategorySlug: "sportswear-trackpants",
    gender: "Unisex",
    basePrice: 1799,
    salePrice: 1249,
    discountPercentage: 30,
    rating: 4.9,
    reviewCount: 67,
    images: ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"],
    sizes: ["M", "L", "XL"],
    colors: ["Jet Black", "Navy"],
    fabric: "Spandex Blend",
    activityType: "Running & Gym",
    inStock: true,
  },

  // Kids
  {
    productId: 801,
    tenantId: 6,
    storeName: "StyleThread",
    storeSlug: "style-thread",
    name: "Organic Cotton Kids Festive Kurta & Pyjama Set",
    sku: "STS-KID-01",
    description: "100% GOTS organic cotton soft ethnic set for boys with joyful handblock prints and coconut shell buttons.",
    categoryId: 3,
    categoryName: "Kids",
    categorySlug: "kids",
    subcategoryId: 301,
    subcategoryName: "Boys Clothing",
    subcategorySlug: "kids-boys",
    gender: "Kids",
    basePrice: 1499,
    salePrice: 999,
    discountPercentage: 33,
    rating: 4.8,
    reviewCount: 19,
    images: ["https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80"],
    sizes: ["2-3 Y", "4-5 Y", "6-7 Y", "8-9 Y"],
    colors: ["Mustard", "Sky Blue"],
    fabric: "Organic Cotton",
    occasion: "Festive",
    inStock: true,
  },

  // Footwear
  {
    productId: 901,
    tenantId: 3,
    storeName: "Fashor Boutique & Trends",
    storeSlug: "fashor-boutique",
    name: "Handcrafted Zari Mukaish Bridal Jutti",
    sku: "FSH-FTW-01",
    description: "Genuine leather hand-stitched traditional jutti embellished with antique golden mukaish wire and pearl drops.",
    categoryId: 10,
    categoryName: "Footwear",
    categorySlug: "footwear",
    subcategoryId: 1002,
    subcategoryName: "Ethnic Juttis & Mojris",
    subcategorySlug: "footwear-juttis",
    gender: "Women",
    basePrice: 2200,
    salePrice: 1599,
    discountPercentage: 27,
    rating: 4.9,
    reviewCount: 31,
    images: ["https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80"],
    sizes: ["36", "37", "38", "39", "40"],
    colors: ["Gold", "Champagne"],
    fabric: "Genuine Leather",
    occasion: "Weddings",
    inStock: true,
  },

  // Fashion Accessories
  {
    productId: 902,
    tenantId: 3,
    storeName: "Fashor Boutique & Trends",
    storeSlug: "fashor-boutique",
    name: "Embroidered Raw Silk Potli Clutch Bag",
    sku: "FSH-ACC-01",
    description: "Handcrafted festive potli with floral zardozi bullion embroidery, drawstring tassels, and pearl beaded handle.",
    categoryId: 11,
    categoryName: "Fashion Accessories",
    categorySlug: "accessories",
    subcategoryId: 1101,
    subcategoryName: "Handbags & Clutches",
    subcategorySlug: "acc-handbags",
    gender: "Women",
    basePrice: 1299,
    salePrice: 899,
    discountPercentage: 30,
    rating: 4.7,
    reviewCount: 24,
    images: ["https://images.unsplash.com/photo-1523779917675-b6ed3a42a561?auto=format&fit=crop&w=800&q=80"],
    sizes: ["Standard"],
    colors: ["Crimson", "Gold"],
    fabric: "Raw Silk",
    occasion: "Weddings",
    inStock: true,
  },
];

const CURATED_FASHION_STORES: FashionStore[] = [
  {
    tenantId: 3,
    storeName: "Fashor Boutique & Trends",
    slug: "fashor-boutique",
    logoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    bannerImageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=80",
    heroSubtitle: "Haute Couture Atelier • Banarasi Silks & Artisanal Ensembles",
    rating: 4.9,
    totalProducts: 24,
    sellingCategories: ["Women", "Ethnic & Traditional Wear", "Western Wear", "Fashion Accessories"],
  },
  {
    tenantId: 6,
    storeName: "StyleThread",
    slug: "style-thread",
    logoUrl: "/assets/brands/stylethread/stylethread-logo.png",
    bannerImageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80",
    heroSubtitle: "Threads That Define Your Style • Contemporary Luxury Menswear, Activewear & Footwear",
    rating: 4.8,
    totalProducts: 18,
    sellingCategories: ["Men", "Sportswear & Activewear", "Kids", "Unisex", "Western Wear", "Footwear"],
  },
];

const FABRIC_OPTIONS = ["Silk", "Chanderi Silk", "Cotton", "Linen", "Denim", "Georgette", "Polyester", "Spandex Blend"];
const OCCASION_OPTIONS = ["Weddings", "Festive", "Evening", "Casual", "Workwear", "Gym & Training"];
const COLOR_OPTIONS = [
  { name: "Crimson", hex: "#be123c" },
  { name: "Emerald", hex: "#047857" },
  { name: "Royal Blue", hex: "#1d4ed8" },
  { name: "Gold", hex: "#eab308" },
  { name: "Jet Black", hex: "#09090b" },
  { name: "Ivory", hex: "#f8fafc" },
  { name: "Mustard", hex: "#d97706" },
  { name: "Dusty Pink", hex: "#f472b6" },
];
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];

export const FashionMarketplacePage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Search & Navigation Filters from URL
  const activeCategorySlug = categorySlug || searchParams.get("category") || "";
  const activeSubcategory = searchParams.get("subcategory") || "";
  const activeStore = searchParams.get("store") || "";
  const activeGender = searchParams.get("gender") || "";
  const activeSize = searchParams.get("size") || "";
  const activeColor = searchParams.get("color") || "";
  const activeFabric = searchParams.get("fabric") || "";
  const activeOccasion = searchParams.get("occasion") || "";
  const activeActivity = searchParams.get("activityType") || "";
  const activeDiscount = searchParams.get("minDiscount") ? Number(searchParams.get("minDiscount")) : 0;
  const activeSort = searchParams.get("sortBy") || "featured";
  const urlSearch = searchParams.get("search") || "";

  // Component State
  const [categories, setCategories] = useState<FashionCategory[]>(FALLBACK_FASHION_CATEGORIES);
  const [stores, setStores] = useState<FashionStore[]>(CURATED_FASHION_STORES);
  const [products, setProducts] = useState<FashionMarketplaceProduct[]>(CURATED_MARKETPLACE_PRODUCTS);
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);
  const [searchInput, setSearchInput] = useState<string>(urlSearch);

  // Phase 2 State: Quick View, Compare & Store Hover
  const { showToast } = useToast();
  const [quickViewProduct, setQuickViewProduct] = useState<FashionMarketplaceProduct | null>(null);
  const [quickViewSelectedSize, setQuickViewSelectedSize] = useState<string>("M");
  const [quickViewImageIdx, setQuickViewImageIdx] = useState<number>(0);

  const [compareList, setCompareList] = useState<FashionMarketplaceProduct[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState<boolean>(false);
  const [hoveredStoreKey, setHoveredStoreKey] = useState<string | null>(null);

  const handleOpenQuickView = (p: FashionMarketplaceProduct) => {
    setQuickViewProduct(p);
    setQuickViewSelectedSize(p.sizes?.[0] || "M");
    setQuickViewImageIdx(0);
  };

  const handleQuickViewAddToBag = () => {
    if (!quickViewProduct) return;
    const storeSlug = quickViewProduct.storeSlug;
    const currentCart = getScopedCart(storeSlug);
    const existingIdx = currentCart.findIndex(
      (item: any) =>
        (item.id === quickViewProduct.productId || item.productId === quickViewProduct.productId) &&
        item.size === quickViewSelectedSize
    );
    let updated;
    if (existingIdx > -1) {
      updated = [...currentCart];
      updated[existingIdx].quantity = (updated[existingIdx].quantity || 1) + 1;
    } else {
      updated = [
        ...currentCart,
        {
          id: quickViewProduct.productId,
          productId: quickViewProduct.productId,
          title: quickViewProduct.name,
          name: quickViewProduct.name,
          size: quickViewSelectedSize,
          price: quickViewProduct.salePrice,
          originalPrice: quickViewProduct.basePrice,
          imageUrl: quickViewProduct.images?.[0] || "",
          fabric: quickViewProduct.fabric || "Pure Atelier Textile",
          colorName: quickViewProduct.colors?.[0] || "Signature",
          quantity: 1,
        },
      ];
    }
    setScopedCart(updated, storeSlug);
    window.dispatchEvent(new Event("cartUpdated"));
    window.dispatchEvent(new Event("openCartDrawer"));
    showToast("success", `Added ${quickViewProduct.name} (Size: ${quickViewSelectedSize}) to your bag!`);
    setQuickViewProduct(null);
  };

  const handleToggleCompare = (p: FashionMarketplaceProduct) => {
    setCompareList((prev) => {
      const exists = prev.some((it) => it.productId === p.productId);
      if (exists) {
        showToast("info", `Removed ${p.name} from comparison tray.`);
        return prev.filter((it) => it.productId !== p.productId);
      }
      if (prev.length >= 3) {
        showToast("error", "You can compare up to 3 products at a time.");
        return prev;
      }
      showToast("success", `Added ${p.name} to comparison tray (${prev.length + 1}/3).`);
      return [...prev, p];
    });
  };

  const handleRemoveCompareItem = (id: number) => {
    setCompareList((prev) => prev.filter((it) => it.productId !== id));
  };

  // Load Categories & Stores on Mount
  useEffect(() => {
    fashionService.getFashionCategories().then((res) => {
      if (res && res.length > 0) setCategories(res);
    });

    fashionService.getFashionStores().then((res) => {
      if (res && res.length > 0) setStores(res);
    });
  }, []);

  // Fetch Marketplace Products from Backend with Fallback
  useEffect(() => {
    setLoading(true);
    const filterParams: FashionFilterParams = {
      category: activeCategorySlug || undefined,
      subcategory: activeSubcategory || undefined,
      store: activeStore || undefined,
      gender: activeGender || undefined,
      size: activeSize || undefined,
      color: activeColor || undefined,
      fabric: activeFabric || undefined,
      occasion: activeOccasion || undefined,
      activityType: activeActivity || undefined,
      minDiscount: activeDiscount > 0 ? activeDiscount : undefined,
      search: urlSearch || undefined,
      sortBy: activeSort,
    };

    fashionService
      .getFashionMarketplaceProducts(filterParams)
      .then((res) => {
        if (res?.products && res.products.length > 0) {
          setProducts(res.products);
        } else {
          // Filter curated fallback list
          let list = [...CURATED_MARKETPLACE_PRODUCTS];
          if (activeCategorySlug) {
            list = list.filter((p) => p.categorySlug.toLowerCase() === activeCategorySlug.toLowerCase());
          }
          if (activeSubcategory) {
            list = list.filter((p) => p.subcategorySlug?.toLowerCase() === activeSubcategory.toLowerCase());
          }
          if (activeStore) {
            list = list.filter((p) => p.storeSlug.toLowerCase() === activeStore.toLowerCase());
          }
          if (activeFabric) {
            list = list.filter((p) => p.fabric?.toLowerCase().includes(activeFabric.toLowerCase()));
          }
          if (activeOccasion) {
            list = list.filter((p) => p.occasion?.toLowerCase() === activeOccasion.toLowerCase());
          }
          if (activeActivity) {
            list = list.filter((p) => p.activityType?.toLowerCase().includes(activeActivity.toLowerCase()));
          }
          if (activeColor) {
            list = list.filter((p) => p.colors?.some((c) => c.toLowerCase() === activeColor.toLowerCase()));
          }
          if (activeSize) {
            list = list.filter((p) => p.sizes?.includes(activeSize));
          }
          if (activeDiscount > 0) {
            list = list.filter((p) => p.discountPercentage >= activeDiscount);
          }
          if (urlSearch) {
            const q = urlSearch.toLowerCase();
            list = list.filter(
              (p) =>
                p.name.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                p.categoryName.toLowerCase().includes(q)
            );
          }
          if (activeSort === "price-low") {
            list.sort((a, b) => a.salePrice - b.salePrice);
          } else if (activeSort === "price-high") {
            list.sort((a, b) => b.salePrice - a.salePrice);
          } else if (activeSort === "rating") {
            list.sort((a, b) => b.rating - a.rating);
          }
          setProducts(list);
        }
      })
      .finally(() => setLoading(false));
  }, [
    activeCategorySlug,
    activeSubcategory,
    activeStore,
    activeGender,
    activeSize,
    activeColor,
    activeFabric,
    activeOccasion,
    activeActivity,
    activeDiscount,
    activeSort,
    urlSearch,
  ]);

  // Current Active Category Object
  const currentCategoryObj = useMemo(() => {
    return categories.find((c) => c.slug.toLowerCase() === activeCategorySlug.toLowerCase());
  }, [categories, activeCategorySlug]);

  // Subcategories available for active category
  const availableSubcategories = useMemo(() => {
    return currentCategoryObj?.subcategories || [];
  }, [currentCategoryObj]);

  // Dynamic Banner Properties based on category
  const bannerMeta = useMemo(() => {
    if (activeCategorySlug === "women") {
      return {
        title: "Women's Fashion Atelier",
        subtitle: "Dresses, kurtis, silk sarees, chic western cuts and festive celebratory ensembles",
        bgUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (activeCategorySlug === "men") {
      return {
        title: "Men's Luxury & Casual Edit",
        subtitle: "Pure linen shirts, artisanal raw denim, tailored ethnic kurtas and modern activewear",
        bgUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (activeCategorySlug === "sportswear") {
      return {
        title: "Sportswear & Performance Activewear",
        subtitle: "Gym dry-fit tees, yoga compression sets, runners and high-performance training gear",
        bgUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (activeCategorySlug === "ethnic-wear") {
      return {
        title: "Heritage Ethnic & Traditional Weaves",
        subtitle: "Banarasi katan silks, hand-embroidered zardozi anarkalis, and bridal trousseaus",
        bgUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (activeCategorySlug === "kids") {
      return {
        title: "Kids & Young Explorers",
        subtitle: "Comfortable organic cotton wear, festive outfits, playful sets and school wear",
        bgUrl: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (activeCategorySlug === "footwear") {
      return {
        title: "Artisanal Footwear & Shoes",
        subtitle: "Handcrafted zari juttis, sneakers, formal oxfords and celebration footwear",
        bgUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (activeCategorySlug === "accessories") {
      return {
        title: "Fashion Accessories & Fine Accents",
        subtitle: "Embroidered potlis, leather belts, luxury sunglasses and statement jewellery",
        bgUrl: "https://images.unsplash.com/photo-1523779917675-b6ed3a42a561?auto=format&fit=crop&w=1920&q=85",
      };
    }
    return {
      title: "Unified Fashion Marketplace",
      subtitle: "Discover all fashion categories, boutique designers, and authentic independent sellers in one destination",
      bgUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=85",
    };
  }, [activeCategorySlug]);

  // Filter Update Helper
  const updateFilter = (key: string, value: string | null) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!value) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("search", searchInput.trim() || null);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    if (categorySlug) {
      navigate(`/fashion/${categorySlug}`);
    } else {
      navigate("/fashion");
    }
  };

  // Active Filter Count
  const activeChips = [
    activeCategorySlug ? { key: "category", label: `Category: ${currentCategoryObj?.categoryName || activeCategorySlug}` } : null,
    activeSubcategory ? { key: "subcategory", label: `Subcategory: ${activeSubcategory}` } : null,
    activeStore ? { key: "store", label: `Store: ${activeStore}` } : null,
    activeSize ? { key: "size", label: `Size: ${activeSize}` } : null,
    activeColor ? { key: "color", label: `Color: ${activeColor}` } : null,
    activeFabric ? { key: "fabric", label: `Fabric: ${activeFabric}` } : null,
    activeOccasion ? { key: "occasion", label: `Occasion: ${activeOccasion}` } : null,
    activeActivity ? { key: "activityType", label: `Activity: ${activeActivity}` } : null,
    activeDiscount > 0 ? { key: "minDiscount", label: `${activeDiscount}%+ Off` } : null,
    urlSearch ? { key: "search", label: `Search: "${urlSearch}"` } : null,
  ].filter(Boolean) as { key: string; label: string }[];

  return (
    <div className="fashion-marketplace-root">
      {/* 1. RUNWAY HERO BANNER */}
      <section className="fmp-hero-banner" aria-label="Fashion Runway Header">
        <img src={bannerMeta.bgUrl} alt={bannerMeta.title} className="fmp-hero-bg-img" />
        <div className="fmp-hero-overlay" />
        <div className="fmp-hero-content">
          <div className="fmp-hero-badge">
            <FaCrown size={12} />
            <span>DukaanOnline Fashion Marketplace</span>
          </div>
          <h1 className="fmp-hero-title">{bannerMeta.title}</h1>
          <p className="fmp-hero-subtitle">{bannerMeta.subtitle}</p>

          <form className="fmp-hero-search" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              placeholder="Search across styles, kurti sets, sarees, shirts, linen, sportswear..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit">
              <FaSearch />
              <span>Search</span>
            </button>
          </form>
        </div>
      </section>

      {/* 2. DYNAMIC FASHION CATEGORY TABS / CARDS */}
      <section className="fmp-categories-container" aria-label="Fashion Categories">
        <div className="fmp-category-cards-grid">
          {/* All Fashion Card */}
          <Link
            to="/fashion"
            className={`fmp-cat-card ${!activeCategorySlug ? "active" : ""}`}
            onClick={() => updateFilter("subcategory", null)}
          >
            <span className="fmp-cat-card-icon">✨</span>
            <span className="fmp-cat-card-title">All Fashion</span>
          </Link>

          {/* 11 Main Fashion Categories */}
          {categories.map((cat) => (
            <Link
              key={cat.categoryId}
              to={`/fashion/${cat.slug}`}
              className={`fmp-cat-card ${activeCategorySlug === cat.slug ? "active" : ""}`}
              onClick={() => updateFilter("subcategory", null)}
            >
              <span className="fmp-cat-card-icon">{cat.icon || "👗"}</span>
              <span className="fmp-cat-card-title">{cat.categoryName}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. DYNAMIC SUBCATEGORIES PILL BAR */}
      {availableSubcategories.length > 0 && (
        <div className="fmp-subcategories-bar" aria-label="Subcategories">
          <button
            type="button"
            className={`fmp-subcat-pill ${!activeSubcategory ? "active" : ""}`}
            onClick={() => updateFilter("subcategory", null)}
          >
            All {currentCategoryObj?.categoryName}
          </button>
          {availableSubcategories.map((sub) => (
            <button
              key={sub.categoryId}
              type="button"
              className={`fmp-subcat-pill ${activeSubcategory === sub.slug ? "active" : ""}`}
              onClick={() => updateFilter("subcategory", sub.slug)}
            >
              {sub.categoryName}
            </button>
          ))}
        </div>
      )}

      {/* 4. RESULTS META & SORT CONTROLS BAR */}
      <div className="fmp-controls-bar">
        <div className="fmp-results-meta">
          <span className="fmp-results-count">{products.length} Products</span>
          <span className="fmp-results-category">
            in {currentCategoryObj?.categoryName || "All Fashion"}
            {activeSubcategory && ` › ${activeSubcategory.replace(/-/g, " ")}`}
          </span>
        </div>

        <div className="fmp-controls-right">
          <button
            type="button"
            className="fmp-mobile-filter-btn"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          >
            <FaFilter />
            <span>Filters {activeChips.length > 0 && `(${activeChips.length})`}</span>
          </button>

          <select
            className="fmp-sort-select"
            value={activeSort}
            onChange={(e) => updateFilter("sortBy", e.target.value)}
          >
            <option value="featured">Sort by: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      {/* 5. ACTIVE FILTER CHIPS */}
      {activeChips.length > 0 && (
        <div className="fmp-chips-bar" aria-label="Active Filters">
          {activeChips.map((chip) => (
            <span key={chip.key} className="fmp-chip">
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => {
                  if (chip.key === "category") navigate("/fashion");
                  else updateFilter(chip.key, null);
                }}
                aria-label={`Remove filter ${chip.label}`}
              >
                <FaTimes size={10} />
              </button>
            </span>
          ))}
          <button type="button" className="fmp-clear-all-btn" onClick={clearAllFilters}>
            Clear All
          </button>
        </div>
      )}

      {/* 6. MAIN LAYOUT: SIDEBAR + PRODUCT GRID */}
      <div className="fmp-layout-container">
        {/* Left Dynamic Filter Sidebar */}
        <aside className={`fmp-sidebar ${mobileFilterOpen ? "mobile-open" : ""}`}>
          <div className="fmp-sidebar-header">
            <h3>Filters</h3>
            {activeChips.length > 0 && (
              <button type="button" className="fmp-clear-all-btn" onClick={clearAllFilters}>
                Reset
              </button>
            )}
            {mobileFilterOpen && (
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                style={{ background: "transparent", border: "none", cursor: "pointer" }}
              >
                <FaTimes />
              </button>
            )}
          </div>

          {/* Filter 1: Stores / Boutiques */}
          <div className="fmp-filter-group">
            <div className="fmp-filter-title">
              <span>Seller Store</span>
            </div>
            <div className="fmp-filter-options-list">
              <label className="fmp-filter-checkbox-label">
                <input
                  type="radio"
                  name="storeFilter"
                  checked={!activeStore}
                  onChange={() => updateFilter("store", null)}
                />
                <span>All Stores</span>
              </label>
              {stores.map((s) => (
                <label key={s.tenantId} className="fmp-filter-checkbox-label">
                  <input
                    type="radio"
                    name="storeFilter"
                    checked={activeStore === s.slug}
                    onChange={() => updateFilter("store", s.slug)}
                  />
                  <span>{s.storeName}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Filter 2: Dynamic Category Specific Filters */}
          {/* For Women / Ethnic: Occasion */}
          {(activeCategorySlug === "women" || activeCategorySlug === "ethnic-wear" || !activeCategorySlug) && (
            <div className="fmp-filter-group">
              <div className="fmp-filter-title">
                <span>Occasion</span>
              </div>
              <div className="fmp-filter-options-list">
                {OCCASION_OPTIONS.map((occ) => (
                  <label key={occ} className="fmp-filter-checkbox-label">
                    <input
                      type="radio"
                      name="occasionFilter"
                      checked={activeOccasion.toLowerCase() === occ.toLowerCase()}
                      onChange={() =>
                        updateFilter(
                          "occasion",
                          activeOccasion.toLowerCase() === occ.toLowerCase() ? null : occ
                        )
                      }
                    />
                    <span>{occ}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* For Sportswear: Activity Type */}
          {activeCategorySlug === "sportswear" && (
            <div className="fmp-filter-group">
              <div className="fmp-filter-title">
                <span>Activity Type</span>
              </div>
              <div className="fmp-filter-options-list">
                {["Gym & Training", "Running", "Yoga & Studio", "Sports Track"].map((act) => (
                  <label key={act} className="fmp-filter-checkbox-label">
                    <input
                      type="radio"
                      name="activityFilter"
                      checked={activeActivity.toLowerCase() === act.toLowerCase()}
                      onChange={() =>
                        updateFilter(
                          "activityType",
                          activeActivity.toLowerCase() === act.toLowerCase() ? null : act
                        )
                      }
                    />
                    <span>{act}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Filter 3: Fabric */}
          <div className="fmp-filter-group">
            <div className="fmp-filter-title">
              <span>Fabric / Material</span>
            </div>
            <div className="fmp-filter-options-list">
              {FABRIC_OPTIONS.map((fab) => (
                <label key={fab} className="fmp-filter-checkbox-label">
                  <input
                    type="radio"
                    name="fabricFilter"
                    checked={activeFabric.toLowerCase() === fab.toLowerCase()}
                    onChange={() =>
                      updateFilter(
                        "fabric",
                        activeFabric.toLowerCase() === fab.toLowerCase() ? null : fab
                      )
                    }
                  />
                  <span>{fab}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Filter 4: Sizes */}
          <div className="fmp-filter-group">
            <div className="fmp-filter-title">
              <span>Size</span>
            </div>
            <div className="fmp-size-grid">
              {SIZE_OPTIONS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`fmp-size-btn ${activeSize === sz ? "active" : ""}`}
                  onClick={() => updateFilter("size", activeSize === sz ? null : sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Filter 5: Color Swatches */}
          <div className="fmp-filter-group">
            <div className="fmp-filter-title">
              <span>Color</span>
            </div>
            <div className="fmp-color-swatches">
              {COLOR_OPTIONS.map((c) => (
                <div
                  key={c.name}
                  className={`fmp-color-dot ${activeColor === c.name ? "active" : ""}`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                  onClick={() => updateFilter("color", activeColor === c.name ? null : c.name)}
                />
              ))}
            </div>
          </div>

          {/* Filter 6: Discount */}
          <div className="fmp-filter-group">
            <div className="fmp-filter-title">
              <span>Discount</span>
            </div>
            <div className="fmp-filter-options-list">
              {[10, 20, 30, 40].map((d) => (
                <label key={d} className="fmp-filter-checkbox-label">
                  <input
                    type="radio"
                    name="discountFilter"
                    checked={activeDiscount === d}
                    onChange={() => updateFilter("minDiscount", activeDiscount === d ? null : String(d))}
                  />
                  <span>{d}% and above</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Product Grid */}
        <main className="fmp-products-section">
          {loading ? (
            <div style={{ textAlign: "center", padding: "4rem 1rem", color: "#78716c" }}>
              <p>Discovering handcrafted styles from our curated boutiques...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="fmp-empty-state">
              <div className="fmp-empty-icon">👗</div>
              <h3 className="fmp-empty-title">No styles matched your criteria</h3>
              <p className="fmp-empty-desc">
                Try selecting fewer filters, changing your category, or searching for other keywords.
              </p>
              <button type="button" className="btn-wizard-next" onClick={clearAllFilters}>
                <FaRedo /> Reset All Filters
              </button>
            </div>
          ) : (
            <div className="fmp-product-grid">
              {products.map((item) => {
                const isCompared = compareList.some((c) => c.productId === item.productId);
                const popoverKey = `${item.productId}-${item.storeSlug}`;
                return (
                  <Link
                    key={item.productId}
                    to={`/store/${item.storeSlug}/product/${item.productId}`}
                    className="fmp-product-card"
                  >
                    <div className="fmp-card-image-wrapper">
                      <img
                        src={item.images?.[0] || "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"}
                        alt={item.name}
                        className="fmp-card-img"
                        loading="lazy"
                      />
                      {item.discountPercentage > 0 && (
                        <span className="fmp-card-discount-badge">{item.discountPercentage}% OFF</span>
                      )}
                      <span className="fmp-card-category-badge">{item.categoryName}</span>

                      {/* Floating Hover Action Triggers */}
                      <div className="fmp-card-hover-actions">
                        <button
                          type="button"
                          className="fmp-quickview-trigger-btn"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleOpenQuickView(item);
                          }}
                          title="Instant Preview & Quick Bag Add"
                        >
                          <FaEye size={12} /> Quick View
                        </button>
                        <button
                          type="button"
                          className={`fmp-compare-trigger-btn ${isCompared ? "active" : ""}`}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleToggleCompare(item);
                          }}
                          title={isCompared ? "Remove from comparison" : "Compare fabrics and fit"}
                        >
                          <FaBalanceScale size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Seller identification strip with Rich Hover Card */}
                    <div
                      className="fmp-card-seller-strip fmp-store-popover-trigger"
                      onMouseEnter={(e) => {
                        e.preventDefault();
                        setHoveredStoreKey(popoverKey);
                      }}
                      onMouseLeave={() => setHoveredStoreKey(null)}
                    >
                      <span className="fmp-seller-name">
                        <FaStore size={10} color="#0d9488" />
                        <span>{item.storeName}</span>
                      </span>
                      <FaCheckCircle size={10} color="#0d9488" title="Verified DukaanOnline Merchant" />

                      {hoveredStoreKey === popoverKey && (
                        <div className="fmp-store-hover-card" onClick={(e) => e.stopPropagation()}>
                          <div className="fmp-store-hover-card-header">
                            <img
                              src={item.storeSlug === "style-thread" ? "/assets/brands/stylethread/stylethread-icon.png" : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                              alt={item.storeName}
                              className="fmp-store-hover-logo"
                            />
                            <div>
                              <strong style={{ fontSize: "0.85rem", color: "#0f172a" }}>{item.storeName}</strong>
                              <div style={{ fontSize: "0.72rem", color: "#0d9488", fontWeight: 700 }}>✓ Verified Atelier</div>
                            </div>
                          </div>
                          <div className="fmp-store-hover-meta">
                            <div>★ 4.9 Rating (240+ Reviews)</div>
                            <div>⚡ Dispatches in 24 Hours via BlueDart Air</div>
                            <div>📍 Atelier in {item.storeSlug === "style-thread" ? "Bengaluru" : "Varanasi"}</div>
                          </div>
                          <div style={{ marginTop: "0.5rem" }}>
                            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#0d9488", display: "inline-flex", alignItems: "center", gap: 4 }}>
                              Visit Storefront <FaChevronRight size={10} />
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="fmp-card-body">
                      <h4 className="fmp-product-title">{item.name}</h4>

                      <div className="fmp-product-attributes">
                        {item.fabric && <span className="fmp-attr-tag">{item.fabric}</span>}
                        {item.fit && <span className="fmp-attr-tag">{item.fit}</span>}
                        {item.occasion && <span className="fmp-attr-tag">{item.occasion}</span>}
                      </div>

                      <div className="fmp-pricing-row">
                        <span className="fmp-sale-price">₹{item.salePrice.toLocaleString("en-IN")}</span>
                        {item.basePrice > item.salePrice && (
                          <span className="fmp-base-price">₹{item.basePrice.toLocaleString("en-IN")}</span>
                        )}
                        <span className="fmp-rating-pill">
                          <FaStar size={10} />
                          <span>{item.rating}</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* 7. DISCOVER FASHION BOUTIQUES & BRANDS */}
      <section className="fmp-boutiques-section" aria-label="Featured Fashion Stores">
        <div className="fmp-boutiques-header">
          <h2 className="fmp-boutiques-title">Discover Featured Fashion Boutiques</h2>
          <p className="fmp-boutiques-subtitle">
            Browse authentic independent ateliers and apparel brands onboarded on DukaanOnline.
          </p>
        </div>

        <div className="fmp-stores-grid">
          {stores.map((st) => (
            <Link key={st.tenantId} to={`/store/${st.slug}`} className="fmp-store-card">
              <div className="fmp-store-banner">
                {st.bannerImageUrl && <img src={st.bannerImageUrl} alt={st.storeName} />}
                <div className="fmp-store-avatar">
                  <img
                    src={st.logoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"}
                    alt={st.storeName}
                  />
                </div>
              </div>

              <div className="fmp-store-body">
                <h3 className="fmp-store-name">{st.storeName}</h3>
                <p className="fmp-store-sub">{st.heroSubtitle || "Curated Fashion & Apparel Atelier"}</p>

                <div className="fmp-store-categories-tags">
                  {st.sellingCategories?.map((cat) => (
                    <span key={cat} className="fmp-store-cat-badge">
                      {cat}
                    </span>
                  ))}
                </div>

                <div className="fmp-store-footer">
                  <span>⭐ {st.rating} Rating</span>
                  <span>{st.totalProducts} Styles Listed</span>
                  <span style={{ color: "#0d9488", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 3 }}>
                    Visit Store <FaChevronRight size={10} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. "SHOP THE LOOK" EDITORIAL BUNDLE SHOWCASE */}
      <section className="fmp-editorial-section" aria-label="Curated Fashion Looks">
        <div className="fmp-editorial-banner">
          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "#38bdf8" }}>
              EDITORIAL SHOWCASE
            </span>
            <h2 style={{ fontSize: "2rem", fontWeight: 900, margin: "0.5rem 0 1rem", lineHeight: 1.2 }}>
              The Modern Gentleman Edit
            </h2>
            <p style={{ fontSize: "0.95rem", color: "#94a3b8", lineHeight: 1.6, marginBottom: "1.5rem" }}>
              Curated by <strong>StyleThread</strong> Ateliers: Master-tailored European Flax Linen Shirt paired with Raw Shuttle-Loom Indigo Selvedge Jeans and handcrafted leather footwear.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Complete 3-Piece Outfit Bundle</span>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <span style={{ fontSize: "1.6rem", fontWeight: 900, color: "#ffffff" }}>₹4,999</span>
                  <span style={{ fontSize: "1rem", color: "#64748b", textDecoration: "line-through" }}>₹6,897</span>
                  <span style={{ color: "#38bdf8", fontWeight: 800, fontSize: "0.85rem" }}>27% BUNDLE SAVINGS</span>
                </div>
              </div>
              <Link
                to="/store/style-thread"
                style={{
                  background: "#38bdf8",
                  color: "#0f172a",
                  padding: "0.85rem 1.5rem",
                  borderRadius: "10px",
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  marginLeft: "auto",
                }}
              >
                Shop StyleThread Edit <FaArrowRight size={12} />
              </Link>
            </div>
          </div>

          <div className="fmp-editorial-look-items">
            <div className="fmp-editorial-item-card">
              <img src="https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=400&q=80" alt="Linen Shirt" />
              <div className="fmp-editorial-item-title">Pure Linen Mandarin Shirt</div>
              <div className="fmp-editorial-item-price">₹1,499</div>
            </div>
            <div className="fmp-editorial-item-card">
              <img src="https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80" alt="Selvedge Denim" />
              <div className="fmp-editorial-item-title">Raw Indigo Selvedge Denim</div>
              <div className="fmp-editorial-item-price">₹2,199</div>
            </div>
            <div className="fmp-editorial-item-card">
              <img src="https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=400&q=80" alt="Leather Footwear" />
              <div className="fmp-editorial-item-title">Handcrafted Leather Juttis</div>
              <div className="fmp-editorial-item-price">₹1,599</div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FLOATING MULTI-PRODUCT COMPARE TRAY */}
      {compareList.length > 0 && (
        <div className="fmp-compare-floating-tray" role="region" aria-label="Product Comparison Tray">
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: 800 }}>Compare Items ({compareList.length}/3)</span>
            <span style={{ fontSize: "0.68rem", color: "#94a3b8" }}>Side-by-side fabric &amp; fit specs</span>
          </div>

          <div className="fmp-tray-items">
            {compareList.map((item) => (
              <div key={item.productId} className="fmp-tray-item-slot">
                <img src={item.images?.[0] || ""} alt={item.name} />
                <button
                  type="button"
                  className="fmp-tray-remove-btn"
                  onClick={() => handleRemoveCompareItem(item.productId)}
                  title="Remove from comparison"
                >
                  <FaTimes size={8} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="fmp-tray-compare-btn"
            onClick={() => setCompareModalOpen(true)}
          >
            <FaBalanceScale size={13} /> Compare Now
          </button>

          <button
            type="button"
            className="fmp-tray-clear-btn"
            onClick={() => setCompareList([])}
          >
            Clear
          </button>
        </div>
      )}

      {/* 10. COMPARISON MATRIX MODAL */}
      {compareModalOpen && (
        <div className="fmp-modal-backdrop" onClick={() => setCompareModalOpen(false)}>
          <div className="fmp-compare-modal-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800 }}>
                Garment Attribute &amp; Fabric Comparison
              </h3>
              <button
                type="button"
                className="fmp-modal-close-btn"
                onClick={() => setCompareModalOpen(false)}
              >
                <FaTimes />
              </button>
            </div>

            <table className="fmp-compare-table">
              <tbody>
                <tr>
                  <th>Product</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>
                      <img
                        src={c.images?.[0] || ""}
                        alt={c.name}
                        style={{ width: 80, height: 100, objectFit: "cover", borderRadius: 8, marginBottom: 6 }}
                      />
                      <div style={{ fontWeight: 800, color: "#0f172a" }}>{c.name}</div>
                      <div style={{ fontSize: "0.75rem", color: "#0d9488", fontWeight: 700 }}>{c.storeName}</div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Price</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>
                      <span style={{ fontWeight: 900, fontSize: "1.1rem" }}>₹{c.salePrice}</span>
                      {c.basePrice > c.salePrice && (
                        <span style={{ fontSize: "0.8rem", color: "#94a3b8", textDecoration: "line-through", marginLeft: 6 }}>
                          ₹{c.basePrice}
                        </span>
                      )}
                      <span style={{ color: "#be123c", fontWeight: 700, fontSize: "0.75rem", marginLeft: 6 }}>
                        ({c.discountPercentage}% OFF)
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Fabric</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>
                      <strong>{c.fabric || "Pure Textile Blend"}</strong>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Fit Style</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>{c.fit || "Standard Tailored"}</td>
                  ))}
                </tr>
                <tr>
                  <th>Occasion</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>{c.occasion || "Versatile All-Day"}</td>
                  ))}
                </tr>
                <tr>
                  <th>Sizes</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>{c.sizes?.join(", ") || "S, M, L, XL"}</td>
                  ))}
                </tr>
                <tr>
                  <th>Customer Rating</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>
                      <span style={{ background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: 4, fontWeight: 800 }}>
                        ★ {c.rating} ({c.reviewCount} reviews)
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th>Action</th>
                  {compareList.map((c) => (
                    <td key={c.productId}>
                      <Link
                        to={`/store/${c.storeSlug}/product/${c.productId}`}
                        style={{
                          background: "#0f172a",
                          color: "#ffffff",
                          padding: "6px 14px",
                          borderRadius: 6,
                          fontSize: "0.785rem",
                          fontWeight: 700,
                          textDecoration: "none",
                          display: "inline-block",
                        }}
                      >
                        View &amp; Buy
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 11. QUICK VIEW OVERLAY MODAL */}
      {quickViewProduct && (
        <div className="fmp-modal-backdrop" onClick={() => setQuickViewProduct(null)}>
          <div className="fmp-quickview-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="fmp-modal-close-btn"
              onClick={() => setQuickViewProduct(null)}
            >
              <FaTimes />
            </button>

            <div className="fmp-quickview-left">
              <img
                src={quickViewProduct.images?.[quickViewImageIdx] || quickViewProduct.images?.[0] || ""}
                alt={quickViewProduct.name}
                className="fmp-quickview-main-img"
              />
              {quickViewProduct.images && quickViewProduct.images.length > 1 && (
                <div style={{ display: "flex", gap: 8 }}>
                  {quickViewProduct.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setQuickViewImageIdx(idx)}
                      style={{
                        width: 48,
                        height: 56,
                        border: quickViewImageIdx === idx ? "2px solid #0f172a" : "1px solid #cbd5e1",
                        borderRadius: 6,
                        overflow: "hidden",
                        padding: 0,
                        cursor: "pointer",
                      }}
                    >
                      <img src={img} alt="thumb" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="fmp-quickview-right">
              <div className="fmp-qv-store-strip">
                <FaStore />
                <span>{quickViewProduct.storeName}</span>
                <FaCheckCircle />
              </div>

              <h2 className="fmp-qv-title">{quickViewProduct.name}</h2>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ background: "#0f172a", color: "#ffffff", padding: "2px 8px", borderRadius: 4, fontSize: "0.75rem", fontWeight: 800 }}>
                  ★ {quickViewProduct.rating}
                </span>
                <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                  ({quickViewProduct.reviewCount} Verified Atelier Reviews)
                </span>
              </div>

              <div className="fmp-qv-pricing">
                <span className="fmp-qv-price">₹{quickViewProduct.salePrice.toLocaleString("en-IN")}</span>
                {quickViewProduct.basePrice > quickViewProduct.salePrice && (
                  <span className="fmp-qv-mrp">₹{quickViewProduct.basePrice.toLocaleString("en-IN")}</span>
                )}
                {quickViewProduct.discountPercentage > 0 && (
                  <span className="fmp-qv-discount">{quickViewProduct.discountPercentage}% OFF</span>
                )}
              </div>

              <p style={{ fontSize: "0.85rem", color: "#475569", lineHeight: 1.6, margin: 0 }}>
                {quickViewProduct.description}
              </p>

              <div>
                <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
                  SELECT SIZE:
                </span>
                <div className="fmp-qv-sizes-row">
                  {(quickViewProduct.sizes || ["S", "M", "L", "XL"]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`fmp-qv-size-chip ${quickViewSelectedSize === sz ? "selected" : ""}`}
                      onClick={() => setQuickViewSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="fmp-qv-actions">
                <button
                  type="button"
                  className="fmp-qv-add-btn"
                  onClick={handleQuickViewAddToBag}
                >
                  <FaShoppingBag /> Add Size {quickViewSelectedSize} to Bag
                </button>
                <Link
                  to={`/store/${quickViewProduct.storeSlug}/product/${quickViewProduct.productId}`}
                  className="fmp-qv-details-btn"
                >
                  Full Details <FaChevronRight size={10} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FashionMarketplacePage;
