import apiClient from "./apiClient";
import {
  FashionCategory,
  FashionStore,
  FashionMarketplaceResult,
  FashionFilterParams,
  StoreSellingCategories,
  UpdateStoreSellingCategoriesPayload,
} from "../Types/Interface/IFashionMarketplace";

export const FALLBACK_FASHION_CATEGORIES: FashionCategory[] = [
  {
    categoryId: 1,
    categoryName: "Women",
    slug: "women",
    icon: "👗",
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    description: "Dresses, tops, kurtis, sarees, skirts and western wear for women",
    displayOrder: 1,
    subcategories: [
      { categoryId: 101, categoryName: "Dresses", slug: "women-dresses", displayOrder: 1, subcategories: [] },
      { categoryId: 102, categoryName: "Tops & T-Shirts", slug: "women-tops", displayOrder: 2, subcategories: [] },
      { categoryId: 103, categoryName: "Jeans & Trousers", slug: "women-jeans", displayOrder: 3, subcategories: [] },
      { categoryId: 104, categoryName: "Kurtis & Ethnic Wear", slug: "women-kurtis", displayOrder: 4, subcategories: [] },
      { categoryId: 105, categoryName: "Sarees", slug: "women-sarees", displayOrder: 5, subcategories: [] },
      { categoryId: 106, categoryName: "Skirts", slug: "women-skirts", displayOrder: 6, subcategories: [] },
      { categoryId: 107, categoryName: "Jackets & Coats", slug: "women-jackets", displayOrder: 7, subcategories: [] },
      { categoryId: 108, categoryName: "Activewear", slug: "women-activewear", displayOrder: 8, subcategories: [] },
    ],
  },
  {
    categoryId: 2,
    categoryName: "Men",
    slug: "men",
    icon: "👔",
    imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80",
    description: "Shirts, t-shirts, jeans, trousers, ethnic wear and activewear for men",
    displayOrder: 2,
    subcategories: [
      { categoryId: 201, categoryName: "Shirts", slug: "men-shirts", displayOrder: 1, subcategories: [] },
      { categoryId: 202, categoryName: "T-Shirts", slug: "men-t-shirts", displayOrder: 2, subcategories: [] },
      { categoryId: 203, categoryName: "Jeans & Trousers", slug: "men-jeans", displayOrder: 3, subcategories: [] },
      { categoryId: 204, categoryName: "Ethnic Wear", slug: "men-ethnic", displayOrder: 4, subcategories: [] },
      { categoryId: 205, categoryName: "Jackets", slug: "men-jackets", displayOrder: 5, subcategories: [] },
      { categoryId: 206, categoryName: "Shorts", slug: "men-shorts", displayOrder: 6, subcategories: [] },
      { categoryId: 207, categoryName: "Activewear", slug: "men-activewear", displayOrder: 7, subcategories: [] },
    ],
  },
  {
    categoryId: 3,
    categoryName: "Kids",
    slug: "kids",
    icon: "🧒",
    imageUrl: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=600&q=80",
    description: "Boys clothing, girls clothing, footwear and school wear",
    displayOrder: 3,
    subcategories: [
      { categoryId: 301, categoryName: "Boys Clothing", slug: "kids-boys", displayOrder: 1, subcategories: [] },
      { categoryId: 302, categoryName: "Girls Clothing", slug: "kids-girls", displayOrder: 2, subcategories: [] },
      { categoryId: 303, categoryName: "Baby Clothing", slug: "kids-baby", displayOrder: 3, subcategories: [] },
      { categoryId: 304, categoryName: "Kids Footwear", slug: "kids-footwear", displayOrder: 4, subcategories: [] },
      { categoryId: 305, categoryName: "School Wear", slug: "kids-school", displayOrder: 5, subcategories: [] },
    ],
  },
  {
    categoryId: 4,
    categoryName: "Baby Clothing",
    slug: "baby-clothing",
    icon: "👶",
    imageUrl: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80",
    description: "Infant onesies, rompers, sleepsuits and newborn organic cotton essentials",
    displayOrder: 4,
    subcategories: [
      { categoryId: 401, categoryName: "Rompers & Onesies", slug: "baby-rompers", displayOrder: 1, subcategories: [] },
      { categoryId: 402, categoryName: "Sleepwear & Swaddles", slug: "baby-sleepwear", displayOrder: 2, subcategories: [] },
      { categoryId: 403, categoryName: "Baby Sets & Suits", slug: "baby-sets", displayOrder: 3, subcategories: [] },
    ],
  },
  {
    categoryId: 5,
    categoryName: "Sportswear & Activewear",
    slug: "sportswear",
    icon: "🏃",
    imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80",
    description: "Gym wear, running gear, yoga sets, sports tees and track pants",
    displayOrder: 5,
    subcategories: [
      { categoryId: 501, categoryName: "Gym Wear", slug: "sportswear-gym", displayOrder: 1, subcategories: [] },
      { categoryId: 502, categoryName: "Running Wear", slug: "sportswear-running", displayOrder: 2, subcategories: [] },
      { categoryId: 503, categoryName: "Yoga Wear", slug: "sportswear-yoga", displayOrder: 3, subcategories: [] },
      { categoryId: 504, categoryName: "Sports T-Shirts", slug: "sportswear-tees", displayOrder: 4, subcategories: [] },
      { categoryId: 505, categoryName: "Track Pants", slug: "sportswear-trackpants", displayOrder: 5, subcategories: [] },
      { categoryId: 506, categoryName: "Sports Shoes", slug: "sportswear-shoes", displayOrder: 6, subcategories: [] },
    ],
  },
  {
    categoryId: 6,
    categoryName: "Unisex",
    slug: "unisex",
    icon: "✨",
    imageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80",
    description: "Gender-neutral streetwear, oversized tees, hoodies and comfort co-ords",
    displayOrder: 6,
    subcategories: [
      { categoryId: 601, categoryName: "Oversized Tees", slug: "unisex-tees", displayOrder: 1, subcategories: [] },
      { categoryId: 602, categoryName: "Hoodies & Sweatshirts", slug: "unisex-hoodies", displayOrder: 2, subcategories: [] },
      { categoryId: 603, categoryName: "Cargo Pants & Joggers", slug: "unisex-cargos", displayOrder: 3, subcategories: [] },
    ],
  },
  {
    categoryId: 7,
    categoryName: "Ethnic & Traditional Wear",
    slug: "ethnic-wear",
    icon: "🥻",
    imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80",
    description: "Handcrafted Banarasi sarees, anarkalis, sherwanis and festive sets",
    displayOrder: 7,
    subcategories: [
      { categoryId: 701, categoryName: "Banarasi & Silk Sarees", slug: "ethnic-sarees", displayOrder: 1, subcategories: [] },
      { categoryId: 702, categoryName: "Anarkali & Kurti Sets", slug: "ethnic-anarkali", displayOrder: 2, subcategories: [] },
      { categoryId: 703, categoryName: "Sherwanis & Kurtas", slug: "ethnic-sherwani", displayOrder: 3, subcategories: [] },
      { categoryId: 704, categoryName: "Bridal Lehengas", slug: "ethnic-lehengas", displayOrder: 4, subcategories: [] },
    ],
  },
  {
    categoryId: 8,
    categoryName: "Western Wear",
    slug: "western-wear",
    icon: "👖",
    imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80",
    description: "Contemporary denim, blazers, skirts, jumpsuits and casual chic cuts",
    displayOrder: 8,
    subcategories: [
      { categoryId: 801, categoryName: "Dresses & Jumpsuits", slug: "western-dresses", displayOrder: 1, subcategories: [] },
      { categoryId: 802, categoryName: "Denim & Jeans", slug: "western-jeans", displayOrder: 2, subcategories: [] },
      { categoryId: 803, categoryName: "Blazers & Suits", slug: "western-blazers", displayOrder: 3, subcategories: [] },
    ],
  },
  {
    categoryId: 9,
    categoryName: "Innerwear & Sleepwear",
    slug: "innerwear",
    icon: "🩲",
    imageUrl: "https://images.unsplash.com/photo-1571513722275-4b41940f54b8?auto=format&fit=crop&w=600&q=80",
    description: "Lounge sets, night suits, thermal innerwear and premium intimates",
    displayOrder: 9,
    subcategories: [
      { categoryId: 901, categoryName: "Lounge Sets", slug: "innerwear-lounge", displayOrder: 1, subcategories: [] },
      { categoryId: 902, categoryName: "Night Suits", slug: "innerwear-nightsuits", displayOrder: 2, subcategories: [] },
      { categoryId: 903, categoryName: "Everyday Intimates", slug: "innerwear-intimates", displayOrder: 3, subcategories: [] },
    ],
  },
  {
    categoryId: 10,
    categoryName: "Footwear",
    slug: "footwear",
    icon: "👟",
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80",
    description: "Sneakers, mojris, heels, formal shoes and casual slides",
    displayOrder: 10,
    subcategories: [
      { categoryId: 1001, categoryName: "Sneakers & Athletic", slug: "footwear-sneakers", displayOrder: 1, subcategories: [] },
      { categoryId: 1002, categoryName: "Ethnic Juttis & Mojris", slug: "footwear-juttis", displayOrder: 2, subcategories: [] },
      { categoryId: 1003, categoryName: "Heels & Wedges", slug: "footwear-heels", displayOrder: 3, subcategories: [] },
      { categoryId: 1004, categoryName: "Formal Oxfords & Loafers", slug: "footwear-formals", displayOrder: 4, subcategories: [] },
    ],
  },
  {
    categoryId: 11,
    categoryName: "Fashion Accessories",
    slug: "accessories",
    icon: "👜",
    imageUrl: "https://images.unsplash.com/photo-1523779917675-b6ed3a42a561?auto=format&fit=crop&w=600&q=80",
    description: "Handbags, belts, sunglasses, scarves, caps and fine fashion jewelry",
    displayOrder: 11,
    subcategories: [
      { categoryId: 1101, categoryName: "Handbags & Clutches", slug: "acc-handbags", displayOrder: 1, subcategories: [] },
      { categoryId: 1102, categoryName: "Belts & Wallets", slug: "acc-belts", displayOrder: 2, subcategories: [] },
      { categoryId: 1103, categoryName: "Sunglasses", slug: "acc-sunglasses", displayOrder: 3, subcategories: [] },
      { categoryId: 1104, categoryName: "Jewelry & Scarves", slug: "acc-jewelry", displayOrder: 4, subcategories: [] },
    ],
  },
];

