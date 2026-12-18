"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CreditCard, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useCreateCheckout } from "@/features/payments/payments.hooks";
import { getApiErrorMessage } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const createCheckout = useCreateCheckout();

  const handleRetry = async () => {
    if (!bookingId) return;
    try {
      const res = await createCheckout.mutateAsync({ bookingId });
      window.location.href = res.data.checkoutUrl;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to restart checkout"));
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <XCircle className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl">Payment Cancelled</CardTitle>
          <p className="mt-1 text-sm text-slate-600">
            Your Stripe Checkout session was cancelled. Your booking remains in
            pending payment status until completed or cancelled.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-2.5 sm:flex-row">
          {bookingId && (
            <Button
              className="flex-1"
              onClick={handleRetry}
              isLoading={createCheckout.isPending}
            >
              <CreditCard className="h-4 w-4" />
              Retry Payment
            </Button>
          )}
          <Link
            href={
              bookingId ? `/customer/bookings/${bookingId}` : "/customer/bookings"
            }
            className="flex-1"
          >
            <Button variant="outline" className="w-full">
              View Booking
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <PaymentCancelContent />
    </Suspense>
  );
}
