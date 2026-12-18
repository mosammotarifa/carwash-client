import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  NotificationItem,
  NotificationsQueryParams,
  PaginatedResponse,
} from "@/types";

export const notificationsApi = {
  getMy: async (
    params: NotificationsQueryParams = {},
  ): Promise<PaginatedResponse<NotificationItem>> => {
    const { data } = await apiClient.get<PaginatedResponse<NotificationItem>>(
      "/notifications/my",
      { params },
    );
    return data;
  },

  markRead: async (id: string): Promise<ApiResponse<NotificationItem>> => {
    const { data } = await apiClient.patch<ApiResponse<NotificationItem>>(
      `/notifications/${id}/read`,
    );
    return data;
  },

  markAllRead: async (): Promise<ApiResponse<{ modifiedCount: number }>> => {
    const { data } = await apiClient.patch<
      ApiResponse<{ modifiedCount: number }>
    >("/notifications/read-all");
    return data;
  },
};
