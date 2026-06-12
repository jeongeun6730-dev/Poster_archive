// src/components/archive/ArchiveGrid.tsx
'use client';

import { useEffect } from 'react';
import { useArchiveStore } from '@/lib/store';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import PosterCard from './PosterCard';
import clsx from 'clsx';

export default function ArchiveGrid() {
  const {
    posters,
    isLoading,
    isFetchingMore,
    hasMore,
    fetchPosters,
    fetchMore,
    activeCategory,
  } = useArchiveStore();

  // Initial load & refetch on category change
  useEffect(() => {
    fetchPosters();
  }, [activeCategory]);

  const sentinelRef = useInfiniteScroll(fetchMore, hasMore, isFetchingMore);

  // Empty state
  if (!isLoading && posters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-40 fade-in">
        <p className="label-caps text-grey-300 mb-3">No posters yet</p>
        <p className="text-sm text-grey-400">Upload the first work to this category.</p>
      </div>
    );
  }

  return (
    <main>
      {/* Archive count bar */}
      <div className="swiss-container py-4 flex items-center justify-between">
        <span className="label-caps text-grey-400">
          {posters.length > 0 ? `${posters.length} works` : '—'}
        </span>
        <span className="label-caps text-grey-300 hidden sm:block">
          {activeCategory === 'all' ? 'All categories' : activeCategory.toUpperCase()}
        </span>
      </div>

      {/* The Grid — Swiss strict: no masonry, uniform columns */}
      <div className="poster-grid stagger-children">
        {isLoading
          ? Array.from({ length: 10 }).map((_, i) => (
              <div
                key={`skel-${i}`}
                className="bg-white"
                style={{ paddingBottom: '141.4%' }}
              >
                <div className="h-full bg-grey-50 animate-pulse" />
              </div>
            ))
          : posters.map((poster, i) => (
              <PosterCard key={poster.id} poster={poster} index={i} />
            ))}
      </div>

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-1" aria-hidden="true" />

      {/* Load-more indicator */}
      {isFetchingMore && (
        <div className="flex items-center justify-center py-12">
          <span className="label-caps text-grey-400 animate-pulse">
            Loading
          </span>
        </div>
      )}

      {/* End of archive */}
      {!hasMore && posters.length > 0 && (
        <div className="flex items-center justify-center py-16 gap-6">
          <div className="h-px flex-1 bg-grey-100 max-w-xs" />
          <span className="label-caps text-grey-300">End of archive</span>
          <div className="h-px flex-1 bg-grey-100 max-w-xs" />
        </div>
      )}
    </main>
  );
}
