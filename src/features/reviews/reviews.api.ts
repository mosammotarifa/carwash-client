import apiClient from "@/lib/axios";
import type {
  ApiResponse,
  CreateReviewPayload,
  ModerateReviewPayload,
  PaginatedResponse,
  Review,
  ReviewsQueryParams,
} from "@/types";

export const reviewsApi = {
  getBranchReviews: async (
    branchId: string,
    params: { page?: number; limit?: number } = {},
  ): Promise<PaginatedResponse<Review>> => {
    const { data } = await apiClient.get<PaginatedResponse<Review>>(
      `/reviews/branch/${branchId}`,
      { params },
    );
    return data;
  },

  getServiceReviews: async (
    serviceId: string,
    params: { page?: number; limit?: number } = {},
  ): Promise<PaginatedResponse<Review>> => {
    const { data } = await apiClient.get<PaginatedResponse<Review>>(
      `/reviews/service/${serviceId}`,
      { params },
    );
    return data;
  },

  getAll: async (
    params: ReviewsQueryParams = {},
  ): Promise<PaginatedResponse<Review>> => {
    const { data } = await apiClient.get<PaginatedResponse<Review>>("/reviews", {
      params,
    });
    return data;
  },

  create: async (payload: CreateReviewPayload): Promise<ApiResponse<Review>> => {
    const { data } = await apiClient.post<ApiResponse<Review>>("/reviews", payload);
    return data;
  },

  moderate: async (
    id: string,
    payload: ModerateReviewPayload,
  ): Promise<ApiResponse<Review>> => {
    const { data } = await apiClient.patch<ApiResponse<Review>>(
      `/reviews/${id}/visibility`,
      payload,
    );
    return data;
  },

  remove: async (id: string): Promise<ApiResponse<unknown>> => {
    const { data } = await apiClient.delete<ApiResponse<unknown>>(`/reviews/${id}`);
    return data;
  },
};
