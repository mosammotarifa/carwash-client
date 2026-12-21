import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  Booking,
  CreateCheckoutPayload,
  CreateCheckoutResponseData,
  PaginatedResponse,
  Payment,
  PaymentsQueryParams,
  PaymentStats,
  RefundPayload,
} from "@/types";

export const paymentsApi = {
  createCheckout: async (
    payload: CreateCheckoutPayload,
  ): Promise<ApiResponse<CreateCheckoutResponseData>> => {
    const { data } = await apiClient.post<
      ApiResponse<CreateCheckoutResponseData>
    >("/payments/create-checkout", payload);
    return data;
  },

  verifySession: async (
    sessionId: string,
  ): Promise<
    ApiResponse<{
      payment: Payment;
      booking?: Booking | null;
      stripePaymentStatus?: string;
    }>
  > => {
    const { data } = await apiClient.post<
      ApiResponse<{
        payment: Payment;
        booking?: Booking | null;
        stripePaymentStatus?: string;
      }>
    >("/payments/verify-session", { sessionId });
    return data;
  },

  updateStatus: async (
    id: string,
    status: string,
    note?: string,
  ): Promise<
    ApiResponse<{ payment: Payment; booking?: Booking | null }>
  > => {
    const { data } = await apiClient.patch<
      ApiResponse<{ payment: Payment; booking?: Booking | null }>
    >(`/payments/${id}/status`, { status, note });
    return data;
  },

  getMy: async (
    params: PaymentsQueryParams = {},
  ): Promise<PaginatedResponse<Payment>> => {
    const { data } = await apiClient.get<PaginatedResponse<Payment>>(
      "/payments/my",
      { params },
    );
    return data;
  },

  getBranchPayments: async (
    params: PaymentsQueryParams = {},
  ): Promise<PaginatedResponse<Payment>> => {
    const { data } = await apiClient.get<PaginatedResponse<Payment>>(
      "/payments/branch",
      { params },
    );
    return data;
  },

  getAll: async (
    params: PaymentsQueryParams = {},
  ): Promise<PaginatedResponse<Payment>> => {
    const { data } = await apiClient.get<PaginatedResponse<Payment>>(
      "/payments",
      { params },
    );
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Payment>> => {
    const { data } = await apiClient.get<ApiResponse<Payment>>(`/payments/${id}`);
    return data;
  },

  getStats: async (branchId?: string): Promise<ApiResponse<PaymentStats>> => {
    const { data } = await apiClient.get<ApiResponse<PaymentStats>>(
      "/payments/stats",
      { params: branchId ? { branchId } : undefined },
    );
    return data;
  },

  refund: async (
    id: string,
    payload: RefundPayload = {},
  ): Promise<ApiResponse<Payment>> => {
    const { data } = await apiClient.post<ApiResponse<Payment>>(
      `/payments/${id}/refund`,
      payload,
    );
    return data;
  },
};
