import Link from "next/link";
import { ArrowRight, MapPin, Phone, Star } from "lucide-react";
import type { Branch, NearbyBranch } from "@/types";
import { formatDistance } from "@/lib/utils";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookLinkButton } from "@/components/shared/book-link-button";
import { SafeImage } from "@/components/shared/safe-image";

export function BranchCard({ branch }: { branch: Branch | NearbyBranch }) {
  const distanceMeters =
    "distanceMeters" in branch ? branch.distanceMeters : undefined;

  return (
    <Card className="group flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative h-44 w-full overflow-hidden">
        <SafeImage
          src={branch.coverImage || branch.logo}
          alt={branch.name}
          fallbackType="branch"
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        {distanceMeters !== undefined && (
          <div className="absolute right-3 top-3">
            <Badge className="bg-sky-600 text-white border-none">
              {formatDistance(distanceMeters)}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="flex-1 p-5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-900 line-clamp-1">
            {branch.name}
          </h3>
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>
              {branch.averageRating ? branch.averageRating.toFixed(1) : "New"}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-600 line-clamp-2">
          {branch.description || "Professional full-service car care center."}
        </p>

        <div className="space-y-1.5 pt-1 text-xs text-slate-500">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span className="line-clamp-1">
              {branch.address}, {branch.area}, {branch.city}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span>{branch.phone}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3.5">
        <span className="text-xs font-medium text-slate-500">
          {branch.totalReviews ?? 0} reviews
        </span>
        <div className="flex items-center gap-2">
          <Link href={`/branches/${branch._id}`}>
            <Button size="sm" variant="outline">
              Explore
            </Button>
          </Link>
          <BookLinkButton
            href={`/customer/bookings/new?branchId=${branch._id}`}
            size="sm"
            className="gap-1"
          >
            Book
            <ArrowRight className="h-3.5 w-3.5" />
          </BookLinkButton>
        </div>
      </CardFooter>
    </Card>
  );
}
