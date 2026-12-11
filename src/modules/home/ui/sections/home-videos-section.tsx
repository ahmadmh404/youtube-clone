"use client";

import { Suspense } from "react";
import { useUser } from "@clerk/nextjs";
import { VideoIcon } from "lucide-react";

import { DEFAULT_LIMIT } from "@/constants";
import { InfiniteScroll } from "@/components/infinite-scroll";

import {
  VideoGridCard,
  VideoGridCardSkeleton,
} from "@/modules/videos/ui/components/video-grid-card";
import { ErrorBoundary } from "next/dist/client/components/error-boundary";
import { useTRPC } from "@/trpc/trpc-client";
import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/ui/empty-state";

interface HomeVideosSectionProps {
  categoryId?: string;
}

export const HomeVideosSection = (props: HomeVideosSectionProps) => {
  return (
    <Suspense key={props.categoryId} fallback={<HomeVideosSectionSkeleton />}>
      <ErrorBoundary errorComponent={(err) => <p>Error</p>}>
        <HomeVideosSectionSuspense {...props} />
      </ErrorBoundary>
    </Suspense>
  );
};

export const HomeVideosSectionSkeleton = () => {
  return (
    <div className="gap-4 gap-y-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 [@media(min-width:1920px)]:grid-cols-5 [@media(min-width:2200px)]:grid-cols-6">
      {Array.from({ length: 18 }).map((_, index) => (
        <VideoGridCardSkeleton key={index} />
      ))}
    </div>
  );
};

const HomeVideosSectionSuspense = ({ categoryId }: HomeVideosSectionProps) => {
  const trpc = useTRPC();
  const { isLoaded } = useUser();
  const { data: videos, isSuccess, isError, ...query } = useSuspenseInfiniteQuery(
    trpc.videos.getMany.infiniteQueryOptions(
      { categoryId, limit: DEFAULT_LIMIT },
      {
        getNextPageParam: (lastPage) => lastPage.nextCursor,
      },
    ),
  );

  const videoItems = videos?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div>
      {isSuccess && !isError && videoItems.length === 0 && isLoaded ? (
        <EmptyState
          heading="No videos yet"
          description="Upload a video to get started"
          icon={VideoIcon}
          action={{
            label: "Upload your first video",
            href: "/upload",
          }}
        />
      ) : (
        <>
          <div className="gap-4 gap-y-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 [@media(min-width:1920px)]:grid-cols-5 [@media(min-width:2200px)]:grid-cols-6">
            {videoItems.map((video) => (
              <VideoGridCard key={video.id} data={video} />
            ))}
          </div>
          <InfiniteScroll
            hasNextPage={query.hasNextPage}
            isFetchingNextPage={query.isFetchingNextPage}
            fetchNextPage={query.fetchNextPage}
          />
        </>
      )}
    </div>
  );
};
