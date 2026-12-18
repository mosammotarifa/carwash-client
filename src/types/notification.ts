export interface NotificationItem {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationsQueryParams {
  page?: number;
  limit?: number;
  unreadOnly?: "true" | "false";
}
