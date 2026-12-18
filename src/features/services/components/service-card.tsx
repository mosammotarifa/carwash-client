import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { Service } from "@/types";
import { formatCurrency, formatDuration } from "@/lib/utils";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeImage } from "@/components/shared/safe-image";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Card className="group flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative h-44 w-full overflow-hidden">
        <SafeImage
          src={service.image}
          alt={service.name}
          fallbackType="service"
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge className="bg-white/95 text-slate-800 backdrop-blur-xs">
            {service.category || "General"}
          </Badge>
        </div>
      </div>

      <CardContent className="flex-1 p-5">
        <h3 className="text-lg font-semibold text-slate-900 line-clamp-1">
          {service.name}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
          {service.description}
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-500">
          <Clock className="h-3.5 w-3.5 text-sky-600" />
          <span>{formatDuration(service.duration)}</span>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3.5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Starting from
          </p>
          <p className="text-lg font-bold text-slate-900">
            {formatCurrency(service.price)}
          </p>
        </div>
        <Link href={`/services/${service._id}`}>
          <Button size="sm" variant="outline" className="gap-1.5">
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
