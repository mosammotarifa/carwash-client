import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { branchesApi } from "./branches.api";
import type {
  BranchesQueryParams,
  CreateBranchPayload,
  NearbyBranchesQueryParams,
  UpdateBranchPayload,
  UpdateBranchServicePayload,
  UpsertBranchServicePayload,
} from "@/types";

export const branchKeys = {
  all: ["branches"] as const,
  list: (params: BranchesQueryParams) => [...branchKeys.all, "list", params] as const,
  nearby: (params: NearbyBranchesQueryParams) =>
    [...branchKeys.all, "nearby", params] as const,
  detail: (id: string) => [...branchKeys.all, "detail", id] as const,
  services: (branchId: string, includeUnavailable = false) =>
    [...branchKeys.all, "services", branchId, includeUnavailable] as const,
};

export function useBranches(params: BranchesQueryParams = {}) {
  return useQuery({
    queryKey: branchKeys.list(params),
    queryFn: () => branchesApi.getAll(params),
  });
}

export function useNearbyBranches(
  params: NearbyBranchesQueryParams | null,
) {
  return useQuery({
    queryKey: params ? branchKeys.nearby(params) : ["branches", "nearby", "idle"],
    queryFn: () => branchesApi.getNearby(params!),
    enabled: Boolean(params),
  });
}

export function useBranch(id?: string | null) {
  return useQuery({
    queryKey: branchKeys.detail(id || ""),
    queryFn: () => branchesApi.getById(id!),
    enabled: Boolean(id),
  });
}

export function useBranchServices(
  branchId?: string | null,
  includeUnavailable = false,
) {
  return useQuery({
    queryKey: branchKeys.services(branchId || "", includeUnavailable),
    queryFn: () => branchesApi.getBranchServices(branchId!, includeUnavailable),
    enabled: Boolean(branchId),
  });
}

export function useCreateBranch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateBranchPayload) => branchesApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: branchKeys.all }),
  });
}

export function useUpdateBranch(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateBranchPayload) => branchesApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: branchKeys.all }),
  });
}

export function useUpdateBranchStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      branchesApi.updateStatus(id, isActive),
    onSuccess: () => qc.invalidateQueries({ queryKey: branchKeys.all }),
  });
}

export function useDeleteBranch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => branchesApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: branchKeys.all }),
  });
}

export function useUpsertBranchService(branchId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertBranchServicePayload) =>
      branchesApi.upsertBranchService(branchId, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: branchKeys.all }),
  });
}

export function useUpdateBranchService(branchId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      serviceId,
      payload,
    }: {
      serviceId: string;
      payload: UpdateBranchServicePayload;
    }) => branchesApi.updateBranchService(branchId, serviceId, payload),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: branchKeys.all }),
  });
}

export function useRemoveBranchService(branchId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (serviceId: string) =>
      branchesApi.removeBranchService(branchId, serviceId),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: branchKeys.all }),
  });
}
