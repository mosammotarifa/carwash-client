import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "./payments.api";
import type {
  CreateCheckoutPayload,
  PaymentsQueryParams,
  RefundPayload,
} from "@/types";

export const paymentKeys = {
  all: ["payments"] as const,
  my: (params: PaymentsQueryParams) => [...paymentKeys.all, "my", params] as const,
  branch: (params: PaymentsQueryParams) =>
    [...paymentKeys.all, "branch", params] as const,
  admin: (params: PaymentsQueryParams) =>
    [...paymentKeys.all, "admin", params] as const,
  stats: (branchId?: string) => [...paymentKeys.all, "stats", branchId] as const,
};

export function useMyPayments(params: PaymentsQueryParams = {}, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.my(params),
    queryFn: () => paymentsApi.getMy(params),
    enabled,
  });
}

export function useBranchPayments(
  params: PaymentsQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: paymentKeys.branch(params),
    queryFn: () => paymentsApi.getBranchPayments(params),
    enabled,
  });
}

export function useAllPayments(params: PaymentsQueryParams = {}, enabled = true) {
  return useQuery({
    queryKey: paymentKeys.admin(params),
    queryFn: () => paymentsApi.getAll(params),
    enabled,
  });
}

export function usePaymentStats(branchId?: string) {
  return useQuery({
    queryKey: paymentKeys.stats(branchId),
    queryFn: () => paymentsApi.getStats(branchId),
  });
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: (payload: CreateCheckoutPayload) =>
      paymentsApi.createCheckout(payload),
  });
}

export function useVerifyCheckoutSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => paymentsApi.verifySession(sessionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.all });
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdatePaymentStatus() {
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
    }) => paymentsApi.updateStatus(id, status, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.all });
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useRefundPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RefundPayload }) =>
      paymentsApi.refund(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.all });
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}
