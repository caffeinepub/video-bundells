import { Skeleton } from "@/components/ui/skeleton";
import { PackageOpen } from "lucide-react";
import { useListPublicBundles, useSearchBundles } from "../hooks/useQueries";
import { BundleCard } from "./BundleCard";
import { OffersSection } from "./OffersSection";
import { ReviewsSection } from "./ReviewsSection";

interface BrowsePageProps {
  searchQuery: string;
  onSelectBundle: (id: string) => void;
}

export function BrowsePage({ searchQuery, onSelectBundle }: BrowsePageProps) {
  const publicQuery = useListPublicBundles();
  const searchResult = useSearchBundles(searchQuery);

  const isSearching = searchQuery.trim().length > 0;
  const bundles = isSearching
    ? (searchResult.data ?? [])
    : (publicQuery.data ?? []);
  const isLoading = isSearching
    ? searchResult.isLoading
    : publicQuery.isLoading;

  return (
    <main>
      {/* Offers section — always visible on browse page */}
      {!isSearching && <OffersSection />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-foreground mb-3">
            {isSearching ? (
              <>
                Search <span className="text-gradient-amber">Results</span>
              </>
            ) : (
              <>
                Discover{" "}
                <span className="text-gradient-amber">Collections</span>
              </>
            )}
          </h1>
          <p className="text-muted-foreground text-lg">
            {isSearching
              ? `Showing results for "${searchQuery}"`
              : "Browse curated video bundles from the community"}
          </p>
        </div>

        {isLoading ? (
          <div
            data-ocid="browse.bundle_grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((k) => (
              <div key={k} className="flex flex-col gap-2">
                <Skeleton className="aspect-video w-full rounded-lg" />
                <Skeleton className="h-5 w-3/4 rounded" />
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : bundles.length === 0 ? (
          <div
            data-ocid="browse.empty_state"
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center mb-5">
              <PackageOpen className="w-10 h-10 text-muted-foreground/50" />
            </div>
            <h2 className="font-display font-semibold text-xl text-foreground mb-2">
              {isSearching ? "No results found" : "No bundles yet"}
            </h2>
            <p className="text-muted-foreground text-sm max-w-xs">
              {isSearching
                ? "Try a different search term"
                : "Be the first to create a video bundle and share it with the world"}
            </p>
          </div>
        ) : (
          <div
            data-ocid="browse.bundle_grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {bundles.map((bundle, i) => (
              <BundleCard
                key={bundle.id}
                bundle={bundle}
                index={i + 1}
                onClick={onSelectBundle}
              />
            ))}
          </div>
        )}
      </div>

      {/* Reviews section — shown on main browse page only */}
      {!isSearching && <ReviewsSection />}
    </main>
  );
}
