"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/constants";
import {
  useCreateService,
  useDeleteService,
  useServices,
  useUpdateService,
  useUpdateServiceStatus,
} from "@/features/services/services.hooks";
import { useDebounce } from "@/hooks/use-debounce";
import { serviceSchema, type ServiceFormValues } from "@/validators";
import type { Service } from "@/types";
import {
  formatCurrency,
  formatDuration,
  getApiErrorMessage,
} from "@/lib/utils";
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

  const createService = useCreateService();
  const updateService = useUpdateService();
  const updateStatus = useUpdateServiceStatus();
  const deleteService = useDeleteService();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 300,
      duration: 30,
      category: "Exterior",
      image: "",
      isActive: true,
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      name: "",
      description: "",
      price: 300,
      duration: 30,
      category: "Exterior",
      image: "",
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (svc: Service) => {
    setEditing(svc);
    form.reset({
      name: svc.name,
      description: svc.description,
      price: svc.price,
      duration: svc.duration,
      category: svc.category,
      image: svc.image || "",
      isActive: svc.isActive !== false,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ServiceFormValues) => {
    try {
      const payload = {
        ...values,
        image: values.image || undefined,
      };
      if (editing) {
        await updateService.mutateAsync({ id: editing._id, payload });
        toast.success("Service updated");
      } else {
        await createService.mutateAsync(payload);
        toast.success("Global service created");
      }
      setModalOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save service"));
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

  const columns: ColumnDef<Service>[] = [
    {
      key: "name",
      header: "Service",
      cell: (s) => (
        <div>
          <p className="font-semibold text-slate-900">{s.name}</p>
          <p className="text-xs text-slate-500">{s.category}</p>
        </div>
      ),
    },
    {
      key: "price",
      header: "Base Price",
      cell: (s) => (
        <span className="font-semibold">{formatCurrency(s.price)}</span>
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
        description="Define master car wash packages that branches can enable and customize."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Create Service
          </Button>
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
            {SERVICE_CATEGORIES.map((cat) => (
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
          data={data?.data ?? []}
          getRowKey={(s) => s._id}
          isLoading={isLoading}
          emptyTitle="No global services found"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent onClose={() => setModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Global Service" : "Create Global Service"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              label="Service Name"
              error={form.formState.errors.name?.message}
              required
            >
              <Input {...form.register("name")} />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                label="Category"
                error={form.formState.errors.category?.message}
                required
              >
                <Select {...form.register("category")}>
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField
                label="Base Price"
                error={form.formState.errors.price?.message}
                required
              >
                <Input
                  type="number"
                  step="0.01"
                  {...form.register("price")}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                label="Duration (minutes)"
                error={form.formState.errors.duration?.message}
                required
              >
                <Input type="number" {...form.register("duration")} />
              </FormField>
              <FormField label="Image URL">
                <Input placeholder="https://..." {...form.register("image")} />
              </FormField>
            </div>

            <FormField
              label="Description"
              error={form.formState.errors.description?.message}
              required
            >
              <Textarea {...form.register("description")} />
            </FormField>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                isLoading={createService.isPending || updateService.isPending}
              >
                {editing ? "Save Changes" : "Create Service"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
