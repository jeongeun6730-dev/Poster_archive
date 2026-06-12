// src/components/archive/UploadModal.tsx
'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useArchiveStore } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { createPoster } from '@/lib/posters';
import {
  uploadPosterFile,
  uploadThumbnail,
  generateThumbnail,
  getImageDimensions,
} from '@/lib/storage';
import type { UploadProgress, PosterCategory } from '@/types';
import clsx from 'clsx';

const CATEGORIES: Exclude<PosterCategory, 'all'>[] = ['form', 'typo', 'image'];
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

interface FormData {
  title: string;
  description: string;
  hashtags: string;
  category: Exclude<PosterCategory, 'all'>;
}

export default function UploadModal() {
  const { isUploadOpen, setUploadOpen, addPoster } = useArchiveStore();
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({
    title: '',
    description: '',
    hashtags: '',
    category: 'form',
  });
  const [progress, setProgress] = useState<UploadProgress>({
    phase: 'idle',
    progress: 0,
    message: '',
  });

  const onDrop = useCallback((accepted: File[]) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
    // Auto-fill title from filename
    const name = f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
    setForm((prev) => ({ ...prev, title: prev.title || name }));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/webp': [],
      'image/tiff': [],
    },
    maxFiles: 1,
    maxSize: MAX_FILE_SIZE,
  });

  const handleClose = () => {
    if (progress.phase === 'uploading' || progress.phase === 'saving') return;
    setFile(null);
    setPreview(null);
    setForm({ title: '', description: '', hashtags: '', category: 'form' });
    setProgress({ phase: 'idle', progress: 0, message: '' });
    setUploadOpen(false);
  };

  const handleSubmit = async () => {
    if (!file || !user || !form.title.trim()) return;

    try {
      setProgress({ phase: 'uploading', progress: 0, message: 'Uploading original…' });

      const [dims, original] = await Promise.all([
        getImageDimensions(file),
        uploadPosterFile(file, user.uid, (pct) =>
          setProgress({ phase: 'uploading', progress: pct, message: `Uploading… ${pct}%` })
        ),
      ]);

      setProgress({ phase: 'processing', progress: 100, message: 'Generating thumbnail…' });
      const thumbFile = await generateThumbnail(file, 800);
      const thumb = await uploadThumbnail(thumbFile, user.uid);

      setProgress({ phase: 'saving', progress: 100, message: 'Saving to archive…' });
      const hashtags = form.hashtags
        .split(/[\s,#]+/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      const id = await createPoster({
        title: form.title.trim(),
        description: form.description.trim(),
        hashtags,
        category: form.category,
        imageUrl: original.url,
        imageStoragePath: original.storagePath,
        thumbnailUrl: thumb.url,
        thumbnailStoragePath: thumb.storagePath,
        width: dims.width,
        height: dims.height,
        fileSize: file.size,
        uploaderId: user.uid,
        uploaderEmail: user.email ?? '',
        index: Date.now(),
      });

      // Optimistic update — add to store
      addPoster({
        id,
        title: form.title.trim(),
        description: form.description.trim(),
        hashtags,
        category: form.category,
        imageUrl: original.url,
        imageStoragePath: original.storagePath,
        thumbnailUrl: thumb.url,
        thumbnailStoragePath: thumb.storagePath,
        width: dims.width,
        height: dims.height,
        fileSize: file.size,
        uploaderId: user.uid,
        uploaderEmail: user.email ?? '',
        createdAt: new Date(),
        updatedAt: new Date(),
        index: Date.now(),
      });

      setProgress({ phase: 'done', progress: 100, message: 'Added to archive.' });
      setTimeout(handleClose, 1200);
    } catch (err: any) {
      setProgress({
        phase: 'error',
        progress: 0,
        message: '',
        error: err?.message ?? 'Upload failed. Try again.',
      });
    }
  };

  if (!isUploadOpen) return null;

  const isBusy = progress.phase === 'uploading' || progress.phase === 'processing' || progress.phase === 'saving';
  const isDone = progress.phase === 'done';

  return (
    <div className="overlay fade-in flex items-start overflow-y-auto">
      <div className="swiss-container py-12 w-full max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-xl font-medium text-grey-900">Add to archive</h2>
          {!isBusy && (
            <button
              onClick={handleClose}
              className="label-caps text-grey-400 hover:text-grey-900 transition-colors duration-300"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Drop zone */}
          <div>
            <div
              {...getRootProps()}
              className={clsx(
                'relative border transition-all duration-300 cursor-pointer',
                'flex flex-col items-center justify-center text-centre',
                isDragActive
                  ? 'border-baby-blue-mid bg-baby-blue-light'
                  : 'border-grey-200 hover:border-grey-400 bg-grey-50',
                preview ? 'p-0 overflow-hidden' : 'p-10'
              )}
              style={{ aspectRatio: '1 / 1.414' }}
            >
              <input {...getInputProps()} />
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-full object-contain"
                />
              ) : (
                <>
                  <div className="w-8 h-8 border border-grey-300 flex items-center justify-center mb-4">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1" className="text-grey-400" />
                    </svg>
                  </div>
                  <p className="label-caps text-grey-400 mb-1">
                    {isDragActive ? 'Drop here' : 'Drop poster here'}
                  </p>
                  <p className="label-caps text-grey-300">
                    JPG · PNG · WebP · TIFF
                  </p>
                  <p className="label-caps text-grey-300 mt-1">Up to 100 MB</p>
                </>
              )}
            </div>

            {file && (
              <p className="label-caps text-grey-400 mt-2">
                {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB
              </p>
            )}
          </div>

          {/* Form */}
          <div className="flex flex-col gap-6">
            {/* Title */}
            <div>
              <label className="label-caps text-grey-400 block mb-2">
                Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Poster title"
                className="w-full border border-grey-200 bg-white px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none placeholder:text-grey-300 transition-colors duration-300"
                disabled={isBusy}
              />
            </div>

            {/* Description */}
            <div>
              <label className="label-caps text-grey-400 block mb-2">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of the work"
                rows={4}
                className="w-full border border-grey-200 bg-white px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none resize-none placeholder:text-grey-300 transition-colors duration-300"
                disabled={isBusy}
              />
            </div>

            {/* Hashtags */}
            <div>
              <label className="label-caps text-grey-400 block mb-2">
                Tags
              </label>
              <input
                type="text"
                value={form.hashtags}
                onChange={(e) => setForm({ ...form, hashtags: e.target.value })}
                placeholder="swiss minimalism poster"
                className="w-full border border-grey-200 bg-white px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none placeholder:text-grey-300 transition-colors duration-300"
                disabled={isBusy}
              />
              <p className="label-caps text-grey-300 mt-1.5">Separate with spaces or commas</p>
            </div>

            {/* Category */}
            <div>
              <label className="label-caps text-grey-400 block mb-2">
                Category
              </label>
              <div className="flex gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setForm({ ...form, category: cat })}
                    disabled={isBusy}
                    className={clsx(
                      'label-caps flex-1 py-3 border transition-all duration-300',
                      form.category === cat
                        ? 'border-grey-900 bg-grey-900 text-white'
                        : 'border-grey-200 text-grey-600 hover:border-grey-400'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Progress */}
            {progress.phase !== 'idle' && (
              <div className="fade-in">
                {isBusy && (
                  <div className="h-px bg-grey-100 w-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-grey-900 transition-all duration-400"
                      style={{ width: `${progress.progress}%` }}
                    />
                  </div>
                )}
                {isDone ? (
                  <p className="label-caps text-accent">{progress.message}</p>
                ) : progress.phase === 'error' ? (
                  <p className="label-caps text-red-500">{progress.error}</p>
                ) : (
                  <p className="label-caps text-grey-400">{progress.message}</p>
                )}
              </div>
            )}

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!file || !form.title.trim() || isBusy || isDone}
              className={clsx(
                'label-caps py-4 border transition-all duration-300 mt-auto',
                file && form.title.trim() && !isBusy
                  ? 'border-grey-900 bg-grey-900 text-white hover:bg-grey-700 hover:border-grey-700'
                  : 'border-grey-200 text-grey-300 cursor-not-allowed'
              )}
            >
              {isBusy ? 'Uploading…' : 'Add to archive'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
