// src/components/archive/PosterDetail.tsx
'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useArchiveStore } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { getPosterById, deletePoster } from '@/lib/posters';
import { deleteStorageFile } from '@/lib/storage';
import type { Poster } from '@/types';
import clsx from 'clsx';

interface Props {
  onEdit: (poster: Poster) => void;
}

export default function PosterDetail({ onEdit }: Props) {
  const { selectedPosterId, selectPoster, removePoster, posters } = useArchiveStore();
  const { canEdit } = useAuth();
  const [poster, setPoster] = useState<Poster | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!selectedPosterId) {
      setPoster(null);
      setImageLoaded(false);
      setConfirmDelete(false);
      return;
    }
    // Try store cache first
    const cached = posters.find((p) => p.id === selectedPosterId);
    if (cached) {
      setPoster(cached);
    } else {
      getPosterById(selectedPosterId).then(setPoster);
    }
  }, [selectedPosterId, posters]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') selectPoster(null);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [selectPoster]);

  // Lock scroll
  useEffect(() => {
    if (selectedPosterId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [selectedPosterId]);

  if (!selectedPosterId) return null;

  const handleDelete = async () => {
    if (!poster) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setIsDeleting(true);
    try {
      await deletePoster(poster.id);
      await Promise.allSettled([
        deleteStorageFile(poster.imageStoragePath),
        poster.thumbnailStoragePath
          ? deleteStorageFile(poster.thumbnailStoragePath)
          : Promise.resolve(),
      ]);
      removePoster(poster.id);
      selectPoster(null);
    } catch (err) {
      console.error('Delete failed:', err);
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="overlay fade-in flex items-start overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) selectPoster(null);
      }}
      role="dialog"
      aria-modal="true"
      aria-label={poster?.title ?? 'Poster detail'}
    >
      <div className="swiss-container py-12 w-full">
        {/* Close */}
        <div className="flex items-center justify-between mb-10">
          <button
            onClick={() => selectPoster(null)}
            className="label-caps text-grey-400 hover:text-grey-900 transition-colors duration-300"
          >
            ← Back
          </button>
          <span className="label-caps text-grey-300">
            {poster?.category?.toUpperCase()}
          </span>
        </div>

        {poster ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Poster image — 8 columns */}
            <div className="lg:col-span-8">
              <div className="relative bg-grey-50">
                {!imageLoaded && (
                  <div
                    className="bg-grey-50 animate-pulse"
                    style={{ paddingBottom: '141.4%' }}
                  />
                )}
                <Image
                  src={poster.imageUrl}
                  alt={poster.title}
                  width={poster.width || 1240}
                  height={poster.height || 1754}
                  className={clsx(
                    'w-full h-auto transition-opacity duration-600',
                    imageLoaded ? 'opacity-100' : 'opacity-0 absolute inset-0'
                  )}
                  onLoad={() => setImageLoaded(true)}
                  priority
                  quality={95}
                />
              </div>
            </div>

            {/* Metadata — 4 columns */}
            <div className="lg:col-span-4 flex flex-col gap-8 lg:pt-2">
              <div>
                <p className="label-caps text-grey-300 mb-2">Title</p>
                <h1 className="text-2xl font-medium text-grey-900 leading-snug">
                  {poster.title}
                </h1>
              </div>

              {poster.description && (
                <div>
                  <p className="label-caps text-grey-300 mb-2">Description</p>
                  <p className="text-sm text-grey-700 leading-relaxed whitespace-pre-wrap">
                    {poster.description}
                  </p>
                </div>
              )}

              {poster.hashtags?.length > 0 && (
                <div>
                  <p className="label-caps text-grey-300 mb-3">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {poster.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="label-caps text-grey-500 bg-grey-50 border border-grey-100 px-3 py-1.5"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-grey-100 pt-6">
                <p className="label-caps text-grey-300 mb-1">Category</p>
                <p className="label-caps text-grey-700">{poster.category}</p>
              </div>

              <div>
                <p className="label-caps text-grey-300 mb-1">Dimensions</p>
                <p className="label-caps text-grey-500">
                  {poster.width} × {poster.height} px
                </p>
              </div>

              {/* Actions — permission-gated */}
              {canEdit(poster.uploaderId) && (
                <div className="flex gap-3 mt-auto pt-6 border-t border-grey-100">
                  <button
                    onClick={() => onEdit(poster)}
                    className="label-caps flex-1 text-centre py-3 border border-grey-200 text-grey-700 hover:border-grey-400 hover:bg-grey-50 transition-all duration-300"
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className={clsx(
                      'label-caps flex-1 py-3 border transition-all duration-300',
                      confirmDelete
                        ? 'border-red-300 text-red-600 bg-red-50 hover:bg-red-100'
                        : 'border-grey-200 text-grey-700 hover:border-grey-400 hover:bg-grey-50'
                    )}
                  >
                    {isDeleting ? 'Deleting…' : confirmDelete ? 'Confirm?' : 'Delete'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-40">
            <span className="label-caps text-grey-400 animate-pulse">Loading</span>
          </div>
        )}
      </div>
    </div>
  );
}
