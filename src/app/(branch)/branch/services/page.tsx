"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { useServices } from "@/features/services/services.hooks";
import {
  useBranchServices,
  useRemoveBranchService,
  useUpdateBranchService,
  useUpsertBranchService,
} from "@/features/branches/branches.hooks";
import { branchServiceSchema, type BranchServiceFormValues } from "@/validators";
import type { BranchService } from "@/types";
import {
  formatCurrency,
  formatDuration,
  getApiErrorMessage,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormField } from "@/components/forms/form-field";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function BranchServicesPage() {
  const { user } = useAuth();
  const branchId = user?.branchId || "";

  const { data: globalRes } = useServices({ limit: 100 });
  const { data: branchServicesRes, isLoading, isError, refetch } =
    useBranchServices(branchId, true);

  const upsertService = useUpsertBranchService(branchId);
  const updateService = useUpdateBranchService(branchId);
  const removeService = useRemoveBranchService(branchId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BranchService | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BranchService | null>(null);

  const form = useForm<BranchServiceFormValues>({
    resolver: zodResolver(branchServiceSchema),
    defaultValues: {
      serviceId: "",
      price: 300,
      duration: 30,
      isAvailable: true,
    },
  });

  if (!branchId) {
    return (
      <EmptyState
        title="Branch not assigned"
        description="Your account must be linked to a branch before managing services."
      />
    );
  }

  const globalServices = globalRes?.data ?? [];
  const branchServices = branchServicesRes?.data ?? [];

  const openAdd = () => {
    setEditing(null);
    const firstGlobal = globalServices[0];
    form.reset({
      serviceId: firstGlobal?._id || "",
      price: firstGlobal?.price ?? 300,
      duration: firstGlobal?.duration ?? 30,
      isAvailable: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (bs: BranchService) => {
    setEditing(bs);
    form.reset({
      serviceId: bs.serviceId,
      price: bs.price,
      duration: bs.duration ?? 30,
      isAvailable: bs.isAvailable,
    });
    setDialogOpen(true);
  };

  const onGlobalSelectChange = (serviceId: string) => {
    form.setValue("serviceId", serviceId);
    const matched = globalServices.find((g) => g._id === serviceId);
    if (matched) {
      form.setValue("price", matched.price);
      form.setValue("duration", matched.duration);
    }
  };

  const onSubmit = async (values: BranchServiceFormValues) => {
    try {
      if (editing) {
        await updateService.mutateAsync({
          serviceId: editing.serviceId,
          payload: {
            price: values.price,
            duration: values.duration,
            isAvailable: values.isAvailable,
          },
        });
        toast.success("Branch service updated");
      } else {
        await upsertService.mutateAsync(values);
        toast.success("Service enabled for your branch");
      }
      setDialogOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save branch service"));
    }
  };

  const toggleAvailability = async (bs: BranchService) => {
    try {
      await updateService.mutateAsync({
        serviceId: bs.serviceId,
        payload: { isAvailable: !bs.isAvailable },
      });
      toast.success(
        `${bs.name} ${!bs.isAvailable ? "enabled" : "disabled"}`,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to toggle service"));
    }
  };

  const confirmRemove = async () => {
    if (!deleteTarget) return;
    try {
      await removeService.mutateAsync(deleteTarget.serviceId);
      toast.success("Service removed from branch");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to remove service"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branch Services & Pricing"
        description="Enable global car wash packages for your branch and customize branch-specific prices."
        actions={
          <Button onClick={openAdd} disabled={globalServices.length === 0}>
            <Plus className="h-4 w-4" />
            Add / Enable Service
          </Button>
        }
      />

      {isLoading ? (
        <LoadingSpinner label="Loading branch services..." />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : branchServices.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No services enabled yet"
          description="Enable services from the platform catalog so customers can book them at your branch."
          action={<Button onClick={openAdd}>Enable First Service</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branchServices.map((bs) => (
            <Card key={bs._id}>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      {bs.category || "General"}
                    </p>
                    <h3 className="text-base font-semibold text-slate-900">
                      {bs.name}
                    </h3>
                  </div>
                  <StatusBadge
                    status={bs.isAvailable ? "active" : "inactive"}
                  />
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">
                  {bs.description}
                </p>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="text-slate-400">Branch Price</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {formatCurrency(bs.price)}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Base: {formatCurrency(bs.basePrice)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Duration</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-800">
                      {formatDuration(bs.duration)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleAvailability(bs)}
                  >
                    {bs.isAvailable ? "Disable" : "Enable"}
                  </Button>
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEdit(bs)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-rose-600 hover:bg-rose-50"
                      onClick={() => setDeleteTarget(bs)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent onClose={() => setDialogOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${editing.name}` : "Enable Branch Service"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!editing && (
              <FormField
                label="Global Service"
                error={form.formState.errors.serviceId?.message}
                required
              >
                <Select
                  value={form.watch("serviceId")}
                  onChange={(e) => onGlobalSelectChange(e.target.value)}
                >
                  <option value="">Choose a service...</option>
                  {globalServices.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.name} (Base: {formatCurrency(g.price)})
                    </option>
                  ))}
                </Select>
              </FormField>
            )}

            <div className="grid grid-cols-2 gap-3">
              <FormField
                label="Branch Price"
                error={form.formState.errors.price?.message}
                required
              >
                <Input
                  type="number"
                  step="0.01"
                  {...form.register("price")}
                />
              </FormField>
              <FormField
                label="Duration (minutes)"
                error={form.formState.errors.duration?.message}
                required
              >
                <Input type="number" {...form.register("duration")} />
              </FormField>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.watch("isAvailable")}
                onChange={(e) =>
                  form.setValue("isAvailable", e.target.checked)
                }
                className="h-4 w-4 rounded border-slate-300 text-sky-600"
              />
              Available for customer booking
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                isLoading={upsertService.isPending || updateService.isPending}
              >
                Save Service
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Remove Service from Branch"
        description={`Remove ${deleteTarget?.name} from your branch offerings?`}
        confirmLabel="Remove"
        isLoading={removeService.isPending}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
