import { z } from "zod";

export const createReviewSchema = z.object({
  bookingId: z.string().trim().min(1, "Booking is required"),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating must be at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z
    .string()
    .trim()
    .max(1000, "Comment cannot exceed 1000 characters")
    .optional(),
});

export type CreateReviewFormValues = z.infer<typeof createReviewSchema>;

export const moderateReviewSchema = z.object({
  isVisible: z.boolean(),
  moderationNote: z.string().trim().max(500).optional(),
});

export type ModerateReviewFormValues = z.infer<typeof moderateReviewSchema>;

export const refundSchema = z.object({
  amount: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z.number().positive("Refund amount must be greater than 0").optional(),
  ),
  reason: z.string().trim().max(500).optional(),
});

export type RefundFormValues = z.infer<typeof refundSchema>;
