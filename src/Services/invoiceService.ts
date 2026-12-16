import { apiClient } from "./apiClient";

export interface PlatformInvoiceItemDto {
  invoiceItemId: number;
  invoiceId: number;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface PlatformInvoiceDto {
  invoiceId: number;
  tenantId: number;
  tenantName: string;
  tenantSlug: string;
  invoiceNumber: string;
  billingPeriodStart?: string;
  billingPeriodEnd?: string;
  subTotalAmount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  status: "Draft" | "Sent" | "Paid" | "Overdue" | "Cancelled" | string;
  dueDate: string;
  paidAt?: string;
  platformRazorpayOrderId?: string;
  pdfUrl?: string;
  createdAt: string;
  items: PlatformInvoiceItemDto[];
}

export interface CreatePlatformInvoiceItemRequest {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface CreatePlatformInvoiceRequest {
  tenantId: number;
  invoiceNumber?: string;
  billingPeriodStart?: string;
  billingPeriodEnd?: string;
  dueDate: string;
  items: CreatePlatformInvoiceItemRequest[];
}

export interface PlatformInvoicePaymentInitResponseDto {
  invoiceId: number;
  invoiceNumber: string;
  amountInPaise: number;
  totalAmount: number;
  currency: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  storeName: string;
}

export interface VerifyInvoicePaymentRequest {
  invoiceId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface GenericResponse<T> {
  success: boolean;
  message?: string;
  content?: T;
  error?: string;
}

export const getInvoices = async (params?: {
  tenantId?: number;
  status?: string;
  searchTerm?: string;
}): Promise<PlatformInvoiceDto[]> => {
  const query = new URLSearchParams();
  if (params?.tenantId) query.set("tenantId", params.tenantId.toString());
  if (params?.status && params.status !== "ALL") query.set("status", params.status);
  if (params?.searchTerm) query.set("searchTerm", params.searchTerm);

  const res = await apiClient.get<GenericResponse<PlatformInvoiceDto[]>>(
    `/api/Invoices${query.toString() ? `?${query.toString()}` : ""}`
  );
  return res.data.content || [];
};

export const getInvoiceById = async (id: number): Promise<PlatformInvoiceDto> => {
  const res = await apiClient.get<GenericResponse<PlatformInvoiceDto>>(`/api/Invoices/${id}`);
  if (!res.data.success || !res.data.content) {
    throw new Error(res.data.message || "Failed to retrieve invoice.");
  }
  return res.data.content;
};

export const createInvoice = async (
  request: CreatePlatformInvoiceRequest
): Promise<PlatformInvoiceDto> => {
  const res = await apiClient.post<GenericResponse<PlatformInvoiceDto>>("/api/Invoices", request);
  if (!res.data.success || !res.data.content) {
    throw new Error(res.data.message || "Failed to create invoice.");
  }
  return res.data.content;
};

export const initiateInvoicePayment = async (
  id: number
): Promise<PlatformInvoicePaymentInitResponseDto> => {
  const res = await apiClient.post<GenericResponse<PlatformInvoicePaymentInitResponseDto>>(
    `/api/Invoices/${id}/pay`
  );
  if (!res.data.success || !res.data.content) {
    throw new Error(res.data.message || "Failed to initiate invoice payment.");
  }
  return res.data.content;
};

export const verifyInvoicePayment = async (
  id: number,
  payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }
): Promise<PlatformInvoiceDto> => {
  const res = await apiClient.post<GenericResponse<PlatformInvoiceDto>>(
    `/api/Invoices/${id}/verify-payment`,
    {
      invoiceId: id,
      ...payload,
    }
  );
  if (!res.data.success || !res.data.content) {
    throw new Error(res.data.message || "Payment verification failed.");
  }
  return res.data.content;
};

export const checkOverdueInvoices = async (tenantId?: number): Promise<number> => {
  const query = tenantId ? `?tenantId=${tenantId}` : "";
  const res = await apiClient.post<GenericResponse<number>>(`/api/Invoices/check-overdue${query}`);
  return res.data.content ?? 0;
};
