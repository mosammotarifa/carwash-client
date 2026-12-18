"use client";

import { RouteErrorBoundary } from "@/components/shared/route-error-boundary";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4">
      <RouteErrorBoundary error={error} reset={reset} />
    </div>
  );
}
