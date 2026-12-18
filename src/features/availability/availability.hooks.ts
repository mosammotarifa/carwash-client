import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { availabilityApi } from "./availability.api";
import type { WeeklyScheduleEntry } from "@/types";

export const availabilityKeys = {
  all: ["availability"] as const,
  config: (branchId: string) => [...availabilityKeys.all, "config", branchId] as const,
  dateSlots: (branchId: string, date: string) =>
    [...availabilityKeys.all, "slots", branchId, date] as const,
  availableDates: (branchId: string, startDate?: string, days?: number) =>
    [...availabilityKeys.all, "dates", branchId, startDate, days] as const,
};

export function useBranchAvailabilityConfig(branchId?: string | null) {
  return useQuery({
    queryKey: availabilityKeys.config(branchId || ""),
    queryFn: () => availabilityApi.getConfig(branchId!),
    enabled: Boolean(branchId),
    retry: false,
  });
}

export function useBranchDateSlots(
  branchId?: string | null,
  date?: string | null,
) {
  return useQuery({
    queryKey: availabilityKeys.dateSlots(branchId || "", date || ""),
    queryFn: () => availabilityApi.getDateSlots(branchId!, date!),
    enabled: Boolean(branchId && date),
  });
}

export function useBranchAvailableDates(
  branchId?: string | null,
  params: { startDate?: string; days?: number } = {},
) {
  return useQuery({
    queryKey: availabilityKeys.availableDates(
      branchId || "",
      params.startDate,
      params.days,
    ),
    queryFn: () => availabilityApi.getAvailableDates(branchId!, params),
    enabled: Boolean(branchId),
    retry: false,
  });
}

export function useSaveBranchAvailability(branchId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      weeklySchedule: WeeklyScheduleEntry[];
      holidays?: string[];
    }) => availabilityApi.saveAvailability(branchId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: availabilityKeys.all }),
  });
}
