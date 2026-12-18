import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customersApi } from "./customers.api";
import type { UsersQueryParams } from "@/types";

export const customerKeys = {
  all: ["customers"] as const,
  list: (params: UsersQueryParams) => [...customerKeys.all, "list", params] as const,
  detail: (id: string) => [...customerKeys.all, "detail", id] as const,
};

export function useUsersList(params: UsersQueryParams = {}) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customersApi.list(params),
  });
}

export function useToggleUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      customersApi.updateStatus(id, isActive),
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }),
  });
}
