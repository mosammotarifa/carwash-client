import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  AuthUser,
  ChangePasswordPayload,
  CreateBranchAccountPayload,
  LoginPayload,
  LoginResponseData,
  PaginatedResponse,
  RegisterPayload,
  UpdateProfilePayload,
  UsersQueryParams,
} from "@/types";

export const authApi = {
  login: async (payload: LoginPayload): Promise<ApiResponse<LoginResponseData>> => {
    const { data } = await apiClient.post<ApiResponse<LoginResponseData>>(
      "/users/login",
      payload,
    );
    return data;
  },

  loginBranch: async (
    payload: LoginPayload,
  ): Promise<ApiResponse<LoginResponseData>> => {
    const { data } = await apiClient.post<ApiResponse<LoginResponseData>>(
      "/users/branch/login",
      payload,
    );
    return data;
  },

  register: async (payload: RegisterPayload): Promise<ApiResponse<AuthUser>> => {
    const { data } = await apiClient.post<ApiResponse<AuthUser>>(
      "/users/register",
      payload,
    );
    return data;
  },

  getProfile: async (): Promise<ApiResponse<AuthUser>> => {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>("/users/profile");
    return data;
  },

  updateProfile: async (
    payload: UpdateProfilePayload,
  ): Promise<ApiResponse<AuthUser>> => {
    const { data } = await apiClient.patch<ApiResponse<AuthUser>>(
      "/users/profile",
      payload,
    );
    return data;
  },

  changePassword: async (
    payload: ChangePasswordPayload,
  ): Promise<ApiResponse<null>> => {
    const { data } = await apiClient.patch<ApiResponse<null>>(
      "/users/change-password",
      payload,
    );
    return data;
  },

  createBranchAccount: async (
    payload: CreateBranchAccountPayload,
  ): Promise<ApiResponse<AuthUser>> => {
    const { data } = await apiClient.post<ApiResponse<AuthUser>>(
      "/users/branch",
      payload,
    );
    return data;
  },

  getUsers: async (
    params: UsersQueryParams = {},
  ): Promise<PaginatedResponse<AuthUser>> => {
    const { data } = await apiClient.get<PaginatedResponse<AuthUser>>("/users", {
      params,
    });
    return data;
  },

  updateUserStatus: async (
    userId: string,
    isActive: boolean,
  ): Promise<ApiResponse<AuthUser>> => {
    const { data } = await apiClient.patch<ApiResponse<AuthUser>>(
      `/users/${userId}/status`,
      { isActive },
    );
    return data;
  },
};
