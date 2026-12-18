"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CalendarDays, Plus, Save, Trash2 } from "lucide-react";
import { DAY_NAMES } from "@/constants";
import { useAuth } from "@/providers/auth-provider";
import {
  useBranchAvailabilityConfig,
  useBranchDateSlots,
  useSaveBranchAvailability,
} from "@/features/availability/availability.hooks";
import type { WeeklyScheduleEntry } from "@/types";
import { formatTime, getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const DEFAULT_SCHEDULE: WeeklyScheduleEntry[] = DAY_NAMES.map((_, day) => ({
  day,
  isOpen: day !== 5,
  openTime: day !== 5 ? "09:00" : null,
  closeTime: day !== 5 ? "18:00" : null,
  slotDurationMinutes: 30,
  maxConcurrentBookings: 2,
}));

export default function BranchAvailabilityPage() {
  const { user } = useAuth();
  const branchId = user?.branchId || "";

  const { data: configRes, isLoading } = useBranchAvailabilityConfig(branchId);
  const saveAvailability = useSaveBranchAvailability(branchId);

  const [draftSchedule, setDraftSchedule] = useState<
    WeeklyScheduleEntry[] | null
  >(null);
  const [draftHolidays, setDraftHolidays] = useState<string[] | null>(null);
  const [newHoliday, setNewHoliday] = useState("");
  const [previewDate, setPreviewDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const { data: previewRes, isFetching: previewLoading } = useBranchDateSlots(
    branchId,
    previewDate,
  );

  const serverSchedule = useMemo<WeeklyScheduleEntry[]>(() => {
    const cfg = configRes?.data;
    if (!cfg?.weeklySchedule || cfg.weeklySchedule.length === 0) {
      return DEFAULT_SCHEDULE;
    }
    const byDay = new Map(cfg.weeklySchedule.map((e) => [e.day, e]));
    return DAY_NAMES.map((_, day) => {
      const found = byDay.get(day);
      return found
        ? {
            day,
            isOpen: found.isOpen,
            openTime: found.openTime || "09:00",
            closeTime: found.closeTime || "18:00",
            slotDurationMinutes: found.slotDurationMinutes || 30,
            maxConcurrentBookings: found.maxConcurrentBookings || 1,
          }
        : DEFAULT_SCHEDULE[day];
    });
  }, [configRes]);

  const schedule = draftSchedule ?? serverSchedule;
  const holidays = draftHolidays ?? configRes?.data?.holidays ?? [];

  if (!branchId) {
    return (
      <EmptyState
        title="Branch profile not set up yet"
        description="Create your branch profile before configuring weekly operating hours and booking slots."
        action={
          <Link href="/branch/profile">
            <Button>Create Branch Profile</Button>
          </Link>
        }
      />
    );
  }

  const updateDay = (
    day: number,
    patch: Partial<WeeklyScheduleEntry>,
  ) => {
    setDraftSchedule((prev) =>
      (prev ?? serverSchedule).map((entry) =>
        entry.day === day ? { ...entry, ...patch } : entry,
      ),
    );
  };

  const addHoliday = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newHoliday)) {
      toast.error("Please select a valid holiday date");
      return;
    }
    if (!holidays.includes(newHoliday)) {
      setDraftHolidays([...holidays, newHoliday].sort());
    }
    setNewHoliday("");
  };

  const handleSave = async () => {
    try {
      const payload = schedule.map((entry) => ({
        day: entry.day,
        isOpen: entry.isOpen,
        openTime: entry.isOpen ? entry.openTime || "09:00" : null,
        closeTime: entry.isOpen ? entry.closeTime || "18:00" : null,
        slotDurationMinutes: Number(entry.slotDurationMinutes) || 30,
        maxConcurrentBookings: Number(entry.maxConcurrentBookings) || 1,
      }));
      await saveAvailability.mutateAsync({
        weeklySchedule: payload,
        holidays,
      });
      toast.success("Branch availability schedule saved");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to save availability"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Availability & Operating Hours"
        description="Set weekly operating hours, appointment slot intervals, bay concurrency, and holidays."
        actions={
          <Button onClick={handleSave} isLoading={saveAvailability.isPending}>
            <Save className="h-4 w-4" />
            Save Schedule
          </Button>
        }
      />

      {isLoading ? (
        <LoadingSpinner label="Loading availability schedule..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Weekly Schedule */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Weekly Operating Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {schedule.map((entry) => (
                <div
                  key={entry.day}
                  className="grid items-center gap-3 rounded-xl border border-slate-200 p-3.5 sm:grid-cols-12"
                >
                  <div className="flex items-center gap-2.5 sm:col-span-3">
                    <input
                      type="checkbox"
                      checked={entry.isOpen}
                      onChange={(e) =>
                        updateDay(entry.day, {
                          isOpen: e.target.checked,
                          openTime: e.target.checked
                            ? entry.openTime || "09:00"
                            : null,
                          closeTime: e.target.checked
                            ? entry.closeTime || "18:00"
                            : null,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-sky-600 cursor-pointer"
                    />
                    <span className="text-sm font-semibold text-slate-900">
                      {DAY_NAMES[entry.day]}
                    </span>
                  </div>

                  {entry.isOpen ? (
                    <>
                      <div className="flex items-center gap-2 sm:col-span-4">
                        <Input
                          type="time"
                          value={entry.openTime || "09:00"}
                          onChange={(e) =>
                            updateDay(entry.day, { openTime: e.target.value })
                          }
                        />
                        <span className="text-xs text-slate-400">to</span>
                        <Input
                          type="time"
                          value={entry.closeTime || "18:00"}
                          onChange={(e) =>
                            updateDay(entry.day, { closeTime: e.target.value })
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Input
                          type="number"
                          min={5}
                          step={5}
                          value={entry.slotDurationMinutes ?? 30}
                          onChange={(e) =>
                            updateDay(entry.day, {
                              slotDurationMinutes: Number(e.target.value),
                            })
                          }
                          title="Slot duration in minutes"
                          placeholder="Min"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <Input
                          type="number"
                          min={1}
                          max={20}
                          value={entry.maxConcurrentBookings ?? 1}
                          onChange={(e) =>
                            updateDay(entry.day, {
                              maxConcurrentBookings: Number(e.target.value),
                            })
                          }
                          title="Max concurrent bays/bookings"
                          placeholder="Bays"
                        />
                      </div>
                    </>
                  ) : (
                    <div className="sm:col-span-9">
                      <Badge variant="secondary">Closed</Badge>
                    </div>
                  )}
                </div>
              ))}
              <p className="text-xs text-slate-500">
                Columns: Open toggle • Open/Close Time • Slot Minutes • Max
                Concurrent Bays
              </p>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {/* Holidays */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Holidays & Closures</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="date"
                    value={newHoliday}
                    onChange={(e) => setNewHoliday(e.target.value)}
                  />
                  <Button type="button" variant="outline" onClick={addHoliday}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {holidays.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No holiday dates blocked.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {holidays.map((date) => (
                      <li
                        key={date}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
                      >
                        <span>{date}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftHolidays(holidays.filter((d) => d !== date))
                          }
                          className="text-rose-600 hover:text-rose-700 cursor-pointer"
                          aria-label="Remove holiday"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* Availability Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CalendarDays className="h-4 w-4 text-sky-600" />
                  Live Slot Calendar Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  type="date"
                  value={previewDate}
                  onChange={(e) => setPreviewDate(e.target.value)}
                />
                {previewLoading ? (
                  <LoadingSpinner label="Loading slots..." />
                ) : !previewRes?.data?.isOpen ? (
                  <p className="text-xs text-slate-500">
                    Branch closed ({previewRes?.data?.reason || "Not configured"})
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5">
                    {previewRes.data.slots.map((s) => (
                      <div
                        key={s.time}
                        className="rounded-md border border-slate-200 px-2 py-1.5 text-center text-[11px]"
                      >
                        <p className="font-semibold text-slate-800">
                          {formatTime(s.time)}
                        </p>
                        <p className="text-slate-500">
                          {s.bookedCount}/{s.maxConcurrentBookings}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
