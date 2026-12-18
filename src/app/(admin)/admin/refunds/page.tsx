"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { useAllPayments, usePaymentStats } from "@/features/payments/payments.hooks";
import type { Payment } from "@/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminRefundsPage() {
  const [page, setPage] = useState(1);
  const { data: statsRes } = usePaymentStats();
  const { data, isLoading, isError, refetch } = useAllPayments({
    page,
    limit: 10,
    status: "refunded",
  });

  const stats = statsRes?.data;

  const columns: ColumnDef<Payment>[] = [
    {
      key: "refundId",
      header: "Refund ID",
      cell: (p) => (
        <span className="font-mono text-xs text-slate-700">
          {p.refundId || "—"}
        </span>
      ),
    },
    {
      key: "bookingId",
      header: "Booking ID",
      cell: (p) => (
        <Link
          href={`/admin/bookings/${p.bookingId}`}
          className="font-mono text-xs font-semibold text-sky-600 hover:underline"
        >
          {p.bookingId}
        </Link>
      ),
    },
    {
      key: "amount",
      header: "Refunded Amount",
      cell: (p) => (
        <span className="font-semibold text-rose-600">
          {formatCurrency(p.refundAmount ?? p.amount, p.currency)}
        </span>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      cell: (p) => (
        <span className="text-xs text-slate-600">
          {p.refundReason || "No reason recorded"}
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
      header: "Refunded At",
      cell: (p) => (
        <span className="text-xs text-slate-500">
          {formatDateTime(p.refundedAt || p.updatedAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Refund Management"
        description="Audit completed refunds or issue a new refund from the payments ledger."
        actions={
          <Link href="/admin/payments">
            <Button variant="outline">Issue New Refund</Button>
          </Link>
        }
      />

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            title="Refunded Transactions"
            value={stats.refundedPayments}
            icon={RotateCcw}
            accentClass="bg-rose-50 text-rose-600"
          />
          <StatCard
            title="Total Refunded Amount"
            value={formatCurrency(stats.totalRefundedAmount)}
            icon={RotateCcw}
            accentClass="bg-rose-50 text-rose-600"
          />
        </div>
      )}

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          getRowKey={(p) => p._id}
          isLoading={isLoading}
          emptyTitle="No refunds processed yet"
          emptyDescription="Refunded Stripe payments will be audited here."
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
