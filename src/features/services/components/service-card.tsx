import Link from "next/link";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import type { Service } from "@/types";
import { formatCurrency, formatDuration } from "@/lib/utils";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookLinkButton } from "@/components/shared/book-link-button";
import { SafeImage } from "@/components/shared/safe-image";

interface ServiceCardProps {
  service: Service;
  previewOnly?: boolean;
}

export function ServiceCard({ service, previewOnly = false }: ServiceCardProps) {
  const hasPrice = Number.isFinite(Number(service.price)) && Number(service.price) > 0;
  const priceLabel = hasPrice ? formatCurrency(Number(service.price)) : "Price TBD";

  return (
    <Card className="group flex flex-col overflow-hidden border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
        <SafeImage
          src={service.image}
          alt={service.name || "Car Wash Service"}
          category={service.category}
          fallbackType="service"
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-slate-950/30" />

        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
          <Badge className="border-white/20 bg-white/95 text-slate-900 shadow-xs backdrop-blur-xs">
            {service.category || "General"}
          </Badge>
          <span className="rounded-full bg-sky-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
            {priceLabel}
          </span>
        </div>

        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-medium text-white/95">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/60 px-2.5 py-1 backdrop-blur-xs">
            <Clock className="h-3.5 w-3.5 text-sky-400" />
            {formatDuration(service.duration)}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-200">
            <Sparkles className="h-3 w-3 text-sky-400" />
            Pro Care
          </span>
        </div>
      </div>

      <CardContent className="flex-1 p-5 space-y-2">
        <h3 className="text-lg font-bold tracking-tight text-slate-900 line-clamp-1">
          {service.name || "Untitled Service"}
        </h3>
        <p className="text-sm leading-relaxed text-slate-600 line-clamp-2">
          {service.description ||
            "Complete automotive cleaning and protection tailored to your vehicle."}
        </p>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Starting Price
          </p>
          <p className="text-lg font-extrabold text-slate-900">{priceLabel}</p>
        </div>

        {previewOnly ? (
          <Button size="sm" type="button" disabled>
            Book Now
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Link href={`/services/${service._id}`}>
              <Button size="sm" variant="outline">
                Details
              </Button>
            </Link>
            <BookLinkButton
              href={`/customer/bookings/new?serviceId=${service._id}`}
              size="sm"
              className="gap-1"
            >
              Book
              <ArrowRight className="h-3.5 w-3.5" />
            </BookLinkButton>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
