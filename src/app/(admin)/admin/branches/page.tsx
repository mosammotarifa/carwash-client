"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Search, Trash2, UserPlus } from "lucide-react";
import {
  useBranches,
  useCreateBranch,
  useDeleteBranch,
  useUpdateBranchStatus,
} from "@/features/branches/branches.hooks";
import { useCreateBranchAccount } from "@/features/auth/auth.hooks";
import { useDebounce } from "@/hooks/use-debounce";
import {
  branchSchema,
  type BranchFormValues,
  createBranchAccountSchema,
  type CreateBranchAccountFormValues,
} from "@/validators";
import type { Branch } from "@/types";
import { getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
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

  const createBranch = useCreateBranch();
  const updateStatus = useUpdateBranchStatus();
  const deleteBranch = useDeleteBranch();
  const createBranchAccount = useCreateBranchAccount();

  const [createOpen, setCreateOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null);

  const branchForm = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      area: "",
      postalCode: "",
      longitude: 90.4125,
      latitude: 23.8103,
      ownerName: "",
      userId: "",
    },
  });

  const accountForm = useForm<CreateBranchAccountFormValues>({
    resolver: zodResolver(createBranchAccountSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      branchId: "",
    },
  });

  const onCreateBranch = async (values: BranchFormValues) => {
    try {
      await createBranch.mutateAsync({
        name: values.name,
        slug: values.slug || undefined,
        description: values.description || undefined,
        phone: values.phone,
        email: values.email,
        address: values.address,
        city: values.city,
        area: values.area,
        postalCode: values.postalCode || undefined,
        ownerName: values.ownerName || undefined,
        userId: values.userId || undefined,
        location: {
          coordinates: [values.longitude, values.latitude],
        },
      });
      toast.success("Branch created successfully");
      setCreateOpen(false);
      branchForm.reset();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to create branch"));
    }
  };

  const onCreateBranchAccount = async (
    values: CreateBranchAccountFormValues,
  ) => {
    try {
      await createBranchAccount.mutateAsync({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone || undefined,
        branchId: values.branchId || undefined,
      });
      toast.success("Branch manager account created");
      setAccountOpen(false);
      accountForm.reset();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Failed to create branch account"),
      );
    }
  };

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
          {b.averageRating ? `${b.averageRating.toFixed(1)} (${b.totalReviews ?? 0})` : "No reviews"}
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
        description="Create physical car wash branches, provision branch accounts, and control branch availability."
        actions={
          <>
            <Button variant="outline" onClick={() => setAccountOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Create Branch Account
            </Button>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create Branch
            </Button>
          </>
        }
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
          emptyTitle="No branches created yet"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      {/* Create Branch Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          className="max-w-2xl"
          onClose={() => setCreateOpen(false)}
        >
          <DialogHeader>
            <DialogTitle>Create New Branch</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={branchForm.handleSubmit(onCreateBranch)}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                label="Branch Name"
                error={branchForm.formState.errors.name?.message}
                required
              >
                <Input
                  placeholder="SparkWash Banani"
                  {...branchForm.register("name")}
                />
              </FormField>
              <FormField
                label="Owner Name"
                error={branchForm.formState.errors.ownerName?.message}
              >
                <Input
                  placeholder="Kamrul Hasan"
                  {...branchForm.register("ownerName")}
                />
              </FormField>
              <FormField
                label="Phone"
                error={branchForm.formState.errors.phone?.message}
                required
              >
                <Input
                  placeholder="01712345678"
                  {...branchForm.register("phone")}
                />
              </FormField>
              <FormField
                label="Email"
                error={branchForm.formState.errors.email?.message}
                required
              >
                <Input
                  type="email"
                  placeholder="banani@sparkwash.app"
                  {...branchForm.register("email")}
                />
              </FormField>
              <FormField
                label="Address"
                className="sm:col-span-2"
                error={branchForm.formState.errors.address?.message}
                required
              >
                <Input
                  placeholder="Road 11, Block F, Banani"
                  {...branchForm.register("address")}
                />
              </FormField>
              <FormField
                label="City"
                error={branchForm.formState.errors.city?.message}
                required
              >
                <Input placeholder="Dhaka" {...branchForm.register("city")} />
              </FormField>
              <FormField
                label="Area"
                error={branchForm.formState.errors.area?.message}
                required
              >
                <Input placeholder="Banani" {...branchForm.register("area")} />
              </FormField>
              <FormField
                label="Longitude"
                error={branchForm.formState.errors.longitude?.message}
                required
              >
                <Input
                  type="number"
                  step="any"
                  {...branchForm.register("longitude")}
                />
              </FormField>
              <FormField
                label="Latitude"
                error={branchForm.formState.errors.latitude?.message}
                required
              >
                <Input
                  type="number"
                  step="any"
                  {...branchForm.register("latitude")}
                />
              </FormField>
              <FormField
                label="Description"
                className="sm:col-span-2"
              >
                <Textarea {...branchForm.register("description")} />
              </FormField>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={createBranch.isPending}>
                Create Branch
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create Branch Account Modal */}
      <Dialog open={accountOpen} onOpenChange={setAccountOpen}>
        <DialogContent onClose={() => setAccountOpen(false)}>
          <DialogHeader>
            <DialogTitle>Create Branch Login Account</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={accountForm.handleSubmit(onCreateBranchAccount)}
            className="space-y-4"
          >
            <FormField
              label="Account Name"
              error={accountForm.formState.errors.name?.message}
              required
            >
              <Input
                placeholder="Banani Branch Manager"
                {...accountForm.register("name")}
              />
            </FormField>
            <FormField
              label="Email"
              error={accountForm.formState.errors.email?.message}
              required
            >
              <Input
                type="email"
                placeholder="manager@banani.app"
                {...accountForm.register("email")}
              />
            </FormField>
            <FormField
              label="Password"
              error={accountForm.formState.errors.password?.message}
              required
            >
              <Input
                type="password"
                placeholder="At least 6 characters"
                {...accountForm.register("password")}
              />
            </FormField>
            <FormField label="Assign to Branch">
              <Select {...accountForm.register("branchId")}>
                <option value="">Unassigned (link later)</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name} ({b.area})
                  </option>
                ))}
              </Select>
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAccountOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={createBranchAccount.isPending}>
                Create Account
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
