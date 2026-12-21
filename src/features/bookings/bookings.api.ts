import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  Booking,
  BookingsQueryParams,
  BookingStats,
  CreateBookingPayload,
  PaginatedResponse,
  ServiceBookingStat,
  UpdateBookingPayload,
} from "@/types";

export const bookingsApi = {
  create: async (payload: CreateBookingPayload): Promise<ApiResponse<Booking>> => {
    const { data } = await apiClient.post<ApiResponse<Booking>>("/bookings", payload);
    return data;
  },

  getMy: async (
    params: BookingsQueryParams = {},
  ): Promise<PaginatedResponse<Booking>> => {
    const { data } = await apiClient.get<PaginatedResponse<Booking>>(
      "/bookings/my",
      { params },
    );
    return data;
  },

  getBranchBookings: async (
    params: BookingsQueryParams = {},
  ): Promise<PaginatedResponse<Booking>> => {
    const { data } = await apiClient.get<PaginatedResponse<Booking>>(
      "/bookings/branch",
      { params },
    );
    return data;
  },

  getAll: async (
    params: BookingsQueryParams = {},
  ): Promise<PaginatedResponse<Booking>> => {
    const { data } = await apiClient.get<PaginatedResponse<Booking>>("/bookings", {
      params,
    });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Booking>> => {
    const { data } = await apiClient.get<ApiResponse<Booking>>(`/bookings/${id}`);
    return data;
  },

  update: async (
    id: string,
    payload: UpdateBookingPayload,
  ): Promise<ApiResponse<Booking>> => {
    const { data } = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${id}`,
      payload,
    );
    return data;
  },

  updateStatus: async (
    id: string,
    bookingStatus: string,
    note?: string,
  ): Promise<ApiResponse<Booking>> => {
    const { data } = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${id}/status`,
      { bookingStatus, note },
    );
    return data;
  },

  updatePaymentStatus: async (
    id: string,
    status: string,
    note?: string,
  ): Promise<ApiResponse<Booking>> => {
    const { data } = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${id}/payment-status`,
      { status, note },
    );
    return data;
  },

  cancel: async (id: string, reason?: string): Promise<ApiResponse<Booking>> => {
    const { data } = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${id}/cancel`,
      { reason },
    );
    return data;
  },

  remove: async (id: string): Promise<ApiResponse<unknown>> => {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/bookings/${id}`);
    return data;
  },

  getStats: async (branchId?: string): Promise<ApiResponse<BookingStats>> => {
    const { data } = await apiClient.get<ApiResponse<BookingStats>>(
      "/bookings/stats",
      { params: branchId ? { branchId } : undefined },
    );
    return data;
  },

  getServiceStats: async (
    branchId?: string,
  ): Promise<ApiResponse<ServiceBookingStat[]>> => {
    const { data } = await apiClient.get<ApiResponse<ServiceBookingStat[]>>(
      "/bookings/service-stats",
      { params: branchId ? { branchId } : undefined },
    );
    return data;
  },
};
