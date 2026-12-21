"use client";

import { useState } from "react";
import Link from "next/link";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/constants";
import { useMyPayments } from "@/features/payments/payments.hooks";
import type { Payment } from "@/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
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

export default function CustomerPaymentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>("");
  const [selected, setSelected] = useState<Payment | null>(null);

  const { data, isLoading, isError, refetch } = useMyPayments({
    page,
    limit: 10,
    status: (status || undefined) as PaymentStatus | undefined,
  });

  const columns: ColumnDef<Payment>[] = [
    {
      key: "id",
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
          href={`/customer/bookings/${p.bookingId}`}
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
    {
      key: "actions",
      header: "Details",
      className: "text-right",
      cell: (p) => (
        <Button size="sm" variant="outline" onClick={() => setSelected(p)}>
          Receipt
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description="Inspect verified Stripe Checkout transactions and receipts."
      />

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

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          getRowKey={(p) => p._id}
          isLoading={isLoading}
          emptyTitle="No payment transactions yet"
          emptyDescription="Once you start a Stripe Checkout session, transactions appear here."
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
                  {selected.checkoutSessionId}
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
