"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Search, Trash2 } from "lucide-react";
import {
  useBranches,
  useDeleteBranch,
  useUpdateBranchStatus,
} from "@/features/branches/branches.hooks";
import { useDebounce } from "@/hooks/use-debounce";
import type { Branch } from "@/types";
import { getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminBranchesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useBranches({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    includeInactive: "true",
  });

  const updateStatus = useUpdateBranchStatus();
  const deleteBranch = useDeleteBranch();

  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null);

  const handleToggleStatus = async (branch: Branch) => {
    try {
      await updateStatus.mutateAsync({
        id: branch._id,
        isActive: branch.isActive === false,
      });
      toast.success(
        `${branch.name} ${branch.isActive === false ? "activated" : "deactivated"}`,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update branch status"));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBranch.mutateAsync(deleteTarget._id);
      toast.success("Branch deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete branch"));
    }
  };

  const branches = data?.data ?? [];

  const columns: ColumnDef<Branch>[] = [
    {
      key: "name",
      header: "Branch",
      cell: (b) => (
        <div>
          <p className="font-semibold text-slate-900">{b.name}</p>
          <p className="text-xs text-slate-500">
            {b.area}, {b.city}
          </p>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      cell: (b) => (
        <div className="text-xs">
          <p>{b.phone}</p>
          <p className="text-slate-500">{b.email}</p>
        </div>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      cell: (b) => (
        <span className="text-xs font-medium text-slate-700">
          {b.averageRating
            ? `${b.averageRating.toFixed(1)} (${b.totalReviews ?? 0})`
            : "No reviews"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (b) => (
        <StatusBadge status={b.isActive !== false ? "active" : "inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (b) => (
        <div className="flex justify-end gap-1.5">
          <Link href={`/admin/branches/${b._id}`}>
            <Button size="sm" variant="outline">
              Manage
            </Button>
          </Link>
          <Button
            size="sm"
            variant={b.isActive !== false ? "outline" : "default"}
            onClick={() => handleToggleStatus(b)}
          >
            {b.isActive !== false ? "Deactivate" : "Activate"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteTarget(b)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branch Management"
        description="Inspect registered branches, update details, control availability, or remove branches."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search branches by name, city, or area..."
            className="pl-9"
          />
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={branches}
          getRowKey={(b) => b._id}
          isLoading={isLoading}
          emptyTitle="No branches registered yet"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Branch"
        description={`Delete ${deleteTarget?.name}? This also removes its branch services and availability configuration.`}
        confirmLabel="Delete Branch"
        isLoading={deleteBranch.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
