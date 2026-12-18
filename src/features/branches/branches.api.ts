import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  Branch,
  BranchesQueryParams,
  BranchService,
  CreateBranchPayload,
  NearbyBranch,
  NearbyBranchesQueryParams,
  PaginatedResponse,
  UpdateBranchPayload,
  UpdateBranchServicePayload,
  UpsertBranchServicePayload,
} from "@/types";

export const branchesApi = {
  getAll: async (
    params: BranchesQueryParams = {},
  ): Promise<PaginatedResponse<Branch>> => {
    const { data } = await apiClient.get<PaginatedResponse<Branch>>("/branches", {
      params,
    });
    return data;
  },

  getNearby: async (
    params: NearbyBranchesQueryParams,
  ): Promise<{ success: boolean; count: number; data: NearbyBranch[] }> => {
    const { data } = await apiClient.get<{
      success: boolean;
      count: number;
      data: NearbyBranch[];
    }>("/branches/nearby", { params });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Branch>> => {
    const { data } = await apiClient.get<ApiResponse<Branch>>(`/branches/${id}`);
    return data;
  },

  create: async (payload: CreateBranchPayload): Promise<ApiResponse<Branch>> => {
    const { data } = await apiClient.post<ApiResponse<Branch>>("/branches", payload);
    return data;
  },

  update: async (
    id: string,
    payload: UpdateBranchPayload,
  ): Promise<ApiResponse<Branch>> => {
    const { data } = await apiClient.patch<ApiResponse<Branch>>(
      `/branches/${id}`,
      payload,
    );
    return data;
  },

  updateStatus: async (
    id: string,
    isActive: boolean,
  ): Promise<ApiResponse<Branch>> => {
    const { data } = await apiClient.patch<ApiResponse<Branch>>(
      `/branches/${id}/status`,
      { isActive },
    );
    return data;
  },

  remove: async (id: string): Promise<ApiResponse<unknown>> => {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/branches/${id}`);
    return data;
  },

  getBranchServices: async (
    branchId: string,
    includeUnavailable = false,
  ): Promise<ApiResponse<BranchService[]>> => {
    const { data } = await apiClient.get<ApiResponse<BranchService[]>>(
      `/branches/${branchId}/services`,
      {
        params: includeUnavailable ? { includeUnavailable: "true" } : undefined,
      },
    );
    return data;
  },

  upsertBranchService: async (
    branchId: string,
    payload: UpsertBranchServicePayload,
  ): Promise<ApiResponse<BranchService>> => {
    const { data } = await apiClient.post<ApiResponse<BranchService>>(
      `/branches/${branchId}/services`,
      payload,
    );
    return data;
  },

  updateBranchService: async (
    branchId: string,
    serviceId: string,
    payload: UpdateBranchServicePayload,
  ): Promise<ApiResponse<BranchService>> => {
    const { data } = await apiClient.patch<ApiResponse<BranchService>>(
      `/branches/${branchId}/services/${serviceId}`,
      payload,
    );
    return data;
  },

  removeBranchService: async (
    branchId: string,
    serviceId: string,
  ): Promise<ApiResponse<unknown>> => {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(
      `/branches/${branchId}/services/${serviceId}`,
    );
    return data;
  },
};
