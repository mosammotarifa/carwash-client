"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Clock,
  Layers,
  Link2,
  Sparkles,
} from "lucide-react";
import { SERVICE_CATEGORIES } from "@/constants";
import {
  branchServiceSchema,
  type BranchServiceFormValues,
} from "@/validators";
import type { BranchService } from "@/types";
import { cn, toSlug } from "@/lib/utils";
import { FormField } from "@/components/forms/form-field";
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

interface BranchServiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: BranchService | null;
  existingCategories?: string[];
  isSubmitting: boolean;
  permissionNote?: string | null;
  onClearPermissionNote?: () => void;
  onSubmitValues: (values: BranchServiceFormValues) => Promise<void>;
}

export function BranchServiceFormDialog({
  open,
  onOpenChange,
  editing,
  existingCategories = [],
  isSubmitting,
  permissionNote,
  onClearPermissionNote,
  onSubmitValues,
}: BranchServiceFormDialogProps) {
  const [slugTouched, setSlugTouched] = useState(false);

  const form = useForm<BranchServiceFormValues>({
    resolver: zodResolver(branchServiceSchema),
    defaultValues: {
      name: "",
      slug: "",
      category: "Exterior",
      description: "",
      image: "",
      price: 300,
      duration: 30,
      isAvailable: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.reset({
        name: editing.name,
        slug: toSlug(editing.name),
        category: editing.category || "Exterior",
        description: editing.description,
        image: editing.image || "",
        price: editing.price,
        duration: editing.duration ?? 30,
        isAvailable: editing.isAvailable,
      });
    } else {
      form.reset({
        name: "",
        slug: "",
        category: "Exterior",
        description: "",
        image: "",
        price: 300,
        duration: 30,
        isAvailable: true,
      });
    }
  }, [open, editing, form]);

  const watched = useWatch({ control: form.control });
  const isEditing = Boolean(editing);

  const categoryOptions = Array.from(
    new Set([...SERVICE_CATEGORIES, ...existingCategories].filter(Boolean)),
  );

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    form.setValue("name", value, { shouldValidate: true });
    if (!slugTouched && !isEditing) {
      form.setValue("slug", toSlug(value), { shouldValidate: true });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          setSlugTouched(false);
          onClearPermissionNote?.();
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        className="max-w-2xl"
        onClose={() => {
          setSlugTouched(false);
          onClearPermissionNote?.();
          onOpenChange(false);
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="h-5 w-5 text-sky-600" />
            {isEditing ? `Edit Service — ${editing?.name}` : "Create Service"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your branch price, duration, and booking availability."
              : "Fill in the service name, slug, category, price, duration, description, and image URL."}
          </DialogDescription>
        </DialogHeader>

        {permissionNote && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>{permissionNote}</p>
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmitValues)} className="space-y-4">
          {/* Service Name & Slug */}
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              label="Service Name"
              error={form.formState.errors.name?.message}
              required
            >
              <Input
                placeholder="e.g., Express Foam Wash"
                value={watched.name || ""}
                disabled={isEditing}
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
                  placeholder="express-foam-wash"
                  value={watched.slug || ""}
                  disabled={isEditing}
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

          {/* Category */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Layers className="h-3.5 w-3.5 text-sky-600" />
              <span>Category</span>
            </div>
            {!isEditing && (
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
            )}
            <FormField
              label={isEditing ? "Category" : "Or enter custom category"}
              error={form.formState.errors.category?.message}
              required
            >
              <Input
                placeholder="Exterior, Interior, Premium..."
                disabled={isEditing}
                {...form.register("category")}
              />
            </FormField>
          </div>

          {/* Price & Duration */}
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              label="Price"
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
                  placeholder="30"
                  {...form.register("duration")}
                />
              </FormField>
              <div className="flex flex-wrap gap-1">
                {DURATION_PRESETS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() =>
                      form.setValue("duration", mins, { shouldValidate: true })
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

          {/* Image URL */}
          <FormField
            label="Image URL"
            hint="Paste your own image URL (https://... or /services/...)"
            error={form.formState.errors.image?.message}
          >
            <Input
              placeholder="https://example.com/my-service-image.jpg"
              disabled={isEditing}
              {...form.register("image")}
            />
          </FormField>

          {/* Description */}
          <FormField
            label="Description"
            error={form.formState.errors.description?.message}
            required
          >
            <Textarea
              rows={3}
              disabled={isEditing}
              placeholder="Describe what is included in this service..."
              {...form.register("description")}
            />
          </FormField>

          <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(watched.isAvailable)}
              onChange={(e) => form.setValue("isAvailable", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-sky-600"
            />
            <span>Available for customer booking</span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSlugTouched(false);
                onClearPermissionNote?.();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? "Save Changes" : "Create Service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
