"use client";

import { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Clock, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/constants";
import { useAuth } from "@/providers/auth-provider";
import { serviceKeys } from "@/features/services/services.hooks";
import {
  useBranchServices,
  useRemoveBranchService,
  useUpdateBranchService,
  useUpsertBranchService,
} from "@/features/branches/branches.hooks";
import { BranchServiceFormDialog } from "@/features/branches/components/branch-service-form-dialog";
import type { BranchServiceFormValues } from "@/validators";
import type { BranchService } from "@/types";
import {
  formatCurrency,
  formatDuration,
  getApiErrorMessage,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { SafeImage } from "@/components/shared/safe-image";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function BranchServicesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const branchId = user?.branchId || "";

  const { data: branchServicesRes, isLoading, isError, refetch } =
    useBranchServices(branchId, true);

  const upsertService = useUpsertBranchService(branchId);
  const updateService = useUpdateBranchService(branchId);
  const removeService = useRemoveBranchService(branchId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BranchService | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BranchService | null>(null);
  const [permissionNote, setPermissionNote] = useState<string | null>(null);

  if (!branchId) {
    return (
      <EmptyState
        title="Branch profile not set up yet"
        description="Create your branch profile before creating and pricing services."
        action={
          <Link href="/branch/profile">
            <Button>Create Branch Profile</Button>
          </Link>
        }
      />
    );
  }

  const branchServices = branchServicesRes?.data ?? [];
  const existingCategories = Array.from(
    new Set([
      ...SERVICE_CATEGORIES,
      ...branchServices.map((s) => s.category || "").filter(Boolean),
    ]),
  );

  const openAdd = () => {
    setEditing(null);
    setPermissionNote(null);
    setDialogOpen(true);
  };

  const openEdit = (bs: BranchService) => {
    setEditing(bs);
    setPermissionNote(null);
    setDialogOpen(true);
  };

  const onSubmitValues = async (values: BranchServiceFormValues) => {
    setPermissionNote(null);
    try {
      if (editing) {
        await updateService.mutateAsync({
          serviceId: editing.serviceId,
          payload: {
            name: values.name,
            slug: values.slug || undefined,
            category: values.category,
            description: values.description,
            image: values.image || "",
            price: values.price,
            duration: values.duration,
            isAvailable: values.isAvailable,
          },
        });
        await queryClient.invalidateQueries({ queryKey: serviceKeys.all });
        toast.success("Branch service updated");
        setDialogOpen(false);
        setEditing(null);
        return;
      }

      await upsertService.mutateAsync({
        name: values.name,
        slug: values.slug || undefined,
        category: values.category,
        description: values.description,
        image: values.image || "",
        price: values.price,
        duration: values.duration,
        isAvailable: values.isAvailable,
      });

      await queryClient.invalidateQueries({ queryKey: serviceKeys.all });
      toast.success("Service created and added to your branch!");
      setDialogOpen(false);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        setPermissionNote(
          "Your account does not have permission for this branch service action.",
        );
      }
      toast.error(getApiErrorMessage(error, "Failed to save branch service"));
    }
  };

  const toggleAvailability = async (bs: BranchService) => {
    try {
      await updateService.mutateAsync({
        serviceId: bs.serviceId,
        payload: { isAvailable: !bs.isAvailable },
      });
      await queryClient.invalidateQueries({ queryKey: serviceKeys.all });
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
      await queryClient.invalidateQueries({ queryKey: serviceKeys.all });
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
        description="Create services and manage your branch pricing, duration, and availability."
        actions={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Create Service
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
          title="No services created yet"
          description="Create your first car wash service so customers can book at your branch."
          action={<Button onClick={openAdd}>Create First Service</Button>}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {branchServices.map((bs) => (
            <Card key={bs._id} className="flex flex-col overflow-hidden">
              <div className="relative h-40 w-full bg-slate-900">
                <SafeImage
                  src={bs.image}
                  alt={bs.name}
                  category={bs.category}
                  className="h-full w-full"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/25" />
                <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                  <Badge className="bg-white/95 text-slate-900">
                    {bs.category || "Service"}
                  </Badge>
                  <StatusBadge
                    status={bs.isAvailable ? "active" : "inactive"}
                  />
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/60 px-2.5 py-0.5 text-xs backdrop-blur-xs">
                    <Clock className="h-3 w-3 text-sky-400" />
                    {formatDuration(bs.duration)}
                  </span>
                  <span className="rounded-full bg-sky-600 px-3 py-0.5 text-xs font-bold shadow-xs">
                    {formatCurrency(bs.price)}
                  </span>
                </div>
              </div>

              <CardContent className="flex flex-1 flex-col justify-between p-5 space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-900">
                    {bs.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 line-clamp-2">
                    {bs.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                    <div>
                      <p className="text-slate-400">Branch Price</p>
                      <p className="text-base font-bold text-slate-900">
                        {formatCurrency(bs.price)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400">Global Base</p>
                      <p className="font-semibold text-slate-600">
                        {formatCurrency(bs.basePrice)}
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
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <BranchServiceFormDialog
        key={editing?._id ?? "new"}
        open={dialogOpen}
        onOpenChange={(nextOpen) => {
          setDialogOpen(nextOpen);
          if (!nextOpen) setEditing(null);
        }}
        editing={editing}
        existingCategories={existingCategories}
        isSubmitting={upsertService.isPending || updateService.isPending}
        permissionNote={permissionNote}
        onClearPermissionNote={() => setPermissionNote(null)}
        onSubmitValues={onSubmitValues}
      />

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
