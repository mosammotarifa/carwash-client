"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { BOOKING_STATUSES } from "@/constants";
import { useMyBookings } from "@/features/bookings/bookings.hooks";
import { useCreateCheckout } from "@/features/payments/payments.hooks";
import { useDebounce } from "@/hooks/use-debounce";
import type { Booking } from "@/types";
import {
  formatCurrency,
  formatDate,
  formatTime,
  getApiErrorMessage,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function CustomerBookingsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useMyBookings({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    bookingStatus: status || undefined,
  });

  const createCheckout = useCreateCheckout();

  const handlePayNow = async (bookingId: string) => {
    try {
      const res = await createCheckout.mutateAsync({ bookingId });
      window.location.href = res.data.checkoutUrl;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to start Stripe Checkout"));
    }
  };

  const columns: ColumnDef<Booking>[] = [
    {
      key: "service",
      header: "Service & Branch",
      cell: (b) => (
        <div>
          <p className="font-semibold text-slate-900">{b.serviceName}</p>
          <p className="text-xs text-slate-500">{b.branchName}</p>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Date & Slot",
      cell: (b) => (
        <div>
          <p className="font-medium text-slate-800">
            {formatDate(b.bookingDate)}
          </p>
          <p className="text-xs text-slate-500">{formatTime(b.bookingTime)}</p>
        </div>
      ),
    },
    {
      key: "vehicle",
      header: "Vehicle",
      cell: (b) => (
        <span className="font-mono text-xs font-medium text-slate-700">
          {b.vehicleInfo?.registrationNumber || "—"}
        </span>
      ),
    },
    {
      key: "price",
      header: "Price",
      cell: (b) => (
        <span className="font-semibold text-slate-900">
          {formatCurrency(b.price)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Booking Status",
      cell: (b) => <StatusBadge status={b.bookingStatus || b.status} />,
    },
    {
      key: "payment",
      header: "Payment",
      cell: (b) => <StatusBadge status={b.paymentStatus} />,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (b) => {
        const st = b.bookingStatus || b.status;
        const canPay =
          b.paymentStatus !== "paid" &&
          st !== "cancelled" &&
          st !== "completed";
        return (
          <div className="flex justify-end gap-2">
            {canPay && (
              <Button
                size="sm"
                onClick={() => handlePayNow(b._id)}
                isLoading={createCheckout.isPending}
              >
                Pay
              </Button>
            )}
            <Link href={`/customer/bookings/${b._id}`}>
              <Button size="sm" variant="outline">
                Details
              </Button>
            </Link>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Track booking statuses, complete payments, or manage scheduled washes."
        actions={
          <Link href="/customer/bookings/new">
            <Button>
              <Plus className="h-4 w-4" />
              New Booking
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by service or branch..."
            className="pl-9"
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            {Object.values(BOOKING_STATUSES).map((st) => (
              <option key={st} value={st}>
                {st.replace("_", " ").toUpperCase()}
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
          getRowKey={(b) => b._id}
          isLoading={isLoading}
          emptyTitle="No bookings found"
          emptyDescription="Your car wash appointments will appear here."
          emptyAction={
            <Link href="/customer/bookings/new">
              <Button>Book a Car Wash</Button>
            </Link>
          }
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
