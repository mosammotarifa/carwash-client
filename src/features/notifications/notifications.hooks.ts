import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "./notifications.api";
import type { NotificationsQueryParams } from "@/types";

export const notificationKeys = {
  all: ["notifications"] as const,
  my: (params: NotificationsQueryParams) =>
    [...notificationKeys.all, "my", params] as const,
};

export function useMyNotifications(
  params: NotificationsQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: notificationKeys.my(params),
    queryFn: () => notificationsApi.getMy(params),
    enabled,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}
