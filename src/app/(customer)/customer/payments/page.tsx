"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/constants";
import {
  useCreateCheckout,
  useMyPayments,
  usePaymentStats,
} from "@/features/payments/payments.hooks";
import { useMyBookings } from "@/features/bookings/bookings.hooks";
import type { Booking, Payment } from "@/types";
import {
  formatCurrency,
  formatDateTime,
  getApiErrorMessage,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type DisplayPayment = Payment & {
  serviceName?: string;
  branchName?: string;
  bookingStatus?: string;
  isBookingFallback?: boolean;
};

export default function CustomerPaymentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("");
  const [selected, setSelected] = useState<DisplayPayment | null>(null);

  const { data: statsRes } = usePaymentStats();
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useMyPayments({
    page,
    limit: 10,
    status: (status || undefined) as PaymentStatus | undefined,
  });
  const { data: bookingsRes, isLoading: bookingsLoading } = useMyBookings({
    page: 1,
    limit: 100,
  });
  const createCheckout = useCreateCheckout();

  const bookings = useMemo(() => bookingsRes?.data ?? [], [bookingsRes?.data]);

  const bookingMap = useMemo(() => {
    const map = new Map<string, Booking>();
    for (const b of bookings) {
      map.set(b._id, b);
    }
    return map;
  }, [bookings]);

  const unbackedBookings = useMemo(() => {
    const hasAllServerPayments = !data || (data.totalPages ?? 1) <= 1;
    if (!hasAllServerPayments) return [];
    const seenBookingIds = new Set((data?.data ?? []).map((p) => p.bookingId));
    return bookings.filter((b) => !seenBookingIds.has(b._id));
  }, [data, bookings]);

  const rows: DisplayPayment[] = useMemo(() => {
    const apiPayments = data?.data ?? [];

    const enrichedPayments: DisplayPayment[] = apiPayments.map((p) => {
      const b = bookingMap.get(p.bookingId);
      return {
        ...p,
        serviceName: b?.serviceName,
        branchName: b?.branchName,
        bookingStatus: b ? b.bookingStatus || b.status : undefined,
      };
    });

    if (page !== 1) {
      return enrichedPayments;
    }

    const fallbackRows: DisplayPayment[] = unbackedBookings
      .filter((b) => !status || b.paymentStatus === status)
      .map((b) => ({
        _id: `booking-${b._id}`,
        bookingId: b._id,
        userId: b.userId,
        branchId: b.branchId,
        amount: b.price,
        currency: "usd",
        paymentMethod: "manual",
        transactionId: null,
        checkoutSessionId: null,
        status: b.paymentStatus,
        paidAt: b.paymentStatus === "paid" ? b.updatedAt || b.createdAt : null,
        refundAmount: b.paymentStatus === "refunded" ? b.price : undefined,
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
        serviceName: b.serviceName,
        branchName: b.branchName,
        bookingStatus: b.bookingStatus || b.status,
        isBookingFallback: true,
      }));

    return [...enrichedPayments, ...fallbackRows];
  }, [data?.data, unbackedBookings, bookingMap, page, status]);

  const summary = useMemo(() => {
    const serverStats = statsRes?.data;
    if (serverStats && (serverStats.totalPayments > 0 || bookings.length === 0)) {
      if (status || unbackedBookings.length === 0) {
        return serverStats;
      }
    }
    const sourceBookings =
      serverStats && serverStats.totalPayments > 0 ? unbackedBookings : bookings;
    let paidPayments = serverStats?.paidPayments ?? 0;
    let pendingPayments = serverStats?.pendingPayments ?? 0;
    let failedPayments = serverStats?.failedPayments ?? 0;
    let refundedPayments = serverStats?.refundedPayments ?? 0;
    let totalVerifiedRevenue = serverStats?.totalVerifiedRevenue ?? 0;
    let totalRefundedAmount = serverStats?.totalRefundedAmount ?? 0;

    for (const b of sourceBookings) {
      const amt = Number(b.price) || 0;
      if (b.paymentStatus === "paid") {
        paidPayments += 1;
        totalVerifiedRevenue += amt;
      } else if (b.paymentStatus === "pending") {
        pendingPayments += 1;
      } else if (b.paymentStatus === "failed") {
        failedPayments += 1;
      } else if (b.paymentStatus === "refunded") {
        refundedPayments += 1;
        totalRefundedAmount += amt;
      }
    }

    return {
      totalPayments: (serverStats?.totalPayments ?? 0) + sourceBookings.length,
      paidPayments,
      pendingPayments,
      failedPayments,
      refundedPayments,
      totalVerifiedRevenue,
      totalRefundedAmount,
      netRevenue: totalVerifiedRevenue,
      averagePaymentAmount:
        paidPayments > 0 ? totalVerifiedRevenue / paidPayments : 0,
    };
  }, [statsRes?.data, unbackedBookings, bookings, status]);

  const handlePayNow = async (bookingId: string) => {
    try {
      const res = await createCheckout.mutateAsync({ bookingId });
      window.location.href = res.data.checkoutUrl;
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to start Stripe Checkout"));
    }
  };

  const canPayRow = (p: DisplayPayment) => {
    const bStatus = p.bookingStatus;
    return (
      (p.status === "pending" || p.status === "failed") &&
      bStatus !== "cancelled" &&
      bStatus !== "completed"
    );
  };

  const columns: ColumnDef<DisplayPayment>[] = [
    {
      key: "id",
      header: "Transaction",
      cell: (p) => (
        <span className="font-mono text-xs text-slate-600">
          {p.transactionId ||
            (p.checkoutSessionId
              ? p.checkoutSessionId.slice(0, 18) + "..."
              : p.status === "pending"
                ? "Awaiting payment"
                : "Manual")}
        </span>
      ),
    },
    {
      key: "booking",
      header: "Booking",
      cell: (p) => (
        <div>
          <Link
            href={`/customer/bookings/${p.bookingId}`}
            className="font-mono text-xs font-semibold text-sky-600 hover:underline"
          >
            #{p.bookingId.slice(-8)}
          </Link>
          {p.serviceName && (
            <p className="text-xs text-slate-500">
              {p.serviceName}
              {p.branchName ? ` • ${p.branchName}` : ""}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      cell: (p) => (
        <span className="font-semibold text-slate-900">
          {formatCurrency(p.amount, p.currency)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: "date",
      header: "Date",
      cell: (p) => (
        <span className="text-xs text-slate-500">
          {formatDateTime(p.paidAt || p.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (p) => (
        <div className="flex justify-end gap-2">
          {canPayRow(p) && (
            <Button
              size="sm"
              onClick={() => handlePayNow(p.bookingId)}
              isLoading={createCheckout.isPending}
            >
              Pay Now
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => setSelected(p)}>
            Receipt
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description="Track pending, paid, failed, and refunded booking transactions."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Verified Paid"
          value={formatCurrency(summary.totalVerifiedRevenue)}
          icon={DollarSign}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Paid Transactions"
          value={summary.paidPayments}
          icon={CheckCircle2}
        />
        <StatCard
          title="Pending"
          value={summary.pendingPayments}
          icon={Clock}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Failed / Refunded"
          value={summary.failedPayments + summary.refundedPayments}
          icon={
            summary.refundedPayments > 0 ? RotateCcw : CreditCard
          }
          accentClass="bg-rose-50 text-rose-600"
        />
      </div>

      <div className="flex justify-end">
        <div className="w-full sm:w-56">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Payment Statuses</option>
            {Object.values(PAYMENT_STATUSES).map((st) => (
              <option key={st} value={st}>
                {st.toUpperCase()}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {isError && rows.length === 0 ? (
        <ErrorState
          message={getApiErrorMessage(error)}
          onRetry={() => refetch()}
        />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          getRowKey={(p) => p._id}
          isLoading={isLoading && bookingsLoading}
          emptyTitle="No payment transactions yet"
          emptyDescription="Your pending, paid, failed, and refunded booking payments appear here."
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(o) => !o && setSelected(null)}
      >
        <DialogContent onClose={() => setSelected(null)}>
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <StatusBadge status={selected.status} />
              </div>
              {selected.serviceName && (
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Service</span>
                  <span className="font-medium text-right">
                    {selected.serviceName}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-semibold">
                  {formatCurrency(selected.amount, selected.currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Method</span>
                <span className="uppercase">{selected.paymentMethod}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Session ID</span>
                <span className="font-mono text-xs break-all text-right">
                  {selected.checkoutSessionId || "Pending Checkout / Manual"}
                </span>
              </div>
              {selected.transactionId && (
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Payment Intent</span>
                  <span className="font-mono text-xs break-all text-right">
                    {selected.transactionId}
                  </span>
                </div>
              )}
              {selected.refundAmount && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Refunded</span>
                  <span className="font-semibold text-rose-600">
                    {formatCurrency(selected.refundAmount, selected.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Timestamp</span>
                <span>
                  {formatDateTime(selected.paidAt || selected.createdAt)}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
