import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  AvailableDateSummary,
  BranchAvailabilityConfig,
  DayAvailabilityResponse,
  WeeklyScheduleEntry,
} from "@/types";

export const availabilityApi = {
  getConfig: async (
    branchId: string,
  ): Promise<ApiResponse<BranchAvailabilityConfig>> => {
    const { data } = await apiClient.get<ApiResponse<BranchAvailabilityConfig>>(
      `/branches/${branchId}/availability`,
    );
    return data;
  },

  getDateSlots: async (
    branchId: string,
    date: string,
  ): Promise<ApiResponse<DayAvailabilityResponse>> => {
    const { data } = await apiClient.get<ApiResponse<DayAvailabilityResponse>>(
      `/branches/${branchId}/availability`,
      { params: { date } },
    );
    return data;
  },

  getAvailableDates: async (
    branchId: string,
    params: { startDate?: string; days?: number } = {},
  ): Promise<ApiResponse<AvailableDateSummary[]>> => {
    const { data } = await apiClient.get<ApiResponse<AvailableDateSummary[]>>(
      `/branches/${branchId}/available-dates`,
      { params },
    );
    return data;
  },

  saveAvailability: async (
    branchId: string,
    payload: { weeklySchedule: WeeklyScheduleEntry[]; holidays?: string[] },
  ): Promise<ApiResponse<BranchAvailabilityConfig>> => {
    const { data } = await apiClient.put<ApiResponse<BranchAvailabilityConfig>>(
      `/branches/${branchId}/availability`,
      payload,
    );
    return data;
  },
};
