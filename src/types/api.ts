export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  currentPage: number;
  totalPages: number;
  data: T[];
  totalUsers?: number;
  totalBranches?: number;
  totalServices?: number;
  totalBookings?: number;
  totalPayments?: number;
  totalReviews?: number;
  totalNotifications?: number;
  unreadCount?: number;
  averageRating?: number;
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
}

export interface ApiErrorDetail {
  type?: string;
  value?: unknown;
  msg: string;
  path?: string;
  location?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiErrorDetail[];
}
