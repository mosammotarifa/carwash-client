import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  CreateServicePayload,
  PaginatedResponse,
  Service,
  ServicesQueryParams,
  UpdateServicePayload,
} from "@/types";

export const servicesApi = {
  getAll: async (
    params: ServicesQueryParams = {},
  ): Promise<PaginatedResponse<Service>> => {
    const { data } = await apiClient.get<PaginatedResponse<Service>>("/services", {
      params,
    });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Service>> => {
    const { data } = await apiClient.get<ApiResponse<Service>>(`/services/${id}`);
    return data;
  },

  create: async (payload: CreateServicePayload): Promise<ApiResponse<Service>> => {
    const { data } = await apiClient.post<ApiResponse<Service>>("/services", payload);
    return data;
  },

  update: async (
    id: string,
    payload: UpdateServicePayload,
  ): Promise<ApiResponse<Service>> => {
    const { data } = await apiClient.patch<ApiResponse<Service>>(
      `/services/${id}`,
      payload,
    );
    return data;
  },

  updateStatus: async (
    id: string,
    isActive: boolean,
  ): Promise<ApiResponse<Service>> => {
    const { data } = await apiClient.patch<ApiResponse<Service>>(
      `/services/${id}/status`,
      { isActive },
    );
    return data;
  },

  remove: async (id: string): Promise<ApiResponse<unknown>> => {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/services/${id}`);
    return data;
  },
};
