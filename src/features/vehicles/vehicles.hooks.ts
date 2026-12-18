import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vehiclesApi } from "./vehicles.api";
import type { UpdateVehiclePayload, VehiclePayload } from "@/types";

export const vehicleKeys = {
  all: ["vehicles"] as const,
  my: () => [...vehicleKeys.all, "my"] as const,
};

export function useMyVehicles(enabled = true) {
  return useQuery({
    queryKey: vehicleKeys.my(),
    queryFn: () => vehiclesApi.getMy(),
    enabled,
  });
}

export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: VehiclePayload) => vehiclesApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: vehicleKeys.all }),
  });
}

export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateVehiclePayload }) =>
      vehiclesApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: vehicleKeys.all }),
  });
}

export function useDeleteVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => vehiclesApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: vehicleKeys.all }),
  });
}
