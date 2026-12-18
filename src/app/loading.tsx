import { LoadingSpinner } from "@/components/shared/loading-spinner";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <LoadingSpinner label="Loading SparkWash..." />
    </div>
  );
}
