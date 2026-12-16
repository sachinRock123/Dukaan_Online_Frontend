import { IndustryType } from "./ITenant";

export interface Size {
  sizeId: number;
  sizeName: string;
}

export interface ProductVariantSize {
  productVariantId: number;
  sizeId: number;
  size: Size;
}

export interface ProductVariant {
  productVariantId: number;
  productId: number;
  variantSKU?: string;
  variantName?: string;
  colorId: number;
  colorName?: string;
  price: number;
  salePrice: number;
  costPrice: number;
  discount: number;
  inventory: number;
  barCode?: string;
  variantAttributesJson?: string;
  image: string[];
  productVariantSizes: ProductVariantSize[];
}

export interface Product {
  productId: number;
  sku: string;
  name: string;
  description: string;
  categoryId: number;
  subcategoryId?: number | null;
  gender?: string | null;
  brandId: number;
  industryType?: IndustryType;
  basePrice?: number;
  costPrice?: number;
  taxPercentage?: number;
  industryAttributesJson?: string | null;
  brand?: { name?: string } | null;
  listedOn: string; // ISO date string format
  listedBy: string;
  fitId: number;
  fabricId: number;
  sleeveId: number;
  reversible: boolean;
  neckTypeId: number;
  fabricCareId: number;
  productVariants: ProductVariant[];
}
  
