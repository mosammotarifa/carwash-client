"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Search, Trash2 } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/constants";
import {
  useDeleteService,
  useServices,
  useUpdateService,
  useUpdateServiceStatus,
} from "@/features/services/services.hooks";
import { ServiceFormDialog } from "@/features/services/components/service-form-dialog";
import { useDebounce } from "@/hooks/use-debounce";
import type { ServiceFormValues } from "@/validators";
import type { Service } from "@/types";
import {
  formatCurrency,
  formatDuration,
  getApiErrorMessage,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { SafeImage } from "@/components/shared/safe-image";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function AdminServicesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, refetch } = useServices({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
    category: category || undefined,
    includeInactive: "true",
  });

  const updateService = useUpdateService();
  const updateStatus = useUpdateServiceStatus();
  const deleteService = useDeleteService();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const openEdit = (svc: Service) => {
    setEditing(svc);
    setModalOpen(true);
  };

  const onSubmitValues = async (values: ServiceFormValues) => {
    if (!editing) return;
    try {
      const payload = {
        name: values.name,
        slug: values.slug || undefined,
        description: values.description,
        price: values.price,
        duration: values.duration,
        category: values.category,
        image: values.image || undefined,
        isActive: values.isActive,
      };

      await updateService.mutateAsync({
        id: editing._id,
        payload,
      });

      toast.success("Service updated");
      setModalOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update service"));
    }
  };

  const handleToggle = async (svc: Service) => {
    try {
      await updateStatus.mutateAsync({
        id: svc._id,
        isActive: svc.isActive === false,
      });
      toast.success(
        `${svc.name} ${svc.isActive === false ? "activated" : "deactivated"}`,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to update status"));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteService.mutateAsync(deleteTarget._id);
      toast.success("Service deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete service"));
    }
  };

  const servicesList = data?.data ?? [];
  const existingCategories = Array.from(
    new Set([
      ...SERVICE_CATEGORIES,
      ...servicesList.map((s) => s.category).filter(Boolean),
    ]),
  );

  const columns: ColumnDef<Service>[] = [
    {
      key: "name",
      header: "Service",
      cell: (s) => (
        <div className="flex items-center gap-3">
          <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200">
            <SafeImage
              src={s.image}
              alt={s.name}
              category={s.category}
              className="h-full w-full"
            />
          </div>
          <div>
            <p className="font-semibold text-slate-900">{s.name}</p>
            <p className="text-xs text-slate-500">
              {s.category}
              {s.slug ? ` • /${s.slug}` : ""}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "Base Price",
      cell: (s) => (
        <span className="font-semibold text-slate-900">
          {formatCurrency(s.price)}
        </span>
      ),
    },
    {
      key: "duration",
      header: "Duration",
      cell: (s) => <span>{formatDuration(s.duration)}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (s) => (
        <StatusBadge status={s.isActive !== false ? "active" : "inactive"} />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (s) => (
        <div className="flex justify-end gap-1.5">
          <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleToggle(s)}>
            {s.isActive !== false ? "Disable" : "Enable"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteTarget(s)}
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
        title="Global Services & Categories"
        description="Manage existing car wash packages, pricing, imagery, status, and branch assignments."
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
            placeholder="Search global services..."
            className="pl-9"
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Categories</option>
            {existingCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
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
          data={servicesList}
          getRowKey={(s) => s._id}
          isLoading={isLoading}
          emptyTitle="No global services found"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      <ServiceFormDialog
        key={editing?._id ?? "closed"}
        open={modalOpen}
        onOpenChange={(nextOpen) => {
          setModalOpen(nextOpen);
          if (!nextOpen) setEditing(null);
        }}
        editing={editing}
        existingCategories={existingCategories}
        isSubmitting={updateService.isPending}
        onSubmitValues={onSubmitValues}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Service"
        description={`Permanently delete ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        isLoading={deleteService.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
