import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { servicesApi } from "./services.api";
import type {
  CreateServicePayload,
  ServicesQueryParams,
  UpdateServicePayload,
} from "@/types";

export const serviceKeys = {
  all: ["services"] as const,
  list: (params: ServicesQueryParams) => [...serviceKeys.all, "list", params] as const,
  detail: (id: string) => [...serviceKeys.all, "detail", id] as const,
};

export function useServices(params: ServicesQueryParams = {}) {
  return useQuery({
    queryKey: serviceKeys.list(params),
    queryFn: () => servicesApi.getAll(params),
  });
}

export function useService(id?: string | null) {
  return useQuery({
    queryKey: serviceKeys.detail(id || ""),
    queryFn: () => servicesApi.getById(id!),
    enabled: Boolean(id),
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateServicePayload) => servicesApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: serviceKeys.all }),
  });
}

export function useUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateServicePayload }) =>
      servicesApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: serviceKeys.all }),
  });
}

export function useUpdateServiceStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      servicesApi.updateStatus(id, isActive),
    onSuccess: () => qc.invalidateQueries({ queryKey: serviceKeys.all }),
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => servicesApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: serviceKeys.all }),
  });
}
