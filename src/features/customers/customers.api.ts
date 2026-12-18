import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  AuthUser,
  PaginatedResponse,
  UsersQueryParams,
} from "@/types";

export const customersApi = {
  list: async (
    params: UsersQueryParams = {},
  ): Promise<PaginatedResponse<AuthUser>> => {
    const { data } = await apiClient.get<PaginatedResponse<AuthUser>>("/users", {
      params,
    });
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<AuthUser>> => {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>(`/users/${id}`);
    return data;
  },

  updateStatus: async (
    id: string,
    isActive: boolean,
  ): Promise<ApiResponse<AuthUser>> => {
    const { data } = await apiClient.patch<ApiResponse<AuthUser>>(
      `/users/${id}/status`,
      { isActive },
    );
    return data;
  },
};
