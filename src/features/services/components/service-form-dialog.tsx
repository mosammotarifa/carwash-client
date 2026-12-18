"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  Check,
  Clock,
  Image as ImageIcon,
  Layers,
  Link2,
  Sparkles,
} from "lucide-react";
import { SERVICE_CATEGORIES, SERVICE_IMAGE_PRESETS } from "@/constants";
import { serviceSchema, type ServiceFormValues } from "@/validators";
import type { Branch, Service } from "@/types";
import { cn, formatCurrency, toSlug } from "@/lib/utils";
import { ServiceCard } from "./service-card";
import { FormField } from "@/components/forms/form-field";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const DURATION_PRESETS = [15, 30, 45, 60, 90];

interface ServiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: Service | null;
  branches: Branch[];
  existingCategories?: string[];
  isSubmitting: boolean;
  onSubmitValues: (values: ServiceFormValues) => Promise<void>;
}

export function ServiceFormDialog({
  open,
  onOpenChange,
  editing,
  branches,
  existingCategories = [],
  isSubmitting,
  onSubmitValues,
}: ServiceFormDialogProps) {
  const [slugTouched, setSlugTouched] = useState(false);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      price: 300,
      duration: 30,
      category: "Exterior",
      image: SERVICE_IMAGE_PRESETS[0].url,
      isActive: true,
      branchIds: [],
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.reset({
        name: editing.name,
        slug: editing.slug || toSlug(editing.name),
        description: editing.description,
        price: editing.price,
        duration: editing.duration,
        category: editing.category || "Exterior",
        image: editing.image || "",
        isActive: editing.isActive !== false,
        branchIds: [],
      });
    } else {
      form.reset({
        name: "",
        slug: "",
        description: "",
        price: 300,
        duration: 30,
        category: "Exterior",
        image: SERVICE_IMAGE_PRESETS[0].url,
        isActive: true,
        branchIds: [],
      });
    }
  }, [open, editing, form]);

  const watched = useWatch({ control: form.control });
  const selectedBranchIds = watched.branchIds ?? [];

  const categoryOptions = Array.from(
    new Set([...SERVICE_CATEGORIES, ...existingCategories].filter(Boolean)),
  );

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    form.setValue("name", value, { shouldValidate: true });
    if (!slugTouched && !editing) {
      form.setValue("slug", toSlug(value), { shouldValidate: true });
    }
  };

  const toggleBranch = (branchId: string) => {
    const exists = selectedBranchIds.includes(branchId);
    const next = exists
      ? selectedBranchIds.filter((id) => id !== branchId)
      : [...selectedBranchIds, branchId];
    form.setValue("branchIds", next);
  };

  const selectAllBranches = () => {
    form.setValue(
      "branchIds",
      branches.map((b) => b._id),
    );
  };

  const clearBranches = () => {
    form.setValue("branchIds", []);
  };

  const previewService: Service = {
    _id: editing?._id || "preview",
    name: watched.name || "Basic Car Wash",
    slug: watched.slug || toSlug(watched.name || "Basic Car Wash"),
    description:
      watched.description ||
      "Exterior hand wash with gentle foam shampoo, wheel rinse, and spot-free microfiber dry.",
    price: Number(watched.price) || 0,
    duration: Number(watched.duration) || 30,
    category: watched.category || "Exterior",
    image: watched.image || "",
    isActive: watched.isActive !== false,
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setSlugTouched(false);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        className="max-w-5xl"
        onClose={() => {
          setSlugTouched(false);
          onOpenChange(false);
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-sky-600" />
            {editing ? "Edit Global Service" : "Create Global Service"}
          </DialogTitle>
          <DialogDescription>
            Configure service name, URL slug, category, pricing, duration,
            cover image, and optionally assign it directly to branches.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmitValues)}
          className="grid gap-6 lg:grid-cols-12"
        >
          {/* Left Form Column */}
          <div className="space-y-5 lg:col-span-7">
            {/* Name & Slug */}
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                label="Service Name"
                error={form.formState.errors.name?.message}
                required
              >
                <Input
                  placeholder="e.g., Executive Foam & Wax"
                  value={watched.name || ""}
                  onChange={handleNameChange}
                />
              </FormField>

              <FormField
                label="Slug"
                hint="Auto-generated from name; editable"
                error={form.formState.errors.slug?.message}
              >
                <div className="relative">
                  <Link2 className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    className="pl-8 font-mono text-xs"
                    placeholder="executive-foam-wax"
                    value={watched.slug || ""}
                    onChange={(e) => {
                      setSlugTouched(true);
                      form.setValue("slug", toSlug(e.target.value), {
                        shouldValidate: true,
                      });
                    }}
                  />
                </div>
              </FormField>
            </div>

            {/* Category Selector (Quick Chips + Custom Input) */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Layers className="h-3.5 w-3.5 text-sky-600" />
                <span>Service Category</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {categoryOptions.map((cat) => {
                  const active =
                    (watched.category || "").toLowerCase() ===
                    cat.toLowerCase();
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        form.setValue("category", cat, { shouldValidate: true })
                      }
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                        active
                          ? "border-sky-600 bg-sky-600 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                      )}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              <FormField
                label="Or type a custom category"
                error={form.formState.errors.category?.message}
                required
              >
                <Input
                  placeholder="e.g., Exterior, Detailing, Ceramic"
                  {...form.register("category")}
                />
              </FormField>
            </div>

            {/* Price & Duration */}
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                label="Base Price"
                hint={
                  Number(watched.price) > 0
                    ? `Displays as ${formatCurrency(Number(watched.price))}`
                    : undefined
                }
                error={form.formState.errors.price?.message}
                required
              >
                <Input
                  type="number"
                  step="0.01"
                  min={0.01}
                  placeholder="300"
                  {...form.register("price")}
                />
              </FormField>

              <div className="space-y-1.5">
                <FormField
                  label="Duration (minutes)"
                  error={form.formState.errors.duration?.message}
                  required
                >
                  <Input
                    type="number"
                    min={1}
                    placeholder="45"
                    {...form.register("duration")}
                  />
                </FormField>
                <div className="flex flex-wrap gap-1">
                  {DURATION_PRESETS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() =>
                        form.setValue("duration", mins, {
                          shouldValidate: true,
                        })
                      }
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium cursor-pointer",
                        Number(watched.duration) === mins
                          ? "border-sky-600 bg-sky-50 text-sky-700"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                      )}
                    >
                      <Clock className="h-2.5 w-2.5" />
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Description */}
            <FormField
              label="Description"
              error={form.formState.errors.description?.message}
              required
            >
              <Textarea
                rows={3}
                placeholder="Describe everything included in this car wash service..."
                {...form.register("description")}
              />
            </FormField>

            {/* Image Picker */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <ImageIcon className="h-3.5 w-3.5 text-sky-600" />
                <span>Service Cover Image</span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {SERVICE_IMAGE_PRESETS.map((preset) => {
                  const selected = watched.image === preset.url;
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => form.setValue("image", preset.url)}
                      className={cn(
                        "group relative overflow-hidden rounded-lg border text-left transition-all cursor-pointer",
                        selected
                          ? "border-sky-600 ring-2 ring-sky-500/30"
                          : "border-slate-200 hover:border-slate-300",
                      )}
                      title={preset.label}
                    >
                      <SafeImage
                        src={preset.url}
                        alt={preset.label}
                        className="h-12 w-full"
                      />
                    </button>
                  );
                })}
              </div>

              <FormField
                label="Image URL"
                error={form.formState.errors.image?.message}
              >
                <Input
                  placeholder="/services/basic-wash.jpg or https://..."
                  {...form.register("image")}
                />
              </FormField>
            </div>

            {/* Assign to Branches */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Building2 className="h-3.5 w-3.5 text-sky-600" />
                  <span>
                    {editing
                      ? "Enable on Branches (optional)"
                      : "Assign to Branches"}
                  </span>
                  {selectedBranchIds.length > 0 && (
                    <Badge className="ml-1">
                      {selectedBranchIds.length} selected
                    </Badge>
                  )}
                </div>

                {branches.length > 0 && (
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={selectAllBranches}
                      className="font-semibold text-sky-600 hover:text-sky-700 cursor-pointer"
                    >
                      Select all
                    </button>
                    {selectedBranchIds.length > 0 && (
                      <button
                        type="button"
                        onClick={clearBranches}
                        className="font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>

              {branches.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No active branches found yet. You can assign this service from
                  any branch later.
                </p>
              ) : (
                <div className="grid max-h-40 gap-2 overflow-y-auto sm:grid-cols-2">
                  {branches.map((branch) => {
                    const checked = selectedBranchIds.includes(branch._id);
                    return (
                      <button
                        key={branch._id}
                        type="button"
                        onClick={() => toggleBranch(branch._id)}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer",
                          checked
                            ? "border-sky-600 bg-sky-50 text-sky-900"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{branch.name}</p>
                          <p className="truncate text-[11px] text-slate-500">
                            {branch.area}, {branch.city}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                            checked
                              ? "border-sky-600 bg-sky-600 text-white"
                              : "border-slate-300 bg-white",
                          )}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={watched.isActive !== false}
                onChange={(e) => form.setValue("isActive", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-600"
              />
              <span>Active & visible across public catalog and branches</span>
            </label>
          </div>

          {/* Right Live Preview Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Live Homepage Card Preview
              </p>
              <span className="text-[11px] font-medium text-sky-600">
                Real-time
              </span>
            </div>
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4">
              <ServiceCard service={previewService} previewOnly />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2">
              <p className="font-semibold text-slate-800">Setup Summary</p>
              <div className="flex justify-between text-slate-600">
                <span>Slug</span>
                <span className="font-mono text-slate-900">
                  {previewService.slug || "—"}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Category</span>
                <span className="font-semibold text-slate-900">
                  {previewService.category}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Assigned Branches</span>
                <span className="font-semibold text-slate-900">
                  {selectedBranchIds.length > 0
                    ? `${selectedBranchIds.length} branch(es)`
                    : "Global catalog only"}
                </span>
              </div>
            </div>
          </div>

          <DialogFooter className="lg:col-span-12">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSlugTouched(false);
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editing ? "Save Service Changes" : "Create Service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
