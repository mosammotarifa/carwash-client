"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Car,
  CreditCard,
  MapPin,
  MessageSquare,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useBooking, useCancelBooking } from "@/features/bookings/bookings.hooks";
import { useCreateCheckout } from "@/features/payments/payments.hooks";
import { useCreateReview } from "@/features/reviews/reviews.hooks";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
  getApiErrorMessage,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";

export default function CustomerBookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, refetch } = useBooking(id);
  const cancelBooking = useCancelBooking();
  const createCheckout = useCreateCheckout();
  const createReview = useCreateReview();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  if (isLoading) return <LoadingSpinner label="Loading booking details..." />;
  if (isError || !data?.data) {
    return <ErrorState title="Booking not found" onRetry={() => refetch()} />;
  }

  const booking = data.data;
  const effectiveStatus = booking.bookingStatus || booking.status || "pending";
  const canPay =
    booking.paymentStatus !== "paid" &&
    effectiveStatus !== "cancelled" &&
    effectiveStatus !== "completed";
  const canCancel =
    effectiveStatus !== "completed" &&
    effectiveStatus !== "cancelled" &&
    effectiveStatus !== "in_progress";
  const canReview = effectiveStatus === "completed";

  const handlePay = async () => {
    try {
      const res = await createCheckout.mutateAsync({ bookingId: booking._id });
      window.location.href = res.data.checkoutUrl;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to start Stripe Checkout"));
    }
  };

  const handleCancel = async () => {
    try {
      await cancelBooking.mutateAsync({
        id: booking._id,
        reason: cancelReason || undefined,
      });
      toast.success("Booking cancelled");
      setCancelOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to cancel booking"));
    }
  };

  const handleSubmitReview = async () => {
    try {
      await createReview.mutateAsync({
        bookingId: booking._id,
        rating,
        comment: comment || undefined,
      });
      toast.success("Thank you for your review!");
      setReviewOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not submit review"));
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Bookings
      </Link>

      <PageHeader
        title={booking.serviceName}
        description={`Booking #${booking._id}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {canPay && (
              <Button
                onClick={handlePay}
                isLoading={createCheckout.isPending}
              >
                <CreditCard className="h-4 w-4" />
                Pay with Stripe
              </Button>
            )}
            {canReview && (
              <Button variant="outline" onClick={() => setReviewOpen(true)}>
                <MessageSquare className="h-4 w-4" />
                Write Review
              </Button>
            )}
            {canCancel && (
              <Button
                variant="destructive"
                onClick={() => setCancelOpen(true)}
              >
                <XCircle className="h-4 w-4" />
                Cancel Booking
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Appointment Details</CardTitle>
            <div className="flex items-center gap-2">
              <StatusBadge status={effectiveStatus} />
              <StatusBadge status={booking.paymentStatus} />
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
            <div className="rounded-xl bg-slate-50 p-4 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-sky-600" />
                Branch
              </p>
              <p className="font-semibold text-slate-900">
                {booking.branchName}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-sky-600" />
                Scheduled Slot
              </p>
              <p className="font-semibold text-slate-900">
                {formatDate(booking.bookingDate)} at{" "}
                {formatTime(booking.bookingTime)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Car className="h-3.5 w-3.5 text-sky-600" />
                Vehicle
              </p>
              <p className="font-semibold text-slate-900">
                {booking.vehicleInfo?.vehicleName ||
                  `${booking.vehicleInfo?.brand || ""} ${booking.vehicleInfo?.model || ""}`.trim() ||
                  "Vehicle"}{" "}
                ({booking.vehicleInfo?.registrationNumber})
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 space-y-1">
              <p className="text-xs font-medium text-slate-500">Total Price</p>
              <p className="text-lg font-bold text-slate-900">
                {formatCurrency(booking.price)}
              </p>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 p-4 space-y-1">
              <p className="text-xs font-medium text-slate-500">
                Customer Contact & Address
              </p>
              <p className="font-medium text-slate-900">
                {booking.customerName} • {booking.phone}
              </p>
              <p className="text-slate-600">{booking.address}</p>
              {booking.notes && (
                <p className="pt-1 text-xs text-slate-500">
                  Notes: {booking.notes}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            {booking.statusHistory && booking.statusHistory.length > 0 ? (
              <ol className="space-y-4">
                {booking.statusHistory.map((item, idx) => (
                  <li
                    key={idx}
                    className="border-l-2 border-sky-200 pl-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(item.changedAt)}
                      </span>
                    </div>
                    {item.note && (
                      <p className="text-xs text-slate-600">{item.note}</p>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-500">No status history recorded.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cancel Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent onClose={() => setCancelOpen(false)}>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
          </DialogHeader>
          <FormField label="Cancellation reason (optional)">
            <Textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Let the branch know why you are cancelling..."
            />
          </FormField>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              Keep Booking
            </Button>
            <Button
              variant="destructive"
              isLoading={cancelBooking.isPending}
              onClick={handleCancel}
            >
              Confirm Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent onClose={() => setReviewOpen(false)}>
          <DialogHeader>
            <DialogTitle>Rate Your Experience</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <FormField label="Rating" required>
              <RatingStars
                rating={rating}
                size="lg"
                interactive
                onChange={setRating}
              />
            </FormField>
            <FormField label="Review comment">
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your feedback on the service and branch..."
              />
            </FormField>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
            <Button
              isLoading={createReview.isPending}
              onClick={handleSubmitReview}
            >
              Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
