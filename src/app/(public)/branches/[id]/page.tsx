"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Sparkles,
  Star,
} from "lucide-react";
import { DAY_NAMES } from "@/constants";
import { useBranch, useBranchServices } from "@/features/branches/branches.hooks";
import { useBranchReviews } from "@/features/reviews/reviews.hooks";
import {
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
} from "@/lib/utils";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { RatingStars } from "@/components/shared/rating-stars";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { BookLinkButton } from "@/components/shared/book-link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BranchDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [reviewPage, setReviewPage] = useState(1);

  const { data: branchRes, isLoading, isError, refetch } = useBranch(id);
  const { data: servicesRes, isLoading: servicesLoading } = useBranchServices(id);
  const { data: reviewsRes } = useBranchReviews(id, reviewPage);

  if (isLoading) return <LoadingSpinner label="Loading branch details..." />;
  if (isError || !branchRes?.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState
          title="Branch not found"
          message="This car wash branch is unavailable or does not exist."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const branch = branchRes.data;
  const services = servicesRes?.data ?? [];
  const reviews = reviewsRes?.data ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href="/branches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all branches
      </Link>

      {/* Branch Header */}
      <Card className="overflow-hidden">
        <div className="relative h-56 w-full sm:h-72">
          <SafeImage
            src={branch.coverImage || branch.logo}
            alt={branch.name}
            fallbackType="branch"
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="text-white">
              <div className="flex items-center gap-2">
                <Badge className="bg-sky-600 text-white border-none">
                  {branch.city}
                </Badge>
                <div className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-xs">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>
                    {branch.averageRating
                      ? `${branch.averageRating.toFixed(1)} (${branch.totalReviews ?? 0})`
                      : "New Branch"}
                  </span>
                </div>
              </div>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                {branch.name}
              </h1>
            </div>

            <BookLinkButton
              href={`/customer/bookings/new?branchId=${branch._id}`}
              size="lg"
              className="gap-2"
            >
              Book Appointment
              <ArrowRight className="h-4 w-4" />
            </BookLinkButton>
          </div>
        </div>

        <CardContent className="grid gap-6 p-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              About This Branch
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {branch.description ||
                "Verified partner car wash branch offering professional exterior and interior detailing."}
            </p>
          </div>
          <div className="space-y-2.5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <span>
                {branch.address}, {branch.area}, {branch.city}
                {branch.postalCode ? ` (${branch.postalCode})` : ""}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-sky-600" />
              <span>{branch.phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-sky-600" />
              <span>{branch.email}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Branch Services & Operating Hours */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-slate-900">
            Available Services & Branch Pricing
          </h2>
          {servicesLoading ? (
            <LoadingSpinner label="Loading branch services..." />
          ) : services.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No services listed yet"
              description="This branch hasn't enabled any services yet."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {services.map((svc) => (
                <Card key={svc._id} className="flex flex-col justify-between">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="secondary" className="mb-1.5">
                          {svc.category || "Service"}
                        </Badge>
                        <h3 className="font-semibold text-slate-900">
                          {svc.name}
                        </h3>
                      </div>
                      <p className="text-lg font-bold text-sky-700">
                        {formatCurrency(svc.price)}
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {svc.description}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5 text-sky-600" />
                        {formatDuration(svc.duration)}
                      </span>
                      <BookLinkButton
                        href={`/customer/bookings/new?branchId=${branch._id}&serviceId=${svc.serviceId}`}
                        size="sm"
                      >
                        Select
                      </BookLinkButton>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Operating Hours */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Operating Hours</CardTitle>
          </CardHeader>
          <CardContent>
            {branch.openingHours && branch.openingHours.length > 0 ? (
              <ul className="space-y-2.5 text-sm">
                {branch.openingHours
                  .slice()
                  .sort((a, b) => a.day - b.day)
                  .map((entry) => (
                    <li
                      key={entry.day}
                      className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 last:pb-0"
                    >
                      <span className="font-medium text-slate-700">
                        {DAY_NAMES[entry.day] ?? `Day ${entry.day}`}
                      </span>
                      {entry.isOpen ? (
                        <span className="text-slate-600">
                          {formatTime(entry.openTime)} –{" "}
                          {formatTime(entry.closeTime)}
                        </span>
                      ) : (
                        <Badge variant="secondary">Closed</Badge>
                      )}
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                Operating hours will be displayed once configured by the branch.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reviews */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Branch Reviews</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              {reviewsRes?.totalReviews ?? 0} verified reviews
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
              description="Be the first customer to review this branch after your wash!"
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {reviews.map((r) => (
                <div key={r._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {r.customerName}
                      </p>
                      {r.serviceName && (
                        <p className="text-xs text-slate-400">
                          Service: {r.serviceName}
                        </p>
                      )}
                    </div>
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
