"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { BOOKING_STATUSES } from "@/constants";
import { useBranchBookings } from "@/features/bookings/bookings.hooks";
import { useDebounce } from "@/hooks/use-debounce";
import type { Booking } from "@/types";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function BranchBookingsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useBranchBookings({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    bookingStatus: status || undefined,
  });

  const columns: ColumnDef<Booking>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (b) => (
        <div>
          <p className="font-semibold text-slate-900">{b.customerName}</p>
          <p className="text-xs text-slate-500">{b.phone}</p>
        </div>
      ),
    },
    {
      key: "service",
      header: "Service & Vehicle",
      cell: (b) => (
        <div>
          <p className="font-medium text-slate-800">{b.serviceName}</p>
          <p className="font-mono text-xs text-slate-500">
            {b.vehicleInfo?.registrationNumber}
          </p>
        </div>
      ),
    },
    {
      key: "slot",
      header: "Schedule",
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
      key: "price",
      header: "Amount",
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
      header: "Manage",
      className: "text-right",
      cell: (b) => (
        <Link href={`/branch/bookings/${b._id}`}>
          <Button size="sm" variant="outline">
            Manage
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branch Bookings"
        description="Search, filter, and update statuses for incoming branch appointments."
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
            placeholder="Search by customer or service..."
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
          emptyTitle="No branch bookings found"
          emptyDescription="Bookings scheduled at your branch will appear here."
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
