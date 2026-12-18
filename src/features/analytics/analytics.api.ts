import apiClient from "@/lib/axios";
import type {
  AdminDashboardData,
  ApiResponse,
  BranchDashboardData,
  CustomerDashboardData,
} from "@/types";

export const analyticsApi = {
  getCustomerDashboard: async (): Promise<
    ApiResponse<CustomerDashboardData>
  > => {
    const { data } = await apiClient.get<ApiResponse<CustomerDashboardData>>(
      "/dashboard/customer",
    );
    return data;
  },

  getBranchDashboard: async (
    branchId?: string,
  ): Promise<ApiResponse<BranchDashboardData>> => {
    const { data } = await apiClient.get<ApiResponse<BranchDashboardData>>(
      "/dashboard/branch",
      { params: branchId ? { branchId } : undefined },
    );
    return data;
  },

  getAdminDashboard: async (): Promise<ApiResponse<AdminDashboardData>> => {
    const { data } = await apiClient.get<ApiResponse<AdminDashboardData>>(
      "/dashboard/admin",
    );
    return data;
  },
};
