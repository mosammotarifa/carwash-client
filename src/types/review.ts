export interface Review {
  _id: string;
  bookingId: string;
  userId: string;
  customerName: string;
  branchId: string | null;
  serviceId: string | null;
  serviceName: string;
  rating: number;
  comment: string;
  isVisible: boolean;
  moderationNote?: string;
  moderatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewPayload {
  bookingId: string;
  rating: number;
  comment?: string;
}

export interface ModerateReviewPayload {
  isVisible: boolean;
  moderationNote?: string;
}

export interface ReviewsQueryParams {
  page?: number;
  limit?: number;
  branchId?: string;
  serviceId?: string;
  isVisible?: "true" | "false";
  rating?: number;
}
