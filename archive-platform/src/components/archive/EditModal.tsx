// src/components/archive/EditModal.tsx
'use client';

import { useState } from 'react';
import { useArchiveStore } from '@/lib/store';
import { updatePoster } from '@/lib/posters';
import type { Poster, PosterCategory } from '@/types';
import clsx from 'clsx';

const CATEGORIES: Exclude<PosterCategory, 'all'>[] = ['form', 'typo', 'image'];

interface Props {
  poster: Poster;
  onClose: () => void;
}

export default function EditModal({ poster, onClose }: Props) {
  const { updatePoster: updateStore } = useArchiveStore();
  const [form, setForm] = useState({
    title: poster.title,
    description: poster.description,
    hashtags: poster.hashtags.join(' '),
    category: poster.category,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setIsSaving(true);
    setError(null);
    try {
      const hashtags = form.hashtags
        .split(/[\s,#]+/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      const data = {
        title: form.title.trim(),
        description: form.description.trim(),
        hashtags,
        category: form.category as Exclude<PosterCategory, 'all'>,
      };
      await updatePoster(poster.id, data);
      updateStore(poster.id, data);
      onClose();
    } catch (err: any) {
      setError(err?.message ?? 'Save failed.');
      setIsSaving(false);
    }
  };

  return (
    <div className="overlay fade-in flex items-start overflow-y-auto z-50">
      <div className="swiss-container py-12 w-full max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-xl font-medium text-grey-900">Edit poster</h2>
          {!isSaving && (
            <button
              onClick={onClose}
              className="label-caps text-grey-400 hover:text-grey-900 transition-colors duration-300"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <label className="label-caps text-grey-400 block mb-2">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-grey-200 bg-white px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none transition-colors duration-300"
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="label-caps text-grey-400 block mb-2">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={5}
              className="w-full border border-grey-200 bg-white px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none resize-none transition-colors duration-300"
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="label-caps text-grey-400 block mb-2">Tags</label>
            <input
              type="text"
              value={form.hashtags}
              onChange={(e) => setForm({ ...form, hashtags: e.target.value })}
              className="w-full border border-grey-200 bg-white px-4 py-3 text-sm text-grey-900 focus:border-grey-400 focus:outline-none transition-colors duration-300"
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="label-caps text-grey-400 block mb-2">Category</label>
            <div className="flex gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setForm({ ...form, category: cat })}
                  disabled={isSaving}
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

          {error && <p className="label-caps text-red-500">{error}</p>}

          <button
            onClick={handleSave}
            disabled={!form.title.trim() || isSaving}
            className={clsx(
              'label-caps py-4 border transition-all duration-300',
              form.title.trim() && !isSaving
                ? 'border-grey-900 bg-grey-900 text-white hover:bg-grey-700'
                : 'border-grey-200 text-grey-300 cursor-not-allowed'
            )}
          >
            {isSaving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
