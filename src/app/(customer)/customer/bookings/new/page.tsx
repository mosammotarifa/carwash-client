"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { useBranches, useBranchServices } from "@/features/branches/branches.hooks";
import { useMyVehicles } from "@/features/vehicles/vehicles.hooks";
import {
  useBranchAvailableDates,
  useBranchDateSlots,
} from "@/features/availability/availability.hooks";
import { useCreateBooking } from "@/features/bookings/bookings.hooks";
import { useCreateCheckout } from "@/features/payments/payments.hooks";
import { createBookingSchema, type CreateBookingFormValues } from "@/validators";
import {
  cn,
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
  getApiErrorMessage,
} from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormField } from "@/components/forms/form-field";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

function BookWashContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const initialBranchId = searchParams.get("branchId") || "";
  const initialServiceId = searchParams.get("serviceId") || "";

  const [useInlineVehicle, setUseInlineVehicle] = useState(false);

  const form = useForm<CreateBookingFormValues>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      branchId: initialBranchId,
      serviceId: initialServiceId,
      vehicleId: "",
      useInlineVehicle: false,
      inlineVehicleName: "",
      inlineBrand: "",
      inlineModel: "",
      inlineColor: "",
      inlineRegistrationNumber: "",
      customerName: user?.name || "",
      phone: user?.phone || "",
      bookingDate: "",
      bookingTime: "",
      address: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (user) {
      if (!form.getValues("customerName")) {
        form.setValue("customerName", user.name);
      }
      if (!form.getValues("phone") && user.phone) {
        form.setValue("phone", user.phone);
      }
    }
  }, [user, form]);

  const selectedBranchId = form.watch("branchId");
  const selectedServiceId = form.watch("serviceId");
  const selectedVehicleId = form.watch("vehicleId");
  const selectedDate = form.watch("bookingDate");
  const selectedTime = form.watch("bookingTime");

  const { data: branchesRes, isLoading: branchesLoading } = useBranches({
    limit: 50,
  });
  const { data: branchServicesRes, isLoading: servicesLoading } =
    useBranchServices(selectedBranchId);
  const { data: vehiclesRes } = useMyVehicles();
  const { data: availableDatesRes, isLoading: datesLoading } =
    useBranchAvailableDates(selectedBranchId, { days: 14 });
  const { data: slotsRes, isLoading: slotsLoading } = useBranchDateSlots(
    selectedBranchId,
    selectedDate,
  );

  const createBooking = useCreateBooking();
  const createCheckout = useCreateCheckout();

  const branches = useMemo(() => branchesRes?.data ?? [], [branchesRes]);
  const branchServices = useMemo(
    () => branchServicesRes?.data ?? [],
    [branchServicesRes],
  );
  const vehicles = useMemo(() => vehiclesRes?.data ?? [], [vehiclesRes]);
  const availableDates = availableDatesRes?.data ?? [];
  const slots = slotsRes?.data?.slots ?? [];

  const selectedBranch = useMemo(
    () => branches.find((b) => b._id === selectedBranchId),
    [branches, selectedBranchId],
  );
  const selectedService = useMemo(
    () => branchServices.find((s) => s.serviceId === selectedServiceId),
    [branchServices, selectedServiceId],
  );
  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v._id === selectedVehicleId),
    [vehicles, selectedVehicleId],
  );

  const onBranchChange = (branchId: string) => {
    form.setValue("branchId", branchId);
    form.setValue("serviceId", "");
    form.setValue("bookingDate", "");
    form.setValue("bookingTime", "");
  };

  const onSubmit = async (values: CreateBookingFormValues) => {
    try {
      const bookingRes = await createBooking.mutateAsync({
        branchId: values.branchId,
        serviceId: values.serviceId,
        ...(useInlineVehicle
          ? {
              vehicleInfo: {
                vehicleName: values.inlineVehicleName || undefined,
                brand: values.inlineBrand || undefined,
                model: values.inlineModel || undefined,
                color: values.inlineColor || undefined,
                registrationNumber: values.inlineRegistrationNumber!,
              },
            }
          : { vehicleId: values.vehicleId }),
        customerName: values.customerName,
        phone: values.phone,
        bookingDate: values.bookingDate,
        bookingTime: values.bookingTime,
        address: values.address,
        notes: values.notes || undefined,
      });

      const bookingId = bookingRes.data._id;
      toast.success("Booking created! Redirecting to Stripe Checkout...");

      try {
        const checkoutRes = await createCheckout.mutateAsync({ bookingId });
        window.location.href = checkoutRes.data.checkoutUrl;
      } catch (checkoutErr) {
        toast.error(
          getApiErrorMessage(
            checkoutErr,
            "Booking saved, but checkout session could not start right now.",
          ),
        );
        router.push(`/customer/bookings/${bookingId}`);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to create booking"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Book a Car Wash"
        description="Follow the steps below to choose a branch, service, vehicle, and live time slot."
      />

      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid gap-6 lg:grid-cols-3"
      >
        <div className="space-y-6 lg:col-span-2">
          {/* Step 1: Select Branch */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-sky-600" />
                1. Select Branch
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {branchesLoading ? (
                <LoadingSpinner label="Loading branches..." />
              ) : (
                <FormField
                  label="Car Wash Branch"
                  error={form.formState.errors.branchId?.message}
                  required
                >
                  <Select
                    value={selectedBranchId}
                    onChange={(e) => onBranchChange(e.target.value)}
                  >
                    <option value="">Choose a branch...</option>
                    {branches.map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.name} — {branch.area}, {branch.city}
                      </option>
                    ))}
                  </Select>
                </FormField>
              )}
            </CardContent>
          </Card>

          {/* Step 2: Select Branch Service */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-sky-600" />
                2. Select Service
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedBranchId ? (
                <p className="text-sm text-slate-500">
                  Select a branch first to view its available services and pricing.
                </p>
              ) : servicesLoading ? (
                <LoadingSpinner label="Loading branch services..." />
              ) : branchServices.length === 0 ? (
                <EmptyState
                  title="No services enabled at this branch"
                  description="Please choose another branch."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {branchServices.map((svc) => {
                    const active = selectedServiceId === svc.serviceId;
                    return (
                      <button
                        key={svc._id}
                        type="button"
                        onClick={() => form.setValue("serviceId", svc.serviceId)}
                        className={cn(
                          "rounded-xl border p-4 text-left transition-all cursor-pointer",
                          active
                            ? "border-sky-600 bg-sky-50/70 ring-2 ring-sky-500/20"
                            : "border-slate-200 hover:border-slate-300",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-slate-900">
                            {svc.name}
                          </p>
                          <span className="font-bold text-sky-700">
                            {formatCurrency(svc.price)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                          {svc.description}
                        </p>
                        <p className="mt-2 text-[11px] font-medium text-slate-400">
                          Duration: {formatDuration(svc.duration)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
              {form.formState.errors.serviceId && (
                <p className="mt-2 text-xs font-medium text-rose-600">
                  {form.formState.errors.serviceId.message}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Step 3: Select Vehicle */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Car className="h-4 w-4 text-sky-600" />
                3. Select Vehicle
              </CardTitle>
              <button
                type="button"
                onClick={() => {
                  setUseInlineVehicle((prev) => !prev);
                  form.setValue("vehicleId", "");
                }}
                className="text-xs font-semibold text-sky-600 hover:text-sky-700 cursor-pointer"
              >
                {useInlineVehicle
                  ? "Use saved vehicle"
                  : "Enter vehicle manually"}
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              {!useInlineVehicle ? (
                vehicles.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-600 space-y-2">
                    <p>You haven&apos;t saved any vehicles yet.</p>
                    <div className="flex flex-wrap gap-2">
                      <Link href="/customer/vehicles">
                        <Button size="sm" variant="outline">
                          Manage Vehicles
                        </Button>
                      </Link>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setUseInlineVehicle(true)}
                      >
                        Enter Vehicle Info Inline
                      </Button>
                    </div>
                  </div>
                ) : (
                  <FormField
                    label="Registered Vehicle"
                    error={form.formState.errors.vehicleId?.message}
                    required
                  >
                    <Select {...form.register("vehicleId")}>
                      <option value="">Choose a vehicle...</option>
                      {vehicles.map((v) => (
                        <option key={v._id} value={v._id}>
                          {v.vehicleName} — {v.brand} {v.model} (
                          {v.registrationNumber})
                        </option>
                      ))}
                    </Select>
                  </FormField>
                )
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField label="Vehicle Name">
                    <Input
                      placeholder="e.g., Sedan"
                      {...form.register("inlineVehicleName")}
                    />
                  </FormField>
                  <FormField
                    label="Registration Number"
                    error={form.formState.errors.vehicleId?.message}
                    required
                  >
                    <Input
                      placeholder="DHA-11-2233"
                      {...form.register("inlineRegistrationNumber")}
                    />
                  </FormField>
                  <FormField label="Brand">
                    <Input
                      placeholder="Toyota"
                      {...form.register("inlineBrand")}
                    />
                  </FormField>
                  <FormField label="Model">
                    <Input
                      placeholder="Corolla"
                      {...form.register("inlineModel")}
                    />
                  </FormField>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 4: Date & Time Slot */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Calendar className="h-4 w-4 text-sky-600" />
                4. Select Date & Time Slot
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {!selectedBranchId ? (
                <p className="text-sm text-slate-500">
                  Select a branch first to view available appointment dates.
                </p>
              ) : datesLoading ? (
                <LoadingSpinner label="Checking open dates..." />
              ) : availableDates.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="No available dates"
                  description="This branch has not configured upcoming open booking dates."
                />
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-700">
                      Available Dates (next 14 days)
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {availableDates.map((d) => {
                        const active = selectedDate === d.date;
                        return (
                          <button
                            key={d.date}
                            type="button"
                            onClick={() => {
                              form.setValue("bookingDate", d.date);
                              form.setValue("bookingTime", "");
                            }}
                            className={cn(
                              "rounded-xl border px-3 py-2.5 text-left text-xs transition-all cursor-pointer",
                              active
                                ? "border-sky-600 bg-sky-50 text-sky-900 ring-2 ring-sky-500/20"
                                : "border-slate-200 hover:border-slate-300",
                            )}
                          >
                            <p className="font-semibold">{formatDate(d.date)}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {d.availableSlotsCount} slots open
                            </p>
                          </button>
                        );
                      })}
                    </div>
                    {form.formState.errors.bookingDate && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {form.formState.errors.bookingDate.message}
                      </p>
                    )}
                  </div>

                  {selectedDate && (
                    <div>
                      <p className="mb-2 text-sm font-medium text-slate-700">
                        Available Time Slots for {formatDate(selectedDate)}
                      </p>
                      {slotsLoading ? (
                        <LoadingSpinner label="Loading slots..." />
                      ) : slots.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          No slots available on this date.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                          {slots.map((slot) => {
                            const active = selectedTime === slot.time;
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() =>
                                  form.setValue("bookingTime", slot.time)
                                }
                                className={cn(
                                  "rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all",
                                  !slot.available
                                    ? "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through"
                                    : active
                                      ? "cursor-pointer border-sky-600 bg-sky-600 text-white"
                                      : "cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-sky-400",
                                )}
                              >
                                {formatTime(slot.time)}
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {form.formState.errors.bookingTime && (
                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                          {form.formState.errors.bookingTime.message}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Step 5: Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">5. Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Customer Name"
                error={form.formState.errors.customerName?.message}
                required
              >
                <Input {...form.register("customerName")} />
              </FormField>
              <FormField
                label="Phone Number"
                hint="Bangladesh format: 01712345678"
                error={form.formState.errors.phone?.message}
                required
              >
                <Input
                  placeholder="01712345678"
                  {...form.register("phone")}
                />
              </FormField>
              <FormField
                label="Address"
                className="sm:col-span-2"
                error={form.formState.errors.address?.message}
                required
              >
                <Input
                  placeholder="House 12, Road 4, Banani, Dhaka"
                  {...form.register("address")}
                />
              </FormField>
              <FormField
                label="Special Notes (optional)"
                className="sm:col-span-2"
              >
                <Textarea
                  placeholder="Any special care instructions..."
                  {...form.register("notes")}
                />
              </FormField>
            </CardContent>
          </Card>
        </div>

        {/* Review Summary */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-2.5 rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Branch</span>
                  <span className="font-semibold text-right text-slate-900">
                    {selectedBranch?.name || "Not selected"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Service</span>
                  <span className="font-semibold text-right text-slate-900">
                    {selectedService?.name || "Not selected"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Vehicle</span>
                  <span className="font-semibold text-right text-slate-900">
                    {useInlineVehicle
                      ? form.watch("inlineRegistrationNumber") || "Manual entry"
                      : selectedVehicle?.vehicleName || "Not selected"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Date & Time</span>
                  <span className="font-semibold text-right text-slate-900">
                    {selectedDate
                      ? `${formatDate(selectedDate)} ${selectedTime ? `• ${formatTime(selectedTime)}` : ""}`
                      : "Not selected"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <span className="font-medium text-slate-600">
                  Server-Verified Price
                </span>
                <span className="text-2xl font-bold text-slate-900">
                  {selectedService
                    ? formatCurrency(selectedService.price)
                    : "—"}
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={createBooking.isPending || createCheckout.isPending}
              >
                <CreditCard className="h-4 w-4" />
                Confirm & Pay with Stripe
              </Button>

              <p className="flex items-start gap-2 text-xs text-slate-500">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                Final price and slot availability are enforced by the backend
                before starting Stripe Checkout.
              </p>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}

export default function BookWashPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <BookWashContent />
    </Suspense>
  );
}
