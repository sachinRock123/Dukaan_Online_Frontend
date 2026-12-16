export interface FashionCategory {
  categoryId: number;
  categoryName: string;
  slug: string;
  parentCategoryId?: number | null;
  icon?: string;
  imageUrl?: string;
  description?: string;
  displayOrder: number;
  subcategories: FashionCategory[];
}

export interface FashionStore {
  tenantId: number;
  storeName: string;
  slug: string;
  logoUrl?: string;
  bannerImageUrl?: string;
  heroSubtitle?: string;
  rating: number;
  totalProducts: number;
  sellingCategories: string[];
}

export interface FashionMarketplaceProduct {
  productId: number;
  tenantId: number;
  storeName: string;
  storeSlug: string;
  storeLogoUrl?: string;
  name: string;
  sku: string;
  description: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  subcategoryId?: number | null;
  subcategoryName?: string | null;
  subcategorySlug?: string | null;
  gender?: string | null;
  basePrice: number;
  salePrice: number;
  discountPercentage: number;
  rating: number;
  reviewCount: number;
  images: string[];
  sizes: string[];
  colors: string[];
  fabric?: string | null;
  occasion?: string | null;
  fit?: string | null;
  activityType?: string | null;
  inStock: boolean;
}

export interface FashionMarketplaceResult {
  products: FashionMarketplaceProduct[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface FashionFilterParams {
  category?: string;
  subcategory?: string;
  store?: string;
  gender?: string;
  size?: string;
  color?: string;
  fabric?: string;
  occasion?: string;
  activityType?: string;
  minPrice?: number;
  maxPrice?: number;
  minDiscount?: number;
  minRating?: number;
  search?: string;
  sortBy?: string;
  page?: number;
  pageSize?: number;
}

export interface StoreSellingCategories {
  tenantId: number;
  storeName: string;
  storeSlug: string;
  categoryIds: number[];
  categories: FashionCategory[];
}

export interface UpdateStoreSellingCategoriesPayload {
  categoryIds: number[];
}
