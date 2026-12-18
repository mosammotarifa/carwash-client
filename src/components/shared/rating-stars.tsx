"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export function RatingStars({
  rating,
  max = 5,
  size = "sm",
  interactive = false,
  onChange,
}: RatingStarsProps) {
  const iconSize =
    size === "lg" ? "h-6 w-6" : size === "md" ? "h-5 w-5" : "h-4 w-4";

  return (
    <div className="inline-flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, idx) => {
        const starValue = idx + 1;
        const filled = starValue <= Math.round(rating);
        return (
          <button
            key={starValue}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(starValue)}
            className={cn(
              interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default",
            )}
            aria-label={`Rate ${starValue} out of ${max}`}
          >
            <Star
              className={cn(
                iconSize,
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "fill-slate-100 text-slate-300",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
