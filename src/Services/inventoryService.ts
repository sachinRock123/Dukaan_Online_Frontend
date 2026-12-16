import { apiClient } from "./apiClient";
import { resolveActiveTenantSlug } from "../Utils/tenantHelper";

export enum InventoryTransactionType {
  StockIn = 1,
  SaleStockOut = 2,
  DamageAdjustment = 3,
  ReturnRestock = 4,
  AuditCorrection = 5,
}

export interface InventoryTransactionDto {
  transactionId: number;
  tenantId: number;
  productVariantId: number;
  variantSKU?: string;
  productName?: string;
  transactionType: InventoryTransactionType;
  transactionTypeName: string;
  quantityDelta: number;
  resultingStock: number;
  unitCostPrice?: number;
  referenceNumber?: string;
  notes?: string;
  recordedByUserId?: number;
  createdAt: string;
}

export interface InventoryLedgerResult {
  transactions: InventoryTransactionDto[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export interface RecordInventoryAdjustmentRequest {
  productVariantId: number;
  transactionType: InventoryTransactionType;
  quantityDelta: number;
  unitCostPrice?: number;
  referenceNumber?: string;
  notes?: string;
}

export interface GenericResponse<T> {
  success: boolean;
  message?: string;
  content?: T;
  error?: string;
}

export async function getInventoryLedger(params?: {
  productVariantId?: number;
  productId?: number;
  transactionType?: InventoryTransactionType;
  pageNumber?: number;
  pageSize?: number;
  slug?: string;
}): Promise<InventoryLedgerResult> {
  const targetSlug = params?.slug || resolveActiveTenantSlug();
  const res = await apiClient.get<GenericResponse<InventoryLedgerResult>>("/api/Inventory/ledger", {
    headers: {
      "X-Tenant-Slug": targetSlug,
    },
    params: {
      productVariantId: params?.productVariantId,
      productId: params?.productId,
      transactionType: params?.transactionType,
      pageNumber: params?.pageNumber || 1,
      pageSize: params?.pageSize || 20,
      tenant: targetSlug,
    },
  });

  return res.data?.content || {
    transactions: [],
    totalCount: 0,
    pageNumber: params?.pageNumber || 1,
    pageSize: params?.pageSize || 20,
  };
}

export async function adjustInventoryStock(
  req: RecordInventoryAdjustmentRequest,
  slug?: string
): Promise<InventoryTransactionDto> {
  const targetSlug = slug || resolveActiveTenantSlug();
  const res = await apiClient.post<GenericResponse<InventoryTransactionDto>>("/api/Inventory/adjust", req, {
    headers: {
      "X-Tenant-Slug": targetSlug,
    },
    params: {
      tenant: targetSlug,
    },
  });

  if (!res.data.success || !res.data.content) {
    throw new Error(res.data.message || "Failed to adjust inventory stock.");
  }

  return res.data.content;
}
