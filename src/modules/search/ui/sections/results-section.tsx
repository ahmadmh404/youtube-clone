"use client";

import { DEFAULT_LIMIT } from "@/constants";
import { useRouter } from "next/navigation";
import { SearchXIcon } from "lucide-react";
import { useTRPC } from "@/trpc/trpc-client";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";

import {
  VideoRowCard,
  VideoRowCardSkeleton,
} from "@/modules/videos/ui/components/video-row-card";
import {
  VideoGridCard,
  VideoGridCardSkeleton,
} from "@/modules/videos/ui/components/video-grid-card";
import { InfiniteScroll } from "@/components/infinite-scroll";
import { Suspense } from "react";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import { EmptyState } from "@/components/ui/empty-state";

interface ResultsSectionProps {
  query?: string;
  categoryId?: string;
}

export function ResultsSection(props: ResultsSectionProps) {
  return (
    <Suspense
      // This is for treating every new combination of these two as a new request
      key={`${props.categoryId}-${props.query}`}
      fallback={<ResultsSectionSkeleton />}
    >
      <ErrorBoundary errorComponent={(err) => <div>Error..</div>}>
        <ResultsSectionSuspense {...props} />
      </ErrorBoundary>
    </Suspense>
  );
}

function ResultsSectionSuspense({ categoryId, query }: ResultsSectionProps) {
  const router = useRouter();
  const trpc = useTRPC();
  const resultsQuery = useSuspenseInfiniteQuery(
    trpc.search.getMany.infiniteQueryOptions(
      { query, categoryId, limit: DEFAULT_LIMIT },
      { getNextPageParam: (page) => page.nextCursor },
    ),
  );

  const results = resultsQuery.data.pages.flatMap((page) => page.items) || [];

  const hasSearchQuery = query && query.trim().length > 0;
  const showEmptyState = hasSearchQuery && resultsQuery.isSuccess && !resultsQuery.isError && results.length === 0;

  const handleClearSearch = () => {
    const url = new URL("/search", window.location.origin);
    if (categoryId) {
      url.searchParams.set("categoryId", categoryId);
    }
    router.push(url.toString());
  };

  if (showEmptyState) {
    return (
      <EmptyState
        heading={`No results for "${query}"`}
        description="Try different keywords"
        icon={SearchXIcon}
        action={{
          label: "Clear and search again",
          onClick: handleClearSearch,
        }}
      />
    );
  }

  return (
    <div>
      <div className="flex md:hidden flex-col gap-4 gap-y-10">
        {results.map((video) => (
          <VideoGridCard key={video.id} data={video} />
        ))}
      </div>
      <div className="hidden md:flex flex-col gap-4">
        {results.map((video) => (
          <VideoRowCard key={video.id} data={video} />
        ))}
      </div>

      <InfiniteScroll
        hasNextPage={resultsQuery.hasNextPage}
        isFetchingNextPage={resultsQuery.isFetchingNextPage}
        fetchNextPage={resultsQuery.fetchNextPage}
      />
    </div>
  );
}

function ResultsSectionSkeleton() {
  return (
    <div>
      <div className="hidden flex-col gap-4 md:flex">
        {Array.from({ length: 5 }).map((_, index) => (
          <VideoRowCardSkeleton key={index} />
        ))}
      </div>

      <div className="md:hidden flex flex-col gap-4 p-4 pt-6">
        {Array.from({ length: 5 }).map((_, index) => (
          <VideoGridCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
