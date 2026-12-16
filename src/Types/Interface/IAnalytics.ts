export interface TrendPointDto {
  label: string;
  orderCount: number;
  amount: number;
}

export interface FinancialTrendPointDto {
  periodLabel: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  netProfit: number;
  orderCount: number;
}

export interface FinancialTrendGranularitiesDto {
  daily: FinancialTrendPointDto[];
  weekly: FinancialTrendPointDto[];
  monthly: FinancialTrendPointDto[];
  yearly: FinancialTrendPointDto[];
}

export interface DeadStockItemDto {
  productId: number;
  variantId: number;
  productName: string;
  variantSku: string;
  unitCostPrice: number;
  stockQuantity: number;
  lockedCapital: number;
  daysSinceListed: number;
  imageUrl?: string | null;
}

export interface DeadStockSummaryDto {
  totalDeadStockSkus: number;
  totalDeadStockUnits: number;
  totalLockedCapital: number;
  deadStockItems: DeadStockItemDto[];
}

export interface ReturnRateAnalyticsDto {
  totalReturnRequests: number;
  totalReturnedOrders: number;
  returnRatePercentage: number;
  totalRefundedAmount: number;
  reasonBreakdown: Record<string, number>;
}

export interface TopProductDto {
  productId: number;
  productName: string;
  imageUrl: string;
  unitsSold: number;
  revenue: number;
  costOfGoods?: number;
  grossProfit?: number;
  grossMarginPercentage?: number;
  remainingStock: number;
}

export interface InventoryHealthDto {
  totalProducts: number;
  totalVariants: number;
  inStockVariants: number;
  lowStockVariants: number;
  outOfStockVariants: number;
}

export interface TenantPerformanceDto {
  tenantId: number;
  storeName: string;
  slug: string;
  totalOrders: number;
  grossMerchandiseValue: number;
  activeProducts: number;
}

export interface PlatformAnalyticsDto {
  grossMerchandiseValue: number;
  platformRevenue: number;
  platformTakeRatePercentage: number;
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalStores: number;
  activeStores: number;
  totalProducts: number;
  totalStockUnits: number;
  tenantLeaderboard: TenantPerformanceDto[];
  monthlyTrend: TrendPointDto[];
  orderStatusDistribution: Record<string, number>;
}

export interface SellerAnalyticsDto {
  totalRevenue: number;
  grossRevenue?: number;
  totalCostOfGoods?: number;
  cogs?: number;
  grossProfit?: number;
  grossProfitMarginPercentage?: number;
  paymentGatewayFees?: number;
  returnsLoss?: number;
  totalShippingCollected?: number;
  netProfit?: number;
  netProfitMarginPercentage?: number;
  profitMarginPercentage?: number;
  totalDiscounts?: number;
  totalTaxes?: number;
  totalOrders: number;
  averageOrderValue: number;
  inventoryHealth: InventoryHealthDto;
  topSellingProducts: TopProductDto[];
  salesTrend: TrendPointDto[];
  granularTrends?: FinancialTrendGranularitiesDto;
  deadStock?: DeadStockSummaryDto;
  returnRateAnalytics?: ReturnRateAnalyticsDto;
  orderStatusDistribution: Record<string, number>;
}

export interface LowStockItemDto {
  productId: number;
  productName: string;
  productVariantId: number;
  colorName?: string | null;
  sizeName?: string | null;
  currentInventory: number;
  price: number;
  imageUrl?: string | null;
  status: string;
}

export interface StockAlertTriggerResponse {
  recipient?: string;
  criticalItemsCount?: number;
  dispatchedAt?: string;
}

export interface BackgroundJobStatusDto {
  isEnabled: boolean;
  isRunning: boolean;
  intervalHours: number;
  lowStockThreshold: number;
  lastRunUtc?: string | null;
  nextRunUtc?: string | null;
  runCount: number;
  lastExecutionSummary?: string | null;
  lastError?: string | null;
}

export interface BackgroundJobExecutionResultDto {
  success: boolean;
  executedAtUtc: string;
  tenantsProcessed: number;
  lowStockAlertsDispatched: number;
  expiredCouponsDeactivated: number;
  summary: string;
  errorMessage?: string | null;
}

