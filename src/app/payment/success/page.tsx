"use client";

import { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  useMyPayments,
  useVerifyCheckoutSession,
} from "@/features/payments/payments.hooks";
import { useAuth } from "@/providers/auth-provider";
import {
  formatCurrency,
  formatDateTime,
  getApiErrorMessage,
} from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { isAuthenticated } = useAuth();
  const verifiedRef = useRef<string | null>(null);

  const verifySession = useVerifyCheckoutSession();
  const {
    data: paymentsRes,
    isLoading,
    refetch,
    isFetching,
  } = useMyPayments({ page: 1, limit: 10 }, isAuthenticated);

  useEffect(() => {
    if (!sessionId || !isAuthenticated) return;
    if (verifiedRef.current === sessionId) return;
    verifiedRef.current = sessionId;

    verifySession.mutate(sessionId, {
      onError: (error) => {
        toast.error(
          getApiErrorMessage(error, "Could not verify payment session"),
        );
      },
    });
  }, [sessionId, isAuthenticated, verifySession]);

  const matchedPayment =
    verifySession.data?.data?.payment ||
    paymentsRes?.data?.find((p) => p.checkoutSessionId === sessionId);
  const isVerifiedPaid = matchedPayment?.status === "paid";

  const handleManualVerify = async () => {
    if (sessionId) {
      try {
        await verifySession.mutateAsync(sessionId);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Verification failed"));
      }
    }
    await refetch();
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div
            className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ${
              isVerifiedPaid
                ? "bg-emerald-100 text-emerald-600"
                : "bg-sky-100 text-sky-600"
            }`}
          >
            {isVerifiedPaid ? (
              <CheckCircle2 className="h-7 w-7" />
            ) : (
              <Clock className="h-7 w-7" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {isVerifiedPaid
              ? "Payment Verified!"
              : "Verifying Payment with Stripe"}
          </CardTitle>
          <p className="mt-1 text-sm text-slate-600">
            {isVerifiedPaid
              ? "Your payment is confirmed and your booking status has been updated."
              : "Checkout completed. Confirming your payment status with Stripe now..."}
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          {isLoading || verifySession.isPending ? (
            <LoadingSpinner label="Verifying payment with Stripe..." />
          ) : matchedPayment ? (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Payment Status</span>
                <StatusBadge status={matchedPayment.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(
                    matchedPayment.amount,
                    matchedPayment.currency,
                  )}
                </span>
              </div>
              {matchedPayment.paidAt && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Paid At</span>
                  <span className="text-slate-700">
                    {formatDateTime(matchedPayment.paidAt)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Booking ID</span>
                <Link
                  href={`/customer/bookings/${matchedPayment.bookingId}`}
                  className="font-mono text-xs font-semibold text-sky-600 hover:underline"
                >
                  {matchedPayment.bookingId}
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
              Session ID: <span className="font-mono">{sessionId || "N/A"}</span>
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            {!isVerifiedPaid && (
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleManualVerify}
                isLoading={isFetching || verifySession.isPending}
              >
                <RefreshCw className="h-4 w-4" />
                Verify Payment Status
              </Button>
            )}
            <Link
              href={
                matchedPayment
                  ? `/customer/bookings/${matchedPayment.bookingId}`
                  : "/customer/bookings"
              }
              className="flex-1"
            >
              <Button className="w-full">View Booking</Button>
            </Link>
            <Link href="/customer/payments" className="flex-1">
              <Button variant="outline" className="w-full">
                Payment History
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
