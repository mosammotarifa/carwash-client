"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import {
  useAllReviews,
  useDeleteReview,
  useModerateReview,
} from "@/features/reviews/reviews.hooks";
import type { Review } from "@/types";
import { formatDate, getApiErrorMessage } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { DataTable, type ColumnDef } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { RatingStars } from "@/components/shared/rating-stars";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

export default function AdminReviewsPage() {
  const [page, setPage] = useState(1);
  const [isVisible, setIsVisible] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);

  const { data, isLoading, isError, refetch } = useAllReviews({
    page,
    limit: 10,
    isVisible: (isVisible || undefined) as "true" | "false" | undefined,
  });

  const moderateReview = useModerateReview();
  const deleteReview = useDeleteReview();

  const handleToggleVisibility = async (review: Review) => {
    try {
      await moderateReview.mutateAsync({
        id: review._id,
        payload: {
          isVisible: !review.isVisible,
          moderationNote: review.isVisible
            ? "Hidden by administrator"
            : "Restored by administrator",
        },
      });
      toast.success(
        `Review ${!review.isVisible ? "made visible" : "hidden from public"}`,
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Moderation failed"));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteReview.mutateAsync(deleteTarget._id);
      toast.success("Review deleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to delete review"));
    }
  };

  const columns: ColumnDef<Review>[] = [
    {
      key: "customer",
      header: "Customer & Service",
      cell: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.customerName}</p>
          <p className="text-xs text-slate-500">{r.serviceName}</p>
        </div>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      cell: (r) => <RatingStars rating={r.rating} />,
    },
    {
      key: "comment",
      header: "Comment",
      cell: (r) => (
        <p className="max-w-sm text-xs text-slate-600 line-clamp-2">
          {r.comment || "—"}
        </p>
      ),
    },
    {
      key: "visibility",
      header: "Visibility",
      cell: (r) => (
        <StatusBadge status={r.isVisible ? "visible" : "hidden"} />
      ),
    },
    {
      key: "date",
      header: "Date",
      cell: (r) => (
        <span className="text-xs text-slate-500">
          {formatDate(r.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Moderate",
      className: "text-right",
      cell: (r) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleToggleVisibility(r)}
          >
            {r.isVisible ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Hide
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Show
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setDeleteTarget(r)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review Moderation"
        description="Hide inappropriate reviews or remove policy-violating feedback."
        actions={
          <div className="w-48">
            <Select
              value={isVisible}
              onChange={(e) => {
                setIsVisible(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Reviews</option>
              <option value="true">Visible Only</option>
              <option value="false">Hidden Only</option>
            </Select>
          </div>
        }
      />

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          getRowKey={(r) => r._id}
          isLoading={isLoading}
          emptyTitle="No reviews found"
          currentPage={data?.currentPage}
          totalPages={data?.totalPages}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete Review"
        description="Permanently delete this customer review?"
        confirmLabel="Delete"
        isLoading={deleteReview.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
