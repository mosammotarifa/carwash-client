"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Calendar, Car, User } from "lucide-react";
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

export default function BranchBookingDetailsPage() {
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
        href="/branch/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Branch Bookings
      </Link>

      <PageHeader
        title={`${booking.serviceName} — ${booking.customerName}`}
        description={`Booking #${booking._id}`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Customer & Vehicle Information</CardTitle>
              <div className="flex gap-2">
                <StatusBadge status={currentStatus} />
                <StatusBadge status={booking.paymentStatus} />
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <User className="h-3.5 w-3.5 text-sky-600" />
                  Customer
                </p>
                <p className="font-semibold text-slate-900">
                  {booking.customerName}
                </p>
                <p className="text-xs text-slate-600">{booking.phone}</p>
                <p className="text-xs text-slate-500">{booking.address}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Car className="h-3.5 w-3.5 text-sky-600" />
                  Vehicle
                </p>
                <p className="font-semibold text-slate-900">
                  {booking.vehicleInfo?.vehicleName ||
                    `${booking.vehicleInfo?.brand || ""} ${booking.vehicleInfo?.model || ""}`.trim() ||
                    "Vehicle"}
                </p>
                <p className="font-mono text-xs text-slate-700">
                  {booking.vehicleInfo?.registrationNumber}
                </p>
                {booking.vehicleInfo?.color && (
                  <p className="text-xs text-slate-500">
                    Color: {booking.vehicleInfo.color}
                  </p>
                )}
              </div>
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-sky-600" />
                  Appointment Slot
                </p>
                <p className="font-semibold text-slate-900">
                  {formatDate(booking.bookingDate)} at{" "}
                  {formatTime(booking.bookingTime)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <p className="text-xs font-medium text-slate-500">
                  Service Price
                </p>
                <p className="text-lg font-bold text-slate-900">
                  {formatCurrency(booking.price)}
                </p>
              </div>
            </CardContent>
          </Card>

          {nextStatuses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Update Booking Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField label="Status note (optional)">
                  <Input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g., Vehicle arrived at bay 1..."
                  />
                </FormField>
                <div className="flex flex-wrap gap-2">
                  {nextStatuses.map((status) => (
                    <Button
                      key={status}
                      variant={
                        status === "cancelled" ? "destructive" : "default"
                      }
                      isLoading={
                        updateStatus.isPending || cancelBooking.isPending
                      }
                      onClick={() => handleTransition(status)}
                    >
                      Mark {status.replace("_", " ")}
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
            <CardTitle>Status History</CardTitle>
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
