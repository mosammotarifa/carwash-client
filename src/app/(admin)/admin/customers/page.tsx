"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { ROLES, type UserRole } from "@/constants";
import {
  useToggleUserStatus,
  useUsersList,
} from "@/features/customers/customers.hooks";
import { useDebounce } from "@/hooks/use-debounce";
import type { AuthUser } from "@/types";
import { formatDateTime, getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminCustomersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<string>(ROLES.CUSTOMER);
  const [isActive, setIsActive] = useState<string>("");
  const [selectedUser, setSelectedUser] = useState<AuthUser | null>(null);
  const [toggleTarget, setToggleTarget] = useState<AuthUser | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useUsersList({
    page,
    limit: 10,
    role: (role || undefined) as UserRole | undefined,
    isActive: (isActive || undefined) as "true" | "false" | undefined,
    search: debouncedSearch || undefined,
  });

  const toggleStatus = useToggleUserStatus();

  const handleConfirmToggle = async () => {
    if (!toggleTarget) return;
    try {
      await toggleStatus.mutateAsync({
        id: toggleTarget.userId,
        isActive: toggleTarget.isActive === false,
      });
      toast.success(
        `Account ${toggleTarget.isActive === false ? "activated" : "deactivated"}`,
      );
      setToggleTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update account status"));
    }
  };

  const columns: ColumnDef<AuthUser>[] = [
    {
      key: "name",
      header: "User",
      cell: (u) => (
        <div>
          <p className="font-semibold text-slate-900">{u.name}</p>
          <p className="text-xs text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      cell: (u) => <span className="text-xs">{u.phone || "—"}</span>,
    },
    {
      key: "role",
      header: "Role",
      cell: (u) => <Badge className="capitalize">{u.role}</Badge>,
    },
    {
      key: "status",
      header: "Account Status",
      cell: (u) => (
        <StatusBadge status={u.isActive !== false ? "active" : "inactive"} />
      ),
    },
    {
      key: "created",
      header: "Joined",
      cell: (u) => (
        <span className="text-xs text-slate-500">
          {formatDateTime(u.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (u) => (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSelectedUser(u)}
          >
            Details
          </Button>
          <Button
            size="sm"
            variant={u.isActive !== false ? "destructive" : "default"}
            onClick={() => setToggleTarget(u)}
          >
            {u.isActive !== false ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer & User Management"
        description="Search platform accounts, inspect details, and activate or deactivate access."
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
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </div>
        <Select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Roles</option>
          <option value="customer">Customers</option>
          <option value="branch">Branch Accounts</option>
          <option value="admin">Admins</option>
        </Select>
        <Select
          value={isActive}
          onChange={(e) => {
            setIsActive(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Deactivated Only</option>
        </Select>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          getRowKey={(u) => u.userId}
          isLoading={isLoading}
          emptyTitle="No users found"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      <Dialog
        open={Boolean(selectedUser)}
        onOpenChange={(o) => !o && setSelectedUser(null)}
      >
        <DialogContent onClose={() => setSelectedUser(null)}>
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">User ID</span>
                <span className="font-mono text-xs">{selectedUser.userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Name</span>
                <span className="font-semibold">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email</span>
                <span>{selectedUser.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone</span>
                <span>{selectedUser.phone || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Role</span>
                <Badge className="capitalize">{selectedUser.role}</Badge>
              </div>
              {selectedUser.branchId && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Branch ID</span>
                  <span className="font-mono text-xs">
                    {selectedUser.branchId}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <StatusBadge
                  status={
                    selectedUser.isActive !== false ? "active" : "inactive"
                  }
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onOpenChange={(o) => !o && setToggleTarget(null)}
        title={
          toggleTarget?.isActive !== false
            ? "Deactivate Account"
            : "Activate Account"
        }
        description={`Are you sure you want to ${
          toggleTarget?.isActive !== false ? "deactivate" : "activate"
        } ${toggleTarget?.name}?`}
        confirmLabel={
          toggleTarget?.isActive !== false ? "Deactivate" : "Activate"
        }
        variant={toggleTarget?.isActive !== false ? "destructive" : "default"}
        isLoading={toggleStatus.isPending}
        onConfirm={handleConfirmToggle}
      />
    </div>
  );
}
