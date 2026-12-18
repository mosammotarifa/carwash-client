"use client";

import { Bell, CheckCheck } from "lucide-react";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useMyNotifications,
} from "@/features/notifications/notifications.hooks";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn, formatDateTime } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export function NotificationsPopover() {
  const { isAuthenticated } = useAuth();
  const { data } = useMyNotifications({ page: 1, limit: 8 }, isAuthenticated);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadCount = data?.unreadCount ?? 0;
  const items = data?.data ?? [];

  return (
    <DropdownMenu
      align="right"
      trigger={
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-xl border border-slate-200 bg-white"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4 text-slate-700" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-600 px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      }
    >
      <div className="w-80 p-2">
        <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="text-sm font-semibold text-slate-900">
            Notifications
          </span>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllRead.mutate()}
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:text-sky-700 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
        </div>
        {items.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No notifications yet.
          </p>
        ) : (
          <div className="max-h-80 space-y-1.5 overflow-y-auto">
            {items.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => {
                  if (!item.isRead) markRead.mutate(item._id);
                }}
                className={cn(
                  "w-full rounded-lg p-2.5 text-left transition-colors cursor-pointer",
                  item.isRead
                    ? "bg-white hover:bg-slate-50"
                    : "bg-sky-50/70 hover:bg-sky-50",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-900">
                    {item.title}
                  </p>
                  {!item.isRead && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-600" />
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                  {item.message}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  {formatDateTime(item.createdAt)}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </DropdownMenu>
  );
}
