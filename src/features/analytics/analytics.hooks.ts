import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "./analytics.api";

export const analyticsKeys = {
  all: ["analytics"] as const,
  customer: () => [...analyticsKeys.all, "customer"] as const,
  branch: (branchId?: string) =>
    [...analyticsKeys.all, "branch", branchId] as const,
  admin: () => [...analyticsKeys.all, "admin"] as const,
};

export function useCustomerDashboard(enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.customer(),
    queryFn: () => analyticsApi.getCustomerDashboard(),
    enabled,
  });
}

export function useBranchDashboard(branchId?: string, enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.branch(branchId),
    queryFn: () => analyticsApi.getBranchDashboard(branchId),
    enabled,
  });
}

export function useAdminDashboard(enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.admin(),
    queryFn: () => analyticsApi.getAdminDashboard(),
    enabled,
  });
}
