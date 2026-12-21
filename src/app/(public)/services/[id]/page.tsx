"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, MessageSquare, Tag } from "lucide-react";
import { useService } from "@/features/services/services.hooks";
import { useServiceReviews } from "@/features/reviews/reviews.hooks";
import { formatCurrency, formatDate, formatDuration } from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { RatingStars } from "@/components/shared/rating-stars";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookLinkButton } from "@/components/shared/book-link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ServiceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [reviewPage, setReviewPage] = useState(1);

  const { data: serviceRes, isLoading, isError, refetch } = useService(id);
  const { data: reviewsRes } = useServiceReviews(id, reviewPage);

  if (isLoading) return <LoadingSpinner label="Loading service details..." />;
  if (isError || !serviceRes?.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState
          title="Service not found"
          message="We couldn't load this car wash service."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const service = serviceRes.data;
  const reviews = reviewsRes?.data ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all services
      </Link>

      <Card className="overflow-hidden">
        <div className="grid md:grid-cols-2">
          <div className="h-72 md:h-full">
            <SafeImage
              src={service.image}
              alt={service.name}
              category={service.category}
              fallbackType="service"
              className="h-full w-full"
            />
          </div>
          <CardContent className="flex flex-col justify-between p-6 sm:p-8 space-y-6">
            <div className="space-y-4">
              <Badge>{service.category || "General"}</Badge>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                {service.name}
              </h1>
              <p className="text-sm leading-relaxed text-slate-600">
                {service.description}
              </p>

              <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Tag className="h-3.5 w-3.5 text-sky-600" />
                    Starting Price
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {formatCurrency(service.price)}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-sky-600" />
                    Est. Duration
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {formatDuration(service.duration)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <BookLinkButton
                href={`/customer/bookings/new?serviceId=${service._id}`}
                size="lg"
                className="flex-1 gap-2"
              >
                Book This Service
                <ArrowRight className="h-4 w-4" />
              </BookLinkButton>
              <Link href="/branches">
                <Button size="lg" variant="outline">
                  Find a Branch
                </Button>
              </Link>
            </div>
          </CardContent>
        </div>
      </Card>

      {/* Reviews */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Customer Reviews</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              {reviewsRes?.totalReviews ?? 0} verified reviews • Average{" "}
              {reviewsRes?.averageRating ?? 0} / 5
            </p>
          </div>
          {reviewsRes?.averageRating ? (
            <RatingStars rating={reviewsRes.averageRating} size="md" />
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          {reviews.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No reviews yet"
              description="Completed appointments for this service will appear here."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {reviews.map((r) => (
                <div key={r._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900">
                      {r.customerName}
                    </p>
                    <span className="text-xs text-slate-400">
                      {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <RatingStars rating={r.rating} />
                  {r.comment && (
                    <p className="text-sm text-slate-600">{r.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {reviewsRes && (
            <Pagination
              currentPage={reviewsRes.currentPage}
              totalPages={reviewsRes.totalPages}
              onPageChange={setReviewPage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
