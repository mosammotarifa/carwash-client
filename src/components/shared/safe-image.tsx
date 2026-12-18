"use client";

import { useState } from "react";
import {
  Car,
  Droplets,
  Gauge,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  category?: string | null;
  className?: string;
  fallbackType?: "service" | "branch";
}

const CATEGORY_THEMES: Record<
  string,
  { gradient: string; icon: typeof Sparkles; badgeColor: string }
> = {
  exterior: {
    gradient: "from-sky-900 via-sky-800 to-slate-900",
    icon: Droplets,
    badgeColor: "text-sky-300",
  },
  interior: {
    gradient: "from-slate-900 via-indigo-950 to-slate-800",
    icon: Sparkles,
    badgeColor: "text-indigo-300",
  },
  premium: {
    gradient: "from-slate-950 via-amber-950/70 to-slate-900",
    icon: ShieldCheck,
    badgeColor: "text-amber-300",
  },
  special: {
    gradient: "from-zinc-900 via-slate-800 to-emerald-950",
    icon: Wrench,
    badgeColor: "text-emerald-300",
  },
  detailing: {
    gradient: "from-slate-900 via-cyan-950 to-slate-900",
    icon: Gauge,
    badgeColor: "text-cyan-300",
  },
};

export function SafeImage({
  src,
  alt,
  category,
  className,
  fallbackType = "service",
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const trimmed = src?.trim() || "";
  const isValidPath =
    Boolean(trimmed) &&
    failedSrc !== trimmed &&
    (trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:") ||
      trimmed.startsWith("/"));

  if (!isValidPath) {
    const themeKey = (category || "").trim().toLowerCase();
    const theme = CATEGORY_THEMES[themeKey] ?? {
      gradient: "from-slate-900 via-slate-800 to-sky-950",
      icon: fallbackType === "branch" ? Car : Sparkles,
      badgeColor: "text-sky-400",
    };
    const Icon = fallbackType === "branch" ? Car : theme.icon;

    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-gradient-to-br text-white/90",
          theme.gradient,
          className,
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-xs">
          <Icon className={cn("h-6 w-6", theme.badgeColor)} />
        </div>
        <span className="mt-2.5 max-w-[85%] truncate text-xs font-medium text-slate-200">
          {alt}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={trimmed}
      alt={alt}
      onError={() => setFailedSrc(trimmed)}
      className={cn("object-cover", className)}
    />
  );
}
