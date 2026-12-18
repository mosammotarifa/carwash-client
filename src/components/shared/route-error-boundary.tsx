"use client";

import { ErrorState } from "@/components/shared/error-state";

export function RouteErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-12">
      <ErrorState
        title="Unable to load this section"
        message={error.message || "Something went wrong loading this page."}
        onRetry={reset}
      />
    </div>
  );
}
