"use client";

import { useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { SERVICE_CATEGORIES } from "@/constants";
import { useServices } from "@/features/services/services.hooks";
import { ServiceCard } from "@/features/services/components/service-card";
import { useDebounce } from "@/hooks/use-debounce";
import { getApiErrorMessage } from "@/lib/utils";
import { CardGridSkeleton } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function ServicesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError, error, refetch } = useServices({
    page,
    limit: 9,
    search: debouncedSearch || undefined,
    category: category || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
  });

  const handleReset = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
          Car Care Catalog
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Car Wash & Detailing Services
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Explore our global wash packages. Final branch-specific pricing and
          durations are displayed when selecting your preferred branch.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search services..."
            className="pl-9"
          />
        </div>

        <Select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {SERVICE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>

        <Input
          type="number"
          min={0}
          value={minPrice}
          onChange={(e) => {
            setMinPrice(e.target.value);
            setPage(1);
          }}
          placeholder="Min price"
        />

        <div className="flex gap-2">
          <Input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Max price"
          />
          {(search || category || minPrice || maxPrice) && (
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : isError ? (
        <ErrorState
          message={getApiErrorMessage(error)}
          onRetry={() => refetch()}
        />
      ) : (data?.data ?? []).length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No services match your filters"
          description="Try clearing your search or adjusting the price range."
          action={
            <Button variant="outline" onClick={handleReset}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data!.data.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
          <Pagination
            currentPage={data!.currentPage}
            totalPages={data!.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
