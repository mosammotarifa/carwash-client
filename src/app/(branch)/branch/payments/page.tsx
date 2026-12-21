"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, DollarSign, RotateCcw } from "lucide-react";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/constants";
import {
  useBranchPayments,
  usePaymentStats,
} from "@/features/payments/payments.hooks";
import type { Payment } from "@/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { Select } from "@/components/ui/select";

export default function BranchPaymentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");

  const { data: statsRes } = usePaymentStats();
  const { data, isLoading, isError, refetch } = useBranchPayments({
    page,
    limit: 10,
    status: (status || undefined) as PaymentStatus | undefined,
  });

  const stats = statsRes?.data;

  const columns: ColumnDef<Payment>[] = [
    {
      key: "transaction",
      header: "Transaction",
      cell: (p) => (
        <span className="font-mono text-xs text-slate-600">
          {p.transactionId ||
            (p.checkoutSessionId
              ? p.checkoutSessionId.slice(0, 18) + "..."
              : "Manual")}
        </span>
      ),
    },
    {
      key: "booking",
      header: "Booking",
      cell: (p) => (
        <Link
          href={`/branch/bookings/${p.bookingId}`}
          className="font-mono text-xs font-semibold text-sky-600 hover:underline"
        >
          #{p.bookingId.slice(-8)}
        </Link>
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
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branch Payments & Revenue"
        description="Track verified Stripe payments and financial metrics scoped to your branch."
      />

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Verified Revenue"
            value={formatCurrency(stats.totalVerifiedRevenue)}
            icon={DollarSign}
            accentClass="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            title="Paid Transactions"
            value={stats.paidPayments}
            icon={CheckCircle2}
          />
          <StatCard
            title="Total Payments"
            value={stats.totalPayments}
            icon={CreditCard}
          />
          <StatCard
            title="Refunded"
            value={stats.refundedPayments}
            icon={RotateCcw}
            accentClass="bg-rose-50 text-rose-600"
          />
        </div>
      )}

      <div className="flex justify-end">
        <div className="w-full sm:w-56">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {Object.values(PAYMENT_STATUSES).map((st) => (
              <option key={st} value={st}>
                {st.toUpperCase()}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          getRowKey={(p) => p._id}
          isLoading={isLoading}
          emptyTitle="No branch payments yet"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
