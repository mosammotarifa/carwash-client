import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingsApi } from "./bookings.api";
import type {
  BookingsQueryParams,
  CreateBookingPayload,
  UpdateBookingPayload,
} from "@/types";

export const bookingKeys = {
  all: ["bookings"] as const,
  my: (params: BookingsQueryParams) => [...bookingKeys.all, "my", params] as const,
  branch: (params: BookingsQueryParams) =>
    [...bookingKeys.all, "branch", params] as const,
  admin: (params: BookingsQueryParams) =>
    [...bookingKeys.all, "admin", params] as const,
  detail: (id: string) => [...bookingKeys.all, "detail", id] as const,
  stats: (branchId?: string) => [...bookingKeys.all, "stats", branchId] as const,
};

export function useMyBookings(params: BookingsQueryParams = {}, enabled = true) {
  return useQuery({
    queryKey: bookingKeys.my(params),
    queryFn: () => bookingsApi.getMy(params),
    enabled,
  });
}

export function useBranchBookings(
  params: BookingsQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: bookingKeys.branch(params),
    queryFn: () => bookingsApi.getBranchBookings(params),
    enabled,
  });
}

export function useAllBookings(params: BookingsQueryParams = {}, enabled = true) {
  return useQuery({
    queryKey: bookingKeys.admin(params),
    queryFn: () => bookingsApi.getAll(params),
    enabled,
  });
}

export function useBooking(id?: string | null) {
  return useQuery({
    queryKey: bookingKeys.detail(id || ""),
    queryFn: () => bookingsApi.getById(id!),
    enabled: Boolean(id),
  });
}

export function useBookingStats(branchId?: string) {
  return useQuery({
    queryKey: bookingKeys.stats(branchId),
    queryFn: () => bookingsApi.getStats(branchId),
  });
}

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => bookingsApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookingKeys.all });
      qc.invalidateQueries({ queryKey: ["availability"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBookingPayload }) =>
      bookingsApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.all }),
  });
}

export function useUpdateBookingStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      bookingStatus,
      note,
    }: {
      id: string;
      bookingStatus: string;
      note?: string;
    }) => bookingsApi.updateStatus(id, bookingStatus, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookingKeys.all });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateBookingPaymentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
      note,
    }: {
      id: string;
      status: string;
      note?: string;
    }) => bookingsApi.updatePaymentStatus(id, status, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookingKeys.all });
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      bookingsApi.cancel(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: bookingKeys.all });
      qc.invalidateQueries({ queryKey: ["availability"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}
