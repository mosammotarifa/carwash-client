"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";
import { PAYMENT_STATUSES } from "@/constants";
import { useUpdateBookingPaymentStatus } from "@/features/bookings/bookings.hooks";
import { getApiErrorMessage } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { StatusBadge } from "@/components/shared/status-badge";

interface PaymentStatusUpdateCardProps {
  bookingId: string;
  currentPaymentStatus: string;
}

export function PaymentStatusUpdateCard({
  bookingId,
  currentPaymentStatus,
}: PaymentStatusUpdateCardProps) {
  const updatePaymentStatus = useUpdateBookingPaymentStatus();
  const [note, setNote] = useState("");

  const handleUpdate = async (status: string) => {
    try {
      await updatePaymentStatus.mutateAsync({
        id: bookingId,
        status,
        note: note || undefined,
      });
      toast.success(`Payment status updated to ${status}`);
      setNote("");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to update payment status"),
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <CreditCard className="h-4 w-4 text-sky-600" />
          Update Payment Status
        </CardTitle>
        <StatusBadge status={currentPaymentStatus} />
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField label="Payment note (optional)">
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Paid in cash at branch counter..."
          />
        </FormField>
        <div className="flex flex-wrap gap-2">
          {Object.values(PAYMENT_STATUSES).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={
                st === currentPaymentStatus
                  ? "secondary"
                  : st === "paid"
                    ? "default"
                    : st === "failed"
                      ? "destructive"
                      : "outline"
              }
              disabled={st === currentPaymentStatus}
              isLoading={updatePaymentStatus.isPending}
              onClick={() => handleUpdate(st)}
            >
              Mark {st}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
