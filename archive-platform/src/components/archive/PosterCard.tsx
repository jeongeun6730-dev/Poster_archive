// src/components/archive/PosterCard.tsx
'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useInView } from 'react-intersection-observer';
import { useArchiveStore } from '@/lib/store';
import type { Poster } from '@/types';
import clsx from 'clsx';

interface PosterCardProps {
  poster: Poster;
  index: number;
}

export default function PosterCard({ poster, index }: PosterCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { selectPoster } = useArchiveStore();

  const { ref, inView } = useInView({
    triggerOnce: true,
    rootMargin: '200px',
  });

  const aspectRatio = poster.height && poster.width
    ? poster.height / poster.width
    : 1.414; // A4 default

  return (
    <article
      ref={ref}
      className="relative bg-white cursor-pointer group"
      style={{ animationDelay: `${Math.min(index % 10, 8) * 40}ms` }}
      onClick={() => selectPoster(poster.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && selectPoster(poster.id)}
      aria-label={`View poster: ${poster.title}`}
    >
      {/* Image wrapper with preserved aspect ratio */}
      <div
        className="relative overflow-hidden"
        style={{ paddingBottom: `${aspectRatio * 100}%` }}
      >
        {/* Skeleton */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-grey-50" />
        )}

        {inView && (
          <Image
            src={poster.thumbnailUrl ?? poster.imageUrl}
            alt={poster.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1400px) 25vw, 20vw"
            className={clsx(
              'object-cover transition-opacity duration-600',
              imageLoaded ? 'opacity-100' : 'opacity-0'
            )}
            onLoad={() => setImageLoaded(true)}
            loading="lazy"
          />
        )}

        {/* Hover overlay */}
        <div
          className={clsx(
            'absolute inset-0 bg-baby-blue-light transition-opacity duration-400',
            isHovered ? 'opacity-20' : 'opacity-0'
          )}
          aria-hidden="true"
        />
      </div>

      {/* Metadata strip */}
      <div className="p-4 border-t border-grey-100">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-grey-900 truncate leading-snug">
            {poster.title}
          </h3>
          <span className="label-caps text-grey-300 flex-none mt-0.5">
            {poster.category}
          </span>
        </div>
        {poster.hashtags?.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {poster.hashtags.slice(0, 3).map((tag) => (
              <span key={tag} className="label-caps text-grey-400">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
