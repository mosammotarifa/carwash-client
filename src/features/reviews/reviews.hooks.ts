import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reviewsApi } from "./reviews.api";
import type {
  CreateReviewPayload,
  ModerateReviewPayload,
  ReviewsQueryParams,
} from "@/types";

export const reviewKeys = {
  all: ["reviews"] as const,
  branch: (branchId: string, page = 1) =>
    [...reviewKeys.all, "branch", branchId, page] as const,
  service: (serviceId: string, page = 1) =>
    [...reviewKeys.all, "service", serviceId, page] as const,
  admin: (params: ReviewsQueryParams) =>
    [...reviewKeys.all, "admin", params] as const,
};

export function useBranchReviews(branchId?: string | null, page = 1) {
  return useQuery({
    queryKey: reviewKeys.branch(branchId || "", page),
    queryFn: () => reviewsApi.getBranchReviews(branchId!, { page, limit: 10 }),
    enabled: Boolean(branchId),
  });
}

export function useServiceReviews(serviceId?: string | null, page = 1) {
  return useQuery({
    queryKey: reviewKeys.service(serviceId || "", page),
    queryFn: () => reviewsApi.getServiceReviews(serviceId!, { page, limit: 10 }),
    enabled: Boolean(serviceId),
  });
}

export function useAllReviews(params: ReviewsQueryParams = {}) {
  return useQuery({
    queryKey: reviewKeys.admin(params),
    queryFn: () => reviewsApi.getAll(params),
  });
}

export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReviewPayload) => reviewsApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: reviewKeys.all });
      qc.invalidateQueries({ queryKey: ["branches"] });
    },
  });
}

export function useModerateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ModerateReviewPayload;
    }) => reviewsApi.moderate(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: reviewKeys.all });
      qc.invalidateQueries({ queryKey: ["branches"] });
    },
  });
}

export function useDeleteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reviewsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: reviewKeys.all });
      qc.invalidateQueries({ queryKey: ["branches"] });
    },
  });
}
