"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { ALLOWED_STATUS_TRANSITIONS } from "@/constants";
import {
  useBooking,
  useCancelBooking,
  useUpdateBookingStatus,
} from "@/features/bookings/bookings.hooks";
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
import { FormField } from "@/components/forms/form-field";
import { PaymentStatusUpdateCard } from "@/features/payments/components/payment-status-update-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function AdminBookingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, refetch } = useBooking(id);
  const updateStatus = useUpdateBookingStatus();
  const cancelBooking = useCancelBooking();
  const [note, setNote] = useState("");

  if (isLoading) return <LoadingSpinner label="Loading booking details..." />;
  if (isError || !data?.data) {
    return <ErrorState title="Booking not found" onRetry={() => refetch()} />;
  }

  const booking = data.data;
  const currentStatus = booking.bookingStatus || booking.status || "pending";
  const nextStatuses = ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];

  const handleTransition = async (nextStatus: string) => {
    try {
      if (nextStatus === "cancelled") {
        await cancelBooking.mutateAsync({
          id: booking._id,
          reason: note || undefined,
        });
      } else {
        await updateStatus.mutateAsync({
          id: booking._id,
          bookingStatus: nextStatus,
          note: note || undefined,
        });
      }
      toast.success(`Booking status updated to ${nextStatus}`);
      setNote("");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to update status"));
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/admin/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Platform Bookings
      </Link>

      <PageHeader
        title={`${booking.serviceName} — ${booking.branchName}`}
        description={`Booking #${booking._id}`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Booking Details</CardTitle>
              <div className="flex gap-2">
                <StatusBadge status={currentStatus} />
                <StatusBadge status={booking.paymentStatus} />
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs text-slate-500">Customer</p>
                <p className="font-semibold">{booking.customerName}</p>
                <p className="text-xs text-slate-600">{booking.phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Vehicle</p>
                <p className="font-semibold">
                  {booking.vehicleInfo?.vehicleName || "Vehicle"} (
                  {booking.vehicleInfo?.registrationNumber})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Schedule</p>
                <p className="font-semibold">
                  {formatDate(booking.bookingDate)} at{" "}
                  {formatTime(booking.bookingTime)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Amount</p>
                <p className="text-lg font-bold">
                  {formatCurrency(booking.price)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500">Address</p>
                <p className="text-slate-700">{booking.address}</p>
              </div>
            </CardContent>
          </Card>

          {nextStatuses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Admin Status Override</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField label="Admin note (optional)">
                  <Input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Reason or note for status change..."
                  />
                </FormField>
                <div className="flex flex-wrap gap-2">
                  {nextStatuses.map((st) => (
                    <Button
                      key={st}
                      variant={st === "cancelled" ? "destructive" : "default"}
                      isLoading={
                        updateStatus.isPending || cancelBooking.isPending
                      }
                      onClick={() => handleTransition(st)}
                    >
                      Mark {st.replace("_", " ")}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          <PaymentStatusUpdateCard
            bookingId={booking._id}
            currentPaymentStatus={booking.paymentStatus}
          />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Status Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {(booking.statusHistory ?? []).map((item, idx) => (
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
