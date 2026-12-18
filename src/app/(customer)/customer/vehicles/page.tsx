"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Car, Pencil, Plus, Trash2 } from "lucide-react";
import {
  useCreateVehicle,
  useDeleteVehicle,
  useMyVehicles,
  useUpdateVehicle,
} from "@/features/vehicles/vehicles.hooks";
import { vehicleSchema, type VehicleFormValues } from "@/validators";
import type { Vehicle } from "@/types";
import { getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { FormField } from "@/components/forms/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function CustomerVehiclesPage() {
  const { data, isLoading, isError, refetch } = useMyVehicles();
  const createVehicle = useCreateVehicle();
  const updateVehicle = useUpdateVehicle();
  const deleteVehicle = useDeleteVehicle();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      vehicleName: "",
      brand: "",
      model: "",
      year: undefined,
      color: "",
      registrationNumber: "",
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      vehicleName: "",
      brand: "",
      model: "",
      year: undefined,
      color: "",
      registrationNumber: "",
    });
    setModalOpen(true);
  };

  const openEdit = (vehicle: Vehicle) => {
    setEditing(vehicle);
    form.reset({
      vehicleName: vehicle.vehicleName,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      color: vehicle.color || "",
      registrationNumber: vehicle.registrationNumber,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: VehicleFormValues) => {
    try {
      if (editing) {
        await updateVehicle.mutateAsync({ id: editing._id, payload: values });
        toast.success("Vehicle updated successfully");
      } else {
        await createVehicle.mutateAsync(values);
        toast.success("Vehicle added successfully");
      }
      setModalOpen(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save vehicle"));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteVehicle.mutateAsync(deleteTarget._id);
      toast.success("Vehicle removed");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete vehicle"));
    }
  };

  const vehicles = data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Vehicles"
        description="Save your vehicles for faster car wash appointment booking."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Vehicle
          </Button>
        }
      />

      {isLoading ? (
        <LoadingSpinner label="Loading vehicles..." />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles registered"
          description="Add your car, SUV, or motorcycle to quickly select it when booking."
          action={<Button onClick={openCreate}>Add Your First Vehicle</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <Card key={vehicle._id}>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Car className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {vehicle.vehicleName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {vehicle.brand} {vehicle.model}
                        {vehicle.year ? ` (${vehicle.year})` : ""}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="text-slate-400">Plate Number</p>
                    <p className="mt-0.5 font-mono font-semibold text-slate-800">
                      {vehicle.registrationNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Color</p>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {vehicle.color || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(vehicle)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    onClick={() => setDeleteTarget(vehicle)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent onClose={() => setModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Vehicle" : "Register Vehicle"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              label="Vehicle nickname"
              error={form.formState.errors.vehicleName?.message}
              required
            >
              <Input
                placeholder="e.g., Daily Sedan"
                {...form.register("vehicleName")}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                label="Brand"
                error={form.formState.errors.brand?.message}
                required
              >
                <Input placeholder="Toyota" {...form.register("brand")} />
              </FormField>
              <FormField
                label="Model"
                error={form.formState.errors.model?.message}
                required
              >
                <Input placeholder="Corolla" {...form.register("model")} />
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField
                label="Year"
                error={form.formState.errors.year?.message}
              >
                <Input
                  type="number"
                  placeholder="2022"
                  {...form.register("year")}
                />
              </FormField>
              <FormField
                label="Color"
                error={form.formState.errors.color?.message}
              >
                <Input placeholder="Pearl White" {...form.register("color")} />
              </FormField>
            </div>

            <FormField
              label="Registration / Plate Number"
              error={form.formState.errors.registrationNumber?.message}
              required
            >
              <Input
                placeholder="DHA-11-2233"
                {...form.register("registrationNumber")}
              />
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
                isLoading={createVehicle.isPending || updateVehicle.isPending}
              >
                {editing ? "Update Vehicle" : "Add Vehicle"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Vehicle"
        description={`Are you sure you want to remove ${deleteTarget?.vehicleName}?`}
        confirmLabel="Delete"
        isLoading={deleteVehicle.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