export const fashionService = {
  /**
   * Fetch the full hierarchical list of Fashion categories & subcategories.
   */
  async getFashionCategories(): Promise<FashionCategory[]> {
    try {
      const response = await apiClient.get<FashionCategory[]>("/api/Fashion/categories");
      if (Array.isArray(response.data) && response.data.length > 0) {
        return response.data;
      }
      return FALLBACK_FASHION_CATEGORIES;
    } catch (err) {
      console.warn("Failed to fetch fashion categories from API, using fallback:", err);
      return FALLBACK_FASHION_CATEGORIES;
    }
  },

  /**
   * Fetch products for the cross-seller unified Fashion marketplace with dynamic filters.
   */
  async getFashionMarketplaceProducts(
    params?: FashionFilterParams
  ): Promise<FashionMarketplaceResult> {
    try {
      const response = await apiClient.get<FashionMarketplaceResult>("/api/Fashion/marketplace", {
        params,
      });
      return response.data;
    } catch (err) {
      console.warn("Failed to fetch fashion marketplace products from API:", err);
      return {
        products: [],
        totalCount: 0,
        pageNumber: params?.page || 1,
        pageSize: params?.pageSize || 24,
        totalPages: 0,
      };
    }
  },

  /**
   * Fetch list of fashion boutiques and stores, filterable by selling category.
   */
  async getFashionStores(categorySlug?: string): Promise<FashionStore[]> {
    try {
      const response = await apiClient.get<FashionStore[]>("/api/Fashion/stores", {
        params: categorySlug ? { category: categorySlug } : undefined,
      });
      return response.data || [];
    } catch (err) {
      console.warn("Failed to fetch fashion stores from API:", err);
      return [];
    }
  },

  /**
   * Retrieve selling categories configured for a given store.
   */
  async getStoreSellingCategories(tenantId: number): Promise<StoreSellingCategories> {
    try {
      const response = await apiClient.get<StoreSellingCategories>(
        `/api/Fashion/stores/${tenantId}/categories`
      );
      return response.data;
    } catch (err) {
      console.warn(`Failed to fetch selling categories for tenant ${tenantId}:`, err);
      return {
        tenantId,
        storeName: "",
        storeSlug: "",
        categoryIds: [1, 7], // default Women & Ethnic
        categories: [],
      };
    }
  },

  /**
   * Update the selling categories configured for a store.
   */
  async updateStoreSellingCategories(
    tenantId: number,
    categoryIds: number[]
  ): Promise<StoreSellingCategories> {
    const payload: UpdateStoreSellingCategoriesPayload = { categoryIds };
    const response = await apiClient.put<StoreSellingCategories>(
      `/api/Fashion/stores/${tenantId}/categories`,
      payload
    );
    return response.data;
  },
};

export default fashionService;
