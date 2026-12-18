"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MessageSquare } from "lucide-react";
import { useMyBookings } from "@/features/bookings/bookings.hooks";
import { useCreateReview } from "@/features/reviews/reviews.hooks";
import type { Booking } from "@/types";
import { formatDate, getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { RatingStars } from "@/components/shared/rating-stars";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function CustomerReviewsPage() {
  const { data, isLoading, isError, refetch } = useMyBookings({
    bookingStatus: "completed",
    limit: 20,
  });
  const createReview = useCreateReview();

  const [target, setTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const completedBookings = data?.data ?? [];

  const handleSubmit = async () => {
    if (!target) return;
    try {
      await createReview.mutateAsync({
        bookingId: target._id,
        rating,
        comment: comment || undefined,
      });
      toast.success("Review submitted successfully!");
      setTarget(null);
      setComment("");
      setRating(5);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not submit review"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reviews & Ratings"
        description="Rate completed car wash appointments to help other drivers choose great branches."
      />

      {isLoading ? (
        <LoadingSpinner label="Loading completed bookings..." />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : completedBookings.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No completed bookings to review"
          description="Once a branch marks your wash completed, you can leave a verified rating here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {completedBookings.map((booking) => (
            <Card key={booking._id}>
              <CardContent className="flex items-center justify-between gap-4 p-5">
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900">
                    {booking.serviceName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {booking.branchName} • {formatDate(booking.bookingDate)}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setTarget(booking);
                    setRating(5);
                    setComment("");
                  }}
                >
                  Write Review
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={Boolean(target)} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent onClose={() => setTarget(null)}>
          <DialogHeader>
            <DialogTitle>Review {target?.branchName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <FormField label="Your Rating" required>
              <RatingStars
                rating={rating}
                size="lg"
                interactive
                onChange={setRating}
              />
            </FormField>
            <FormField label="Comment">
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell others how the service went..."
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button isLoading={createReview.isPending} onClick={handleSubmit}>
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
