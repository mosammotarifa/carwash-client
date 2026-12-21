"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, CreditCard, DollarSign, RotateCcw } from "lucide-react";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/constants";
import {
  useAllPayments,
  usePaymentStats,
  useRefundPayment,
  useUpdatePaymentStatus,
} from "@/features/payments/payments.hooks";
import { useBranches } from "@/features/branches/branches.hooks";
import { refundSchema, type RefundFormValues } from "@/validators";
import type { Payment } from "@/types";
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
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminPaymentsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [branchId, setBranchId] = useState("");
  const [bookingFilter, setBookingFilter] = useState("");
  const [refundTarget, setRefundTarget] = useState<Payment | null>(null);

  const { data: branchesRes } = useBranches({
    limit: 100,
    includeInactive: "true",
  });
  const { data: statsRes } = usePaymentStats(branchId || undefined);
  const { data, isLoading, isError, refetch } = useAllPayments({
    page,
    limit: 10,
    status: (status || undefined) as PaymentStatus | undefined,
    branchId: branchId || undefined,
    bookingId: bookingFilter.trim() || undefined,
  });

  const refundPayment = useRefundPayment();
  const updatePaymentStatus = useUpdatePaymentStatus();

  const handleStatusChange = async (paymentId: string, nextStatus: string) => {
    try {
      await updatePaymentStatus.mutateAsync({ id: paymentId, status: nextStatus });
      toast.success(`Payment status updated to ${nextStatus}`);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Failed to update payment status"),
      );
    }
  };

  const refundForm = useForm<RefundFormValues>({
    resolver: zodResolver(refundSchema),
    defaultValues: { amount: undefined, reason: "" },
  });

  const openRefund = (payment: Payment) => {
    setRefundTarget(payment);
    refundForm.reset({ amount: payment.amount, reason: "" });
  };

  const onRefundSubmit = async (values: RefundFormValues) => {
    if (!refundTarget) return;
    try {
      await refundPayment.mutateAsync({
        id: refundTarget._id,
        payload: {
          amount: values.amount,
          reason: values.reason || undefined,
        },
      });
      toast.success("Refund processed via Stripe");
      setRefundTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Refund failed"));
    }
  };

  const stats = statsRes?.data;

  const columns: ColumnDef<Payment>[] = [
    {
      key: "tx",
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
      header: "Booking ID",
      cell: (p) => (
        <span className="font-mono text-xs text-slate-700">{p.bookingId}</span>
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
        <div className="flex items-center justify-end gap-2">
          <div className="w-32">
            <Select
              value={p.status}
              disabled={updatePaymentStatus.isPending}
              onChange={(e) => handleStatusChange(p._id, e.target.value)}
              aria-label="Change payment status"
            >
              {Object.values(PAYMENT_STATUSES).map((st) => (
                <option key={st} value={st}>
                  {st.toUpperCase()}
                </option>
              ))}
            </Select>
          </div>
          {p.status === "paid" && p.transactionId && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => openRefund(p)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Refund
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Payments"
        description="Monitor Stripe transactions across all branches and issue eligible refunds."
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
            title="Paid Payments"
            value={stats.paidPayments}
            icon={CheckCircle2}
          />
          <StatCard
            title="Total Transactions"
            value={stats.totalPayments}
            icon={CreditCard}
          />
          <StatCard
            title="Refunded Volume"
            value={formatCurrency(stats.totalRefundedAmount)}
            icon={RotateCcw}
            accentClass="bg-rose-50 text-rose-600"
          />
        </div>
      )}

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <Input
          value={bookingFilter}
          onChange={(e) => {
            setBookingFilter(e.target.value);
            setPage(1);
          }}
          placeholder="Filter by exact Booking ID..."
        />
        <Select
          value={branchId}
          onChange={(e) => {
            setBranchId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Branches</option>
          {(branchesRes?.data ?? []).map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </Select>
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

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          getRowKey={(p) => p._id}
          isLoading={isLoading}
          emptyTitle="No payment transactions found"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      <Dialog
        open={Boolean(refundTarget)}
        onOpenChange={(o) => !o && setRefundTarget(null)}
      >
        <DialogContent onClose={() => setRefundTarget(null)}>
          <DialogHeader>
            <DialogTitle>Process Stripe Refund</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={refundForm.handleSubmit(onRefundSubmit)}
            className="space-y-4"
          >
            <FormField
              label={`Refund Amount (max ${refundTarget?.amount ?? 0})`}
              error={refundForm.formState.errors.amount?.message}
            >
              <Input
                type="number"
                step="0.01"
                {...refundForm.register("amount")}
              />
            </FormField>
            <FormField label="Reason (optional)">
              <Textarea
                placeholder="Reason for refund..."
                {...refundForm.register("reason")}
              />
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRefundTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                isLoading={refundPayment.isPending}
              >
                Confirm Refund
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
