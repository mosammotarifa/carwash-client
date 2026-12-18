"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { BOOKING_STATUSES } from "@/constants";
import { useAllBookings } from "@/features/bookings/bookings.hooks";
import { useBranches } from "@/features/branches/branches.hooks";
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

export default function AdminBookingsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [branchId, setBranchId] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data: branchesRes } = useBranches({
    limit: 100,
    includeInactive: "true",
  });

  const { data, isLoading, isError, refetch } = useAllBookings({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    branchId: branchId || undefined,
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
      key: "branch",
      header: "Branch & Service",
      cell: (b) => (
        <div>
          <p className="font-medium text-slate-800">{b.serviceName}</p>
          <p className="text-xs text-slate-500">{b.branchName}</p>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Date & Time",
      cell: (b) => (
        <div>
          <p className="font-medium">{formatDate(b.bookingDate)}</p>
          <p className="text-xs text-slate-500">{formatTime(b.bookingTime)}</p>
        </div>
      ),
    },
    {
      key: "price",
      header: "Amount",
      cell: (b) => (
        <span className="font-semibold">{formatCurrency(b.price)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (b) => <StatusBadge status={b.bookingStatus || b.status} />,
    },
    {
      key: "payment",
      header: "Payment",
      cell: (b) => <StatusBadge status={b.paymentStatus} />,
    },
    {
      key: "actions",
      header: "Details",
      className: "text-right",
      cell: (b) => (
        <Link href={`/admin/bookings/${b._id}`}>
          <Button size="sm" variant="outline">
            Inspect
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Bookings"
        description="Inspect and manage bookings across every branch on the platform."
      />

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search customer, service, or branch..."
            className="pl-9"
          />
        </div>
        <Select
          value={branchId}
          onChange={(e) => {
            setBranchId(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Branches</option>
          {(branchesRes?.data ?? []).map((br) => (
            <option key={br._id} value={br._id}>
              {br.name}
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
          {Object.values(BOOKING_STATUSES).map((st) => (
            <option key={st} value={st}>
              {st.replace("_", " ").toUpperCase()}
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
          getRowKey={(b) => b._id}
          isLoading={isLoading}
          emptyTitle="No bookings found"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
