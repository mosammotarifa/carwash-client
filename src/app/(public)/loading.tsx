import { CardGridSkeleton } from "@/components/shared/loading-spinner";

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <CardGridSkeleton count={6} />
    </div>
  );
}
