"use client";

import { useState } from "react";
import { Car, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackType?: "service" | "branch";
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackType = "service",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  const isExternalOrValid =
    Boolean(src) &&
    !hasError &&
    (src!.startsWith("http://") ||
      src!.startsWith("https://") ||
      src!.startsWith("data:"));

  if (!isExternalOrValid) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 text-white/90",
          className,
        )}
      >
        {fallbackType === "branch" ? (
          <Car className="h-10 w-10 text-sky-400" />
        ) : (
          <Sparkles className="h-10 w-10 text-sky-400" />
        )}
        <span className="mt-2 max-w-[85%] truncate text-xs font-medium text-slate-300">
          {alt}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src!}
      alt={alt}
      onError={() => setHasError(true)}
      className={cn("object-cover", className)}
    />
  );
}
