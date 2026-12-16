import React, { useState, useMemo } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import "./Fashor.css";
import { StorefrontEngineProps } from "../shared/types";
import FashorProductCard from "./FashorProductCard";
import { Product } from "../../../Types/Interface/IProduct";
import { useTenant } from "../../../Context/TenantContext";
import {
  FaFilter,
  FaChevronDown,
  FaChevronUp,
  FaTh,
  FaGem,
} from "react-icons/fa";

export interface FashorItem extends Product {
  categorySlug?: string;
  tags?: string[];
}

// Comprehensive luxury catalog matching all Fashor navigation categories
const CURATED_FASHOR_CATALOG: FashorItem[] = [
  // 1. Kurti Sets
  {
    productId: 501,
    name: "Handcrafted Zardozi Banarasi Anarkali Set",
    description: "Pure Chanderi silk kurti set with intricate antique gold zari needlework, organza dupatta, and churidar pants.",
    basePrice: 2499,
    categoryId: 1,
    categorySlug: "kurti-sets",
    tags: ["kurti-sets", "bestsellers", "occasion", "weddings"],
    productVariants: [
      {
        productVariantId: 1001,
        productId: 501,
        price: 3499,
        salePrice: 2499,
        image: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 502,
    name: "Hand-Embroidered Chanderi Kurti & Palazzo Set",
    description: "Pure Chanderi silk kurti with delicate resham threadwork, scalloped organza borders, and silk palazzo.",
    basePrice: 1899,
    categoryId: 1,
    categorySlug: "kurti-sets",
    tags: ["kurti-sets", "new-arrivals", "occasion"],
    productVariants: [
      {
        productVariantId: 1002,
        productId: 502,
        price: 2699,
        salePrice: 1899,
        image: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 503,
    name: "Bandhani Silk Festive Straight Kurti Set",
    description: "Traditional Rajasthani Bandhani print on raw silk with sweetheart neckline and zari woven palazzo.",
    basePrice: 1650,
    categoryId: 1,
    categorySlug: "kurti-sets",
    tags: ["kurti-sets", "occasion", "offer-zone"],
    productVariants: [
      {
        productVariantId: 1003,
        productId: 503,
        price: 2499,
        salePrice: 1650,
        image: ["https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 504,
    name: "Royal Blue Zardozi Anarkali Suit with Dupatta",
    description: "Flared royal blue anarkali adorned with traditional zardozi and gota patti border embroidery.",
    basePrice: 2899,
    categoryId: 1,
    categorySlug: "kurti-sets",
    tags: ["kurti-sets", "weddings", "bestsellers"],
    productVariants: [
      {
        productVariantId: 1004,
        productId: 504,
        price: 3999,
        salePrice: 2899,
        image: ["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },

  // 2. Kurtas & Tunics
  {
    productId: 511,
    name: "Lucknowi Chikankari Modal Silk Kurta",
    description: "Finely hand-embroidered Lucknowi chikankari straight tunic on soft modal silk with pearl button placket.",
    basePrice: 1299,
    categoryId: 2,
    categorySlug: "kurtas",
    tags: ["kurtas", "new-arrivals", "plus-size"],
    productVariants: [
      {
        productVariantId: 1011,
        productId: 511,
        price: 1999,
        salePrice: 1299,
        image: ["https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 512,
    name: "Gold Foil Zari Handloom Silk Tunic",
    description: "Artisanal handloom silk tunic with intricate geometric gold foil motifs and mandarin collar.",
    basePrice: 1450,
    categoryId: 2,
    categorySlug: "kurtas",
    tags: ["kurtas", "bestsellers", "occasion"],
    productVariants: [
      {
        productVariantId: 1012,
        productId: 512,
        price: 2199,
        salePrice: 1450,
        image: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 513,
    name: "Asymmetric Angrakha Hand-Block Printed Kurta",
    description: "Flared angrakha silhouette in pure Chanderi with side tie-up tassels and contrasting piping.",
    basePrice: 1199,
    categoryId: 2,
    categorySlug: "kurtas",
    tags: ["kurtas", "offer-zone"],
    productVariants: [
      {
        productVariantId: 1013,
        productId: 513,
        price: 1899,
        salePrice: 1199,
        image: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },

  // 3. Sarees & Drapes
  {
    productId: 521,
    name: "Katan Banarasi Pure Silk Saree with Antique Zari",
    description: "Handcrafted Katan Banarasi saree woven with opulent gold and silver zari floral jaal across rich crimson silk.",
    basePrice: 3899,
    categoryId: 3,
    categorySlug: "sarees",
    tags: ["sarees", "weddings", "bestsellers"],
    productVariants: [
      {
        productVariantId: 1021,
        productId: 521,
        price: 5499,
        salePrice: 3899,
        image: ["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 522,
    name: "Handwoven Chanderi Organza Tissue Saree",
    description: "Translucent Chanderi tissue silk with metallic border accents and lightweight hand-painted pallu.",
    basePrice: 2850,
    categoryId: 3,
    categorySlug: "sarees",
    tags: ["sarees", "new-arrivals", "occasion"],
    productVariants: [
      {
        productVariantId: 1022,
        productId: 522,
        price: 3999,
        salePrice: 2850,
        image: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 523,
    name: "Heritage Royal Purple Zari Woven Saree",
    description: "Exquisite heritage weave with antique temple borders, contrast brocade blouse piece, and rich zari pallu.",
    basePrice: 3200,
    categoryId: 3,
    categorySlug: "sarees",
    tags: ["sarees", "weddings", "offer-zone"],
    productVariants: [
      {
        productVariantId: 1023,
        productId: 523,
        price: 4500,
        salePrice: 3200,
        image: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },

  // 4. Maxi Dresses & Gowns
  {
    productId: 531,
    name: "Floral Print Mulberry Silk Tiered Maxi Dress",
    description: "Vibrant floral motif maxi dress crafted from breathable mulberry silk blend with tailored pleats.",
    basePrice: 1799,
    categoryId: 4,
    categorySlug: "dresses",
    tags: ["dresses", "bestsellers", "new-arrivals"],
    productVariants: [
      {
        productVariantId: 1031,
        productId: 531,
        price: 2599,
        salePrice: 1799,
        image: ["https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 532,
    name: "Mustard Georgette Kaftan Dress with Mirror Accents",
    description: "Flowing georgette kaftan embellished with mirror work accents and tasseled waist drawstring.",
    basePrice: 1499,
    categoryId: 4,
    categorySlug: "dresses",
    tags: ["dresses", "occasion", "plus-size"],
    productVariants: [
      {
        productVariantId: 1032,
        productId: 532,
        price: 2199,
        salePrice: 1499,
        image: ["https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 533,
    name: "Contemporary Pleated Mulberry Silk Evening Gown",
    description: "Floor-length draped evening gown featuring contemporary asymmetrical shoulder cape and fine gathers.",
    basePrice: 2299,
    categoryId: 4,
    categorySlug: "dresses",
    tags: ["dresses", "weddings", "offer-zone"],
    productVariants: [
      {
        productVariantId: 1033,
        productId: 533,
        price: 3299,
        salePrice: 2299,
        image: ["https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },

  // 5. Co-ord Sets
  {
    productId: 541,
    name: "Artisanal Raw Silk Blazer & Trouser Co-ord Set",
    description: "Tailored modern raw silk two-piece blazer with notched lapels and matching straight-leg trousers.",
    basePrice: 2150,
    categoryId: 5,
    categorySlug: "co-ords",
    tags: ["co-ords", "new-arrivals", "bestsellers"],
    productVariants: [
      {
        productVariantId: 1041,
        productId: 541,
        price: 2999,
        salePrice: 2150,
        image: ["https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 542,
    name: "Handloom Resham Embroidered Two-Piece Silk Set",
    description: "Chic contemporary top and flared palazzo set tailored in natural silk with subtle threadwork.",
    basePrice: 1850,
    categoryId: 5,
    categorySlug: "co-ords",
    tags: ["co-ords", "occasion"],
    productVariants: [
      {
        productVariantId: 1042,
        productId: 542,
        price: 2699,
        salePrice: 1850,
        image: ["https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 543,
    name: "Bandhani Print Festive Crop Top & Skirt Co-ord",
    description: "Festive skirt and crop jacket co-ord handcrafted in hand-block dyed silk with organza dupatta.",
    basePrice: 1999,
    categoryId: 5,
    categorySlug: "co-ords",
    tags: ["co-ords", "offer-zone"],
    productVariants: [
      {
        productVariantId: 1043,
        productId: 543,
        price: 2899,
        salePrice: 1999,
        image: ["https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },

  // 6. Festive Lehengas
  {
    productId: 551,
    name: "Royal Heritage Crimson Zardozi Bridal Lehenga",
    description: "Bridal masterpiece featuring heirloom heavy zardozi embroidery on raw silk with double net dupatta.",
    basePrice: 5999,
    categoryId: 6,
    categorySlug: "lehengas",
    tags: ["lehengas", "weddings", "bestsellers"],
    productVariants: [
      {
        productVariantId: 1051,
        productId: 551,
        price: 8499,
        salePrice: 5999,
        image: ["https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 552,
    name: "Gota Patti Embellished Raw Silk Lehenga Choli",
    description: "Festive flared lehenga with intricate golden gota patti motifs and velvet unstitched blouse.",
    basePrice: 4200,
    categoryId: 6,
    categorySlug: "lehengas",
    tags: ["lehengas", "occasion", "new-arrivals"],
    productVariants: [
      {
        productVariantId: 1052,
        productId: 552,
        price: 5999,
        salePrice: 4200,
        image: ["https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 553,
    name: "Pastel Mint Banarasi Brocade Festive Lehenga",
    description: "Contemporary pastel lehenga skirt crafted in authentic Banarasi zari brocade with sheer veil.",
    basePrice: 3899,
    categoryId: 6,
    categorySlug: "lehengas",
    tags: ["lehengas", "weddings", "offer-zone"],
    productVariants: [
      {
        productVariantId: 1053,
        productId: 553,
        price: 5299,
        salePrice: 3899,
        image: ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
] as unknown as FashorItem[];

const STYLES_LIST = ["Straight", "A-line", "Anarkali", "Kaftan", "Asymmetric"];
const PRINTS_LIST = ["Floral", "Bandhani", "Geometric", "Solid", "Block Print"];
const HANDICRAFTS_LIST = ["Zardozi", "Gota Patti", "Chikankari", "Mirror Work"];
const MATERIALS_LIST = ["Chanderi Silk", "Mulberry Silk", "Georgette", "Cotton", "Velvet"];
const COLORS_LIST = [
  { name: "Crimson", hex: "#be123c" },
  { name: "Emerald", hex: "#047857" },
  { name: "Royal Blue", hex: "#1d4ed8" },
  { name: "Mustard", hex: "#d97706" },
  { name: "Dusty Pink", hex: "#f472b6" },
  { name: "Jet Black", hex: "#0f172a" },
  { name: "Ivory", hex: "#f8fafc" },
  { name: "Teal", hex: "#0f766e" },
];
const SIZES_LIST = ["S", "M", "XL", "2XL", "3XL", "4XL", "5XL"];

// Curated StyleThread luxury menswear and urban essentials catalog
const CURATED_STYLETHREAD_CATALOG: FashorItem[] = [
  {
    productId: 901,
    name: "Pure French Linen Mandarin Collar Shirt",
    description: "Handcrafted from 100% Normandy flax. Breathable airy drape, tailored mandarin band collar, and mother-of-pearl buttons.",
    basePrice: 1499,
    categoryId: 1,
    categorySlug: "linen-shirts",
    tags: ["linen-shirts", "bestsellers", "new-arrivals", "occasion"],
    productVariants: [
      {
        productVariantId: 2001,
        productId: 901,
        price: 1899,
        salePrice: 1499,
        image: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 902,
    name: "Japanese Selvedge Raw Indigo Denim Jeans",
    description: "Milled on vintage shuttle looms in Kojima, Japan. 14.5 oz red-line selvedge denim that shapes uniquely to your body with wear.",
    basePrice: 2199,
    categoryId: 2,
    categorySlug: "selvedge-denim",
    tags: ["selvedge-denim", "bestsellers", "occasion"],
    productVariants: [
      {
        productVariantId: 2002,
        productId: 902,
        price: 2999,
        salePrice: 2199,
        image: ["https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 903,
    name: "Minimalist Heavyweight Crewneck T-Shirt",
    description: "Constructed with 280 GSM premium combed cotton. Drop-shoulder relaxed boxy fit with thick double-stitched collar that never sags.",
    basePrice: 899,
    categoryId: 1,
    categorySlug: "luxury-tees",
    tags: ["luxury-tees", "bestsellers", "new-arrivals"],
    productVariants: [
      {
        productVariantId: 2003,
        productId: 903,
        price: 1299,
        salePrice: 899,
        image: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 904,
    name: "AeroTech Dry-Fit Performance Athletic Tee",
    description: "Ultralight 4-way stretch fabric engineered for intense training. Rapid moisture evaporation with anti-microbial silver ion tech.",
    basePrice: 999,
    categoryId: 3,
    categorySlug: "athletic-wear",
    tags: ["athletic-wear", "new-arrivals"],
    productVariants: [
      {
        productVariantId: 2004,
        productId: 904,
        price: 1499,
        salePrice: 999,
        image: ["https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 905,
    name: "Tailored Italian Wool Blend Blazer",
    description: "Half-canvassed construction crafted with Italian wool blend. Modern notched lapels, horn buttons, and breathable cupro lining.",
    basePrice: 4499,
    categoryId: 4,
    categorySlug: "blazers",
    tags: ["blazers", "bestsellers", "occasion"],
    productVariants: [
      {
        productVariantId: 2005,
        productId: 905,
        price: 5999,
        salePrice: 4499,
        image: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 906,
    name: "Urban Minimalist Nappa Leather Sneakers",
    description: "Hand-stitched full-grain Italian Nappa leather sneaker with Italian Margom rubber sole and memory foam cushioned footbed.",
    basePrice: 2599,
    categoryId: 5,
    categorySlug: "footwear-leather",
    tags: ["footwear-leather", "bestsellers", "new-arrivals"],
    productVariants: [
      {
        productVariantId: 2006,
        productId: 906,
        price: 3499,
        salePrice: 2599,
        image: ["https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 907,
    name: "Full-Grain Leather Everyday Weekender Duffle",
    description: "Handcrafted 45L travel duffle made from oiled full-grain buffalo leather. Solid brass hardware and reinforced YKK zippers.",
    basePrice: 3199,
    categoryId: 5,
    categorySlug: "footwear-leather",
    tags: ["footwear-leather", "occasion"],
    productVariants: [
      {
        productVariantId: 2007,
        productId: 907,
        price: 4299,
        salePrice: 3199,
        image: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
  {
    productId: 908,
    name: "Contemporary Ribbed Knit Merino Cardigan",
    description: "Knit from 100% fine Australian merino wool. Ribbed shawl collar, real horn buttons, and relaxed drape for effortless layering.",
    basePrice: 1999,
    categoryId: 1,
    categorySlug: "blazers",
    tags: ["blazers", "new-arrivals", "occasion"],
    productVariants: [
      {
        productVariantId: 2008,
        productId: 908,
        price: 2799,
        salePrice: 1999,
        image: ["https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80"],
      },
    ],
  },
] as unknown as FashorItem[];

export const FashorHome: React.FC<StorefrontEngineProps> = ({
  products,
  loading,
  searchTerm,
  onCardClick,
  onRequireLogin,
}) => {
  const location = useLocation();
  const { storeSlug } = useParams<{ storeSlug?: string }>();
  const { tenant, activeSlug } = useTenant();
  const urlSlug = typeof window !== "undefined" ? window.location.pathname.match(/\/store\/([^/?#]+)/i)?.[1] : null;
  const currentSlug = storeSlug || urlSlug || activeSlug || tenant?.slug || "fashor-boutique";
  const isStyleThread =
    currentSlug === "style-thread" ||
    tenant?.slug === "style-thread" ||
    tenant?.storeName?.toLowerCase().includes("stylethread");

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const urlCategory = searchParams.get("category")?.toLowerCase() || "";
  const urlCollection = searchParams.get("collection")?.toLowerCase() || "";
  const urlFilter = searchParams.get("filter")?.toLowerCase() || "";
  const urlSearch = searchParams.get("search") || searchTerm || "";

  const [selectedStyle, setSelectedStyle] = useState<string>("");
  const [selectedPrint, setSelectedPrint] = useState<string>("");
  const [selectedMaterial, setSelectedMaterial] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>("bestselling");
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Accordion toggle states
  const [styleOpen, setStyleOpen] = useState<boolean>(true);
  const [printOpen, setPrintOpen] = useState<boolean>(true);
  const [craftOpen, setCraftOpen] = useState<boolean>(false);
  const [materialOpen, setMaterialOpen] = useState<boolean>(true);
  const [colorOpen, setColorOpen] = useState<boolean>(true);
  const [sizeOpen, setSizeOpen] = useState<boolean>(true);

  // Dynamic Category Banner & Title Resolution with High-Fashion Editorial Imagery
  const { categoryTitle, bannerHeadline, bannerSubtext, bannerImgUrl } = useMemo(() => {
    if (isStyleThread) {
      if (urlCategory === "linen-shirts" || urlCategory === "shirts") {
        return {
          categoryTitle: "Pure Linen Shirts",
          bannerHeadline: "Pure French Linen Shirts",
          bannerSubtext: "Handcrafted from 100% Normandy flax. Breathable drape & relaxed silhouettes.",
          bannerImgUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlCategory === "selvedge-denim" || urlCategory === "denim") {
        return {
          categoryTitle: "Japanese Selvedge Denim",
          bannerHeadline: "Vintage Shuttle-Loom Denim",
          bannerSubtext: "14.5 oz Kojima raw selvedge denim tailored with red-line edge.",
          bannerImgUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlCategory === "luxury-tees" || urlCategory === "t-shirts") {
        return {
          categoryTitle: "Minimalist Heavyweight Tees",
          bannerHeadline: "280 GSM Heavyweight Tees",
          bannerSubtext: "Drop-shoulder relaxed boxy fit with premium combed cotton.",
          bannerImgUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlCategory === "blazers" || urlCategory === "jackets") {
        return {
          categoryTitle: "Tailored Outerwear & Blazers",
          bannerHeadline: "Italian Wool Blend Blazers",
          bannerSubtext: "Half-canvassed construction with horn buttons and notched lapels.",
          bannerImgUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlCategory === "athletic-wear" || urlCategory === "sportswear") {
        return {
          categoryTitle: "AeroTech Athletic & Sportswear",
          bannerHeadline: "AeroTech Performance Wear",
          bannerSubtext: "Engineered 4-way stretch micro-poly with moisture evaporation tech.",
          bannerImgUrl: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlCategory === "footwear-leather" || urlCategory === "footwear" || urlCategory === "accessories") {
        return {
          categoryTitle: "Footwear & Leather Goods",
          bannerHeadline: "Nappa Leather Sneakers & Duffles",
          bannerSubtext: "Italian Nappa leather sneakers & 45L full-grain travel duffles.",
          bannerImgUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlCollection === "bestsellers") {
        return {
          categoryTitle: "Bestsellers",
          bannerHeadline: "StyleThread Signature Bestsellers",
          bannerSubtext: "The most coveted linen, selvedge denim, and minimal tailored essentials",
          bannerImgUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlCollection === "new-arrivals") {
        return {
          categoryTitle: "New Arrivals",
          bannerHeadline: "New Arrivals • Urban Minimalist Edit",
          bannerSubtext: "Freshly dropped raw denim, linen shirts, and contemporary layers",
          bannerImgUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1920&q=85",
        };
      }
      if (urlFilter === "offer-zone") {
        return {
          categoryTitle: "Offer Zone",
          bannerHeadline: "Private Sale • StyleThread Vault",
          bannerSubtext: "Limited editions and archive pieces with exclusive member pricing",
          bannerImgUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1920&q=85",
        };
      }

      return {
        categoryTitle: "All Collections",
        bannerHeadline: tenant?.settings?.heroTitle || "Threads That Define Your Style",
        bannerSubtext: tenant?.settings?.heroSubtitle || "Contemporary luxury menswear, tailored silhouettes, pure linens, selvedge denim & urban essentials",
        bannerImgUrl: tenant?.settings?.bannerImageUrl || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=85",
      };
    }

    if (urlCategory === "kurti-sets") {
      return {
        categoryTitle: "Kurti Sets & Palazzos",
        bannerHeadline: "Kurti Sets & Palazzos",
        bannerSubtext: "Explore our latest collection of handcrafted pure silk and Chanderi ensembles",
        bannerImgUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlCategory === "kurtas") {
      return {
        categoryTitle: "Kurtas & Tunics",
        bannerHeadline: "Kurtas & Tunics",
        bannerSubtext: "Artisanal Lucknowi Chikankari & Zardozi needlework luxury tunics",
        bannerImgUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlCategory === "sarees") {
      return {
        categoryTitle: "Sarees & Drapes",
        bannerHeadline: "Sarees & Handloom Drapes",
        bannerSubtext: "Heirloom Banarasi, Katan Silk & Chanderi bridal weaves",
        bannerImgUrl: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlCategory === "dresses") {
      return {
        categoryTitle: "Maxi Dresses",
        bannerHeadline: "Contemporary Gowns & Maxi Dresses",
        bannerSubtext: "Fluid silhouettes, tiered mulberry silk & modern Indo-western evening cuts",
        bannerImgUrl: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlCategory === "co-ords") {
      return {
        categoryTitle: "Co-ord Sets",
        bannerHeadline: "Luxury Silk Co-ord Sets",
        bannerSubtext: "Tailored two-piece ensembles with artisanal Resham threadwork",
        bannerImgUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlCategory === "lehengas") {
      return {
        categoryTitle: "Festive Lehengas",
        bannerHeadline: "Festive & Bridal Lehengas",
        bannerSubtext: "Royal zardozi embroidery and antique gota patti craftsmanship",
        bannerImgUrl: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlCollection === "bestsellers") {
      return {
        categoryTitle: "Bestsellers",
        bannerHeadline: "Most Loved Haute Couture",
        bannerSubtext: "The most coveted ethnic and contemporary silhouettes of the season",
        bannerImgUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlCollection === "new-arrivals") {
      return {
        categoryTitle: "New Arrivals",
        bannerHeadline: "New Arrivals • Festive Runway Edit",
        bannerSubtext: "Freshly unveiled atelier creations and signature silhouettes",
        bannerImgUrl: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlFilter === "occasion") {
      return {
        categoryTitle: "Occasion Wear",
        bannerHeadline: "Occasion & Celebration Ensembles",
        bannerSubtext: "Glamorous silhouettes for sangeet, mehendi, and celebratory galas",
        bannerImgUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlFilter === "weddings") {
      return {
        categoryTitle: "Weddings",
        bannerHeadline: "The Bridal & Wedding Trousseau",
        bannerSubtext: "Handcrafted heritage silks designed for timeless wedding celebrations",
        bannerImgUrl: "https://images.unsplash.com/photo-1596783074918-c84cb06531ca?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlFilter === "plus-size") {
      return {
        categoryTitle: "Plus Size",
        bannerHeadline: "Curve & Plus Size Couture",
        bannerSubtext: "Impeccably tailored luxury silhouettes from size 2XL to 5XL",
        bannerImgUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlFilter === "offer-zone") {
      return {
        categoryTitle: "Offer Zone",
        bannerHeadline: "Private Sale • Offer Zone",
        bannerSubtext: "Exclusive celebratory pricing on limited atelier editions",
        bannerImgUrl: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlFilter === "gift-cards") {
      return {
        categoryTitle: "Gift Cards",
        bannerHeadline: "FASHOR Luxe Gift Cards",
        bannerSubtext: "An invitation to bespoke luxury tailored for someone special",
        bannerImgUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=85",
      };
    }
    if (urlFilter === "style-blogs") {
      return {
        categoryTitle: "Style Blogs",
        bannerHeadline: "The Haute Couture Atelier Journal",
        bannerSubtext: "Seasonal styling notes, textile heritage, and trend forecasts",
        bannerImgUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1920&q=85",
      };
    }

    const brandName = tenant?.storeName || (isStyleThread ? "StyleThread" : "FASHOR");
    // Default: Flagship Haute Couture Runway (Home)
    return {
      categoryTitle: "All Collections",
      bannerHeadline: tenant?.settings?.heroTitle || (isStyleThread ? "Threads That Define Your Style" : `${brandName} Atelier Collection`),
      bannerSubtext: tenant?.settings?.heroSubtitle || (isStyleThread ? "Contemporary luxury menswear, tailored silhouettes, pure linens, selvedge denim & urban essentials." : "Handcrafted Silks, Artisanal Embroidery, and Contemporary Luxury Silhouettes"),
      bannerImgUrl: tenant?.settings?.bannerImageUrl || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=85",
    };
  }, [urlCategory, urlCollection, urlFilter, isStyleThread, tenant]);

  // Master product list combining backend items and category-curated catalog
  const masterCatalog = useMemo(() => {
    if (isStyleThread) {
      if (products && products.length > 0) {
        return products.map((p) => {
          const text = (p.name + " " + (p.description || "")).toLowerCase();
          let catSlug = "linen-shirts";
          if (text.includes("denim") || text.includes("jeans")) catSlug = "selvedge-denim";
          else if (text.includes("blazer") || text.includes("jacket") || text.includes("cardigan")) catSlug = "blazers";
          else if (text.includes("athletic") || text.includes("dry-fit") || text.includes("sport")) catSlug = "athletic-wear";
          else if (text.includes("sneaker") || text.includes("shoe") || text.includes("footwear") || text.includes("duffle") || text.includes("bag")) catSlug = "footwear-leather";
          else if (text.includes("tee") || text.includes("t-shirt") || text.includes("crewneck")) catSlug = "luxury-tees";

          return {
            ...p,
            categorySlug: catSlug,
            tags: [catSlug, "bestsellers", "new-arrivals", "occasion"],
          } as FashorItem;
        });
      }
      return CURATED_STYLETHREAD_CATALOG;
    }

    // Only include backend products that are authentic ethnic couture items (filter out plain t-shirts/jeans/polos/jackets)
    const validBackendEthnic = (products || [])
      .filter((p) => {
        const text = (p.name + " " + (p.description || "")).toLowerCase();
        const isWesternOrCasual =
          text.includes("t-shirt") ||
          text.includes("tshirt") ||
          text.includes("jeans") ||
          text.includes("crewneck") ||
          text.includes("denim") ||
          text.includes("polo") ||
          text.includes("casual shirt") ||
          text.includes("linen casual") ||
          text.includes("trucker") ||
          text.includes("jacket") ||
          text.includes("hoodie");
        if (isWesternOrCasual) return false;

        const isEthnic =
          text.includes("kurta") ||
          text.includes("kurti") ||
          text.includes("saree") ||
          text.includes("lehenga") ||
          text.includes("anarkali") ||
          text.includes("silk") ||
          text.includes("chanderi") ||
          text.includes("dress") ||
          text.includes("co-ord") ||
          text.includes("couture") ||
          text.includes("ethnic") ||
          text.includes("tunic");
        return isEthnic;
      })
      .map((p) => {
        const text = (p.name + " " + (p.description || "")).toLowerCase();
        let catSlug = "kurti-sets";
        if (text.includes("saree") || text.includes("banarasi")) catSlug = "sarees";
        else if (text.includes("lehenga")) catSlug = "lehengas";
        else if (text.includes("dress") || text.includes("gown")) catSlug = "dresses";
        else if (text.includes("co-ord") || text.includes("coord")) catSlug = "co-ords";
        else if (text.includes("tunic") || (text.includes("kurta") && !text.includes("set"))) catSlug = "kurtas";

        return {
          ...p,
          categorySlug: catSlug,
          tags: [catSlug, "bestsellers", "new-arrivals", "occasion"],
        } as FashorItem;
      });

    if (validBackendEthnic.length > 0) {
      const existingIds = new Set(validBackendEthnic.map((p) => p.productId));
      const remainingCurated = CURATED_FASHOR_CATALOG.filter((c) => !existingIds.has(c.productId));
      return [...validBackendEthnic, ...remainingCurated];
    }
    return CURATED_FASHOR_CATALOG;
  }, [products, isStyleThread]);

  // Filter products by URL categories, collections, search queries, and sidebar filters
  const filteredProducts = useMemo(() => {
    let list = [...masterCatalog];

    // 1. Filter by Navbar Category (e.g. kurti-sets, kurtas, sarees, dresses, co-ords, lehengas)
    if (urlCategory) {
      list = list.filter((p) => {
        const cat = p.categorySlug?.toLowerCase() || "";
        const tags = p.tags || [];
        const text = (p.name + " " + p.description).toLowerCase();
        return (
          cat === urlCategory ||
          tags.includes(urlCategory) ||
          text.includes(urlCategory.replace(/-/g, " "))
        );
      });
    }

    // 2. Filter by Navbar Collection (e.g. bestsellers, new-arrivals)
    if (urlCollection) {
      list = list.filter((p) => {
        const tags = p.tags || [];
        const text = (p.name + " " + p.description).toLowerCase();
        return (
          tags.includes(urlCollection) ||
          text.includes(urlCollection.replace(/-/g, " "))
        );
      });
    }

    // 3. Filter by Navbar Special Filter (e.g. occasion, weddings, plus-size, offer-zone)
    if (urlFilter) {
      list = list.filter((p) => {
        const tags = p.tags || [];
        const text = (p.name + " " + p.description).toLowerCase();
        const matchesTag = tags.includes(urlFilter) || text.includes(urlFilter.replace(/-/g, " "));
        const isOffer =
          urlFilter === "offer-zone" &&
          (p.productVariants?.[0]?.price ?? 0) > (p.productVariants?.[0]?.salePrice ?? 0);
        return matchesTag || isOffer;
      });
    }

    // 4. Search query
    if (urlSearch) {
      const q = urlSearch.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    // 5. Sidebar Style filter
    if (selectedStyle) {
      list = list.filter((p) =>
        (p.name + " " + p.description).toLowerCase().includes(selectedStyle.toLowerCase())
      );
    }

    // 6. Sidebar Print filter
    if (selectedPrint) {
      list = list.filter((p) =>
        (p.name + " " + p.description).toLowerCase().includes(selectedPrint.toLowerCase())
      );
    }

    // 7. Sidebar Material filter
    if (selectedMaterial) {
      list = list.filter((p) =>
        (p.name + " " + p.description).toLowerCase().includes(selectedMaterial.toLowerCase())
      );
    }

    // 8. Sidebar Color filter
    if (selectedColor) {
      list = list.filter((p) =>
        (p.name + " " + p.description).toLowerCase().includes(selectedColor.toLowerCase())
      );
    }

    // 9. Minimum Discount filter
    if (minDiscount > 0) {
      list = list.filter((p) => {
        const base = Number(p.productVariants?.[0]?.salePrice || p.basePrice || 1500);
        const mrp = Number(p.productVariants?.[0]?.price || 2000);
        const disc = mrp > base ? Math.round(((mrp - base) / mrp) * 100) : 0;
        return disc >= minDiscount;
      });
    }

    // 10. Sort Order
    if (sortBy === "price-low") {
      list.sort((a, b) => Number(a.basePrice || 0) - Number(b.basePrice || 0));
    } else if (sortBy === "price-high") {
      list.sort((a, b) => Number(b.basePrice || 0) - Number(a.basePrice || 0));
    }

    return list;
  }, [
    masterCatalog,
    urlCategory,
    urlCollection,
    urlFilter,
    urlSearch,
    selectedStyle,
    selectedPrint,
    selectedMaterial,
    selectedColor,
    minDiscount,
    sortBy,
  ]);

  const handleClearAllFilters = () => {
    setSelectedStyle("");
    setSelectedPrint("");
    setSelectedMaterial("");
    setSelectedColor("");
    setSelectedSize("");
    setMinDiscount(0);
  };

  const activeFiltersCount = [
    selectedStyle,
    selectedPrint,
    selectedMaterial,
    selectedColor,
    selectedSize,
    minDiscount > 0 ? "discount" : null,
  ].filter(Boolean).length;

  return (
    <div className="fashor-wrapper">
      {/* 1. Professional Editorial Hero Banner with High-End Vignette */}
      <section className="fsh-hero-editorial" aria-label="Festive Haute Couture Collection">
        <img
          src={bannerImgUrl}
          alt={bannerHeadline}
          className="fsh-hero-bg-img"
        />
        <div className="fsh-hero-vignette" />
        <div className="fsh-hero-overlay-card">
          <div className="fsh-hero-badge">
            <FaGem size={10} />
            <span>{`${tenant?.storeName || (isStyleThread ? "StyleThread" : "Atelier")} Luxury Editorial`}</span>
          </div>
          <h1 className="fsh-hero-headline">{bannerHeadline}</h1>
          <p className="fsh-hero-subtext">
            {bannerSubtext} • Showing {filteredProducts.length} handcrafted styles
          </p>
        </div>
      </section>

      {/* 2. Interactive Category Navigation Pills Bar */}
      <div className="fsh-category-pills-bar">
        <Link
          to={`/store/${currentSlug}`}
          className={`fsh-category-pill ${!urlCategory && !urlCollection && !urlFilter ? "active" : ""}`}
        >
          ✨ All Collections
        </Link>
        {isStyleThread ? (
          <>
            <Link
              to={`/store/${currentSlug}?category=linen-shirts`}
              className={`fsh-category-pill ${urlCategory === "linen-shirts" ? "active" : ""}`}
            >
              👔 Linen Shirts
            </Link>
            <Link
              to={`/store/${currentSlug}?category=selvedge-denim`}
              className={`fsh-category-pill ${urlCategory === "selvedge-denim" ? "active" : ""}`}
            >
              👖 Selvedge Denim
            </Link>
            <Link
              to={`/store/${currentSlug}?category=luxury-tees`}
              className={`fsh-category-pill ${urlCategory === "luxury-tees" ? "active" : ""}`}
            >
              👕 Luxury Tees
            </Link>
            <Link
              to={`/store/${currentSlug}?category=blazers`}
              className={`fsh-category-pill ${urlCategory === "blazers" ? "active" : ""}`}
            >
              🧥 Tailored Blazers
            </Link>
            <Link
              to={`/store/${currentSlug}?category=athletic-wear`}
              className={`fsh-category-pill ${urlCategory === "athletic-wear" ? "active" : ""}`}
            >
              🏃 Performance Wear
            </Link>
            <Link
              to={`/store/${currentSlug}?category=footwear-leather`}
              className={`fsh-category-pill ${urlCategory === "footwear-leather" ? "active" : ""}`}
            >
              👟 Footwear &amp; Leather
            </Link>
          </>
        ) : (
          <>
            <Link
              to={`/store/${currentSlug}?category=kurti-sets`}
              className={`fsh-category-pill ${urlCategory === "kurti-sets" ? "active" : ""}`}
            >
              👗 Kurti Sets
            </Link>
            <Link
              to={`/store/${currentSlug}?category=kurtas`}
              className={`fsh-category-pill ${urlCategory === "kurtas" ? "active" : ""}`}
            >
              🥻 Kurtas &amp; Tunics
            </Link>
            <Link
              to={`/store/${currentSlug}?category=sarees`}
              className={`fsh-category-pill ${urlCategory === "sarees" ? "active" : ""}`}
            >
              ✨ Sarees &amp; Drapes
            </Link>
            <Link
              to={`/store/${currentSlug}?category=dresses`}
              className={`fsh-category-pill ${urlCategory === "dresses" ? "active" : ""}`}
            >
              💃 Maxi Dresses
            </Link>
            <Link
              to={`/store/${currentSlug}?category=co-ords`}
              className={`fsh-category-pill ${urlCategory === "co-ords" ? "active" : ""}`}
            >
              🎀 Co-ord Sets
            </Link>
            <Link
              to={`/store/${currentSlug}?category=lehengas`}
              className={`fsh-category-pill ${urlCategory === "lehengas" ? "active" : ""}`}
            >
              👑 Festive Lehengas
            </Link>
          </>
        )}
        <Link
          to={`/store/${currentSlug}?collection=bestsellers`}
          className={`fsh-category-pill ${urlCollection === "bestsellers" ? "active" : ""}`}
        >
          ⭐ Bestsellers
        </Link>
        <Link
          to={`/store/${currentSlug}?collection=new-arrivals`}
          className={`fsh-category-pill ${urlCollection === "new-arrivals" ? "active" : ""}`}
        >
          🔥 New Arrivals
        </Link>
      </div>

      {/* 3. Top Sub-Bar: Breadcrumbs & Controls */}
      <div className="fsh-subbar-container">
        <nav className="fsh-breadcrumbs" aria-label="Breadcrumb">
          <Link to={`/store/${currentSlug}`}>Home</Link>
          <span>|</span>
          <span style={{ color: "#0f172a", fontWeight: 700 }}>{categoryTitle}</span>
        </nav>

        <div className="fsh-subbar-controls">
          <button
            type="button"
            className="fsh-mobile-filter-trigger"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          >
            <FaFilter /> Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </button>

          <button
            type="button"
            className="fsh-grid-toggle-btn"
            title="3-Column View"
          >
            <FaTh />
          </button>

          <select
            className="fsh-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="bestselling">Sort by: Bestselling</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="newest">New Arrivals</option>
          </select>
        </div>
      </div>

      {/* 3. Main Catalog Layout */}
      <div className="fsh-catalog-container">
        {/* Left Filter Sidebar */}
        <aside className={`fsh-filter-sidebar ${mobileFilterOpen ? "mobile-open" : ""}`}>
          <div className="fsh-sidebar-heading-row">
            <h2 className="fsh-sidebar-title">FILTERS</h2>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                className="fsh-sidebar-clear-btn"
                onClick={handleClearAllFilters}
              >
                Clear All
              </button>
            )}
          </div>

          {/* Style Filter */}
          <div className="fsh-filter-section">
            <div className="fsh-filter-header" onClick={() => setStyleOpen(!styleOpen)}>
              <span>Style</span>
              {styleOpen ? <FaChevronUp style={{ fontSize: "0.7rem" }} /> : <FaChevronDown style={{ fontSize: "0.7rem" }} />}
            </div>
            {styleOpen && (
              <div className="fsh-filter-list">
                {STYLES_LIST.map((st) => (
                  <label key={st} className="fsh-checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedStyle === st}
                      onChange={() => setSelectedStyle(selectedStyle === st ? "" : st)}
                    />
                    <span>{st}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Print Filter */}
          <div className="fsh-filter-section">
            <div className="fsh-filter-header" onClick={() => setPrintOpen(!printOpen)}>
              <span>Print</span>
              {printOpen ? <FaChevronUp style={{ fontSize: "0.7rem" }} /> : <FaChevronDown style={{ fontSize: "0.7rem" }} />}
            </div>
            {printOpen && (
              <div className="fsh-filter-list">
                {PRINTS_LIST.map((pr) => (
                  <label key={pr} className="fsh-checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedPrint === pr}
                      onChange={() => setSelectedPrint(selectedPrint === pr ? "" : pr)}
                    />
                    <span>{pr}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Handicraft Filter */}
          <div className="fsh-filter-section">
            <div className="fsh-filter-header" onClick={() => setCraftOpen(!craftOpen)}>
              <span>Handicraft</span>
              {craftOpen ? <FaChevronUp style={{ fontSize: "0.7rem" }} /> : <FaChevronDown style={{ fontSize: "0.7rem" }} />}
            </div>
            {craftOpen && (
              <div className="fsh-filter-list">
                {HANDICRAFTS_LIST.map((hc) => (
                  <label key={hc} className="fsh-checkbox-item">
                    <input type="checkbox" />
                    <span>{hc}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Material Filter */}
          <div className="fsh-filter-section">
            <div className="fsh-filter-header" onClick={() => setMaterialOpen(!materialOpen)}>
              <span>Material</span>
              {materialOpen ? <FaChevronUp style={{ fontSize: "0.7rem" }} /> : <FaChevronDown style={{ fontSize: "0.7rem" }} />}
            </div>
            {materialOpen && (
              <div className="fsh-filter-list">
                {MATERIALS_LIST.map((mat) => (
                  <label key={mat} className="fsh-checkbox-item">
                    <input
                      type="checkbox"
                      checked={selectedMaterial === mat}
                      onChange={() => setSelectedMaterial(selectedMaterial === mat ? "" : mat)}
                    />
                    <span>{mat}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Colour Filter (Swatches) */}
          <div className="fsh-filter-section">
            <div className="fsh-filter-header" onClick={() => setColorOpen(!colorOpen)}>
              <span>Colour</span>
              {colorOpen ? <FaChevronUp style={{ fontSize: "0.7rem" }} /> : <FaChevronDown style={{ fontSize: "0.7rem" }} />}
            </div>
            {colorOpen && (
              <div className="fsh-color-swatches-grid">
                {COLORS_LIST.map((col) => (
                  <div
                    key={col.name}
                    className="fsh-swatch-item"
                    onClick={() => setSelectedColor(selectedColor === col.name ? "" : col.name)}
                  >
                    <div
                      className="fsh-swatch-circle"
                      style={{
                        backgroundColor: col.hex,
                        outline: selectedColor === col.name ? "2px solid #881337" : "none",
                        outlineOffset: "2px",
                      }}
                    />
                    <span className="fsh-swatch-name">{col.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Size Filter */}
          <div className="fsh-filter-section">
            <div className="fsh-filter-header" onClick={() => setSizeOpen(!sizeOpen)}>
              <span>Size</span>
              {sizeOpen ? <FaChevronUp style={{ fontSize: "0.7rem" }} /> : <FaChevronDown style={{ fontSize: "0.7rem" }} />}
            </div>
            {sizeOpen && (
              <div className="fsh-sidebar-sizes-row">
                {SIZES_LIST.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`fsh-sidebar-sz-pill ${selectedSize === sz ? "active" : ""}`}
                    onClick={() => setSelectedSize(selectedSize === sz ? "" : sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Discount Brackets */}
          <div className="fsh-filter-section">
            <div className="fsh-filter-header">
              <span>Discount</span>
            </div>
            <div className="fsh-filter-list">
              {[10, 25, 40].map((d) => (
                <label key={d} className="fsh-checkbox-item">
                  <input
                    type="radio"
                    name="discount"
                    checked={minDiscount === d}
                    onChange={() => setMinDiscount(minDiscount === d ? 0 : d)}
                  />
                  <span>{d}% and above</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Product Grid */}
        <main>
          {loading ? (
            <div style={{ textAlign: "center", padding: "4rem" }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>⏳</div>
              <p style={{ fontWeight: 700, color: "#64748b" }}>Loading Haute Couture Collection...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem", background: "#fbf7f4", borderRadius: "16px" }}>
              <p style={{ fontWeight: 800, fontSize: "1.1rem", color: "#0f172a" }}>No styles matched your selected filters in {categoryTitle}</p>
              <button
                type="button"
                className="fsh-card-btn-add"
                style={{ width: "auto", display: "inline-block", margin: "1rem auto", padding: "0.6rem 1.5rem" }}
                onClick={handleClearAllFilters}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="fsh-catalog-grid">
              {filteredProducts.map((prod) => (
                <FashorProductCard
                  key={prod.productId}
                  product={prod}
                  onCardClick={onCardClick}
                  onRequireLogin={onRequireLogin}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default FashorHome;
