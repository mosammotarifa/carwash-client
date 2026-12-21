"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LocateFixed, MapPin, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useBranches, useNearbyBranches } from "@/features/branches/branches.hooks";
import { BranchCard } from "@/features/branches/components/branch-card";
import { useDebounce } from "@/hooks/use-debounce";
import { getApiErrorMessage } from "@/lib/utils";
import { CardGridSkeleton, LoadingSpinner } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function BranchesContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [page, setPage] = useState(1);
  const [coords, setCoords] = useState<{ lng: number; lat: number } | null>(
    null,
  );
  const [locating, setLocating] = useState(false);

  const debouncedSearch = useDebounce(search);
  const debouncedCity = useDebounce(city);
  const debouncedArea = useDebounce(area);

  const { data, isLoading, isError, error: branchesErrorObj, refetch } = useBranches({
    page,
    limit: 9,
    search: debouncedSearch || undefined,
    city: debouncedCity || undefined,
    area: debouncedArea || undefined,
  });

  const {
    data: nearbyData,
    isLoading: nearbyLoading,
    isError: nearbyError,
    error: nearbyErrorObj,
    refetch: refetchNearby,
  } = useNearbyBranches(
    coords ? { lng: coords.lng, lat: coords.lat, maxDistance: 25000, limit: 12 } : null,
  );

  const handleNearby = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lng: pos.coords.longitude, lat: pos.coords.latitude });
        setLocating(false);
        toast.success("Showing nearby branches within 25 km");
      },
      () => {
        setLocating(false);
        toast.error("Location permission denied");
      },
    );
  };

  const resetAll = () => {
    setSearch("");
    setCity("");
    setArea("");
    setCoords(null);
    setPage(1);
  };

  const showingNearby = Boolean(coords);
  const list = showingNearby ? (nearbyData?.data ?? []) : (data?.data ?? []);
  const loading = showingNearby ? nearbyLoading : isLoading;
  const error = showingNearby ? nearbyError : isError;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
            Branch Discovery
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find a Car Wash Branch
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search by city or area, or detect nearby car wash centers around you.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={showingNearby ? "secondary" : "default"}
            onClick={handleNearby}
            isLoading={locating}
          >
            <LocateFixed className="h-4 w-4" />
            Find Near Me
          </Button>
          {showingNearby && (
            <Button variant="outline" onClick={() => setCoords(null)}>
              <X className="h-4 w-4" />
              Clear Location
            </Button>
          )}
        </div>
      </div>

      {!showingNearby && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search branch name or address..."
              className="pl-9"
            />
          </div>
          <Input
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by city (e.g., Dhaka)"
          />
          <Input
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by area (e.g., Banani)"
          />
        </div>
      )}

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState
          message={getApiErrorMessage(
            showingNearby ? nearbyErrorObj : branchesErrorObj,
          )}
          onRetry={() => (showingNearby ? refetchNearby() : refetch())}
        />
      ) : list.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No branches found"
          description="Try broadening your search filters or checking another city."
          action={
            <Button variant="outline" onClick={resetAll}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((branch) => (
              <BranchCard key={branch._id} branch={branch} />
            ))}
          </div>
          {!showingNearby && data && (
            <Pagination
              currentPage={data.currentPage}
              totalPages={data.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function BranchesPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <BranchesContent />
    </Suspense>
  );
}
