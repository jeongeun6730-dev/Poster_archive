// src/lib/store.ts
import { create } from 'zustand';
import type { Poster, PosterCategory } from '@/types';
import { getPosters } from './posters';

interface ArchiveStore {
  posters: Poster[];
  activeCategory: PosterCategory;
  isLoading: boolean;
  isFetchingMore: boolean;
  hasMore: boolean;
  lastDocId: string | null;
  selectedPosterId: string | null;
  isUploadOpen: boolean;
  isAuthOpen: boolean;

  // Actions
  setCategory: (category: PosterCategory) => void;
  fetchPosters: () => Promise<void>;
  fetchMore: () => Promise<void>;
  addPoster: (poster: Poster) => void;
  updatePoster: (id: string, data: Partial<Poster>) => void;
  removePoster: (id: string) => void;
  selectPoster: (id: string | null) => void;
  setUploadOpen: (open: boolean) => void;
  setAuthOpen: (open: boolean) => void;
}

export const useArchiveStore = create<ArchiveStore>((set, get) => ({
  posters: [],
  activeCategory: 'all',
  isLoading: false,
  isFetchingMore: false,
  hasMore: true,
  lastDocId: null,
  selectedPosterId: null,
  isUploadOpen: false,
  isAuthOpen: false,

  setCategory: async (category) => {
    set({
      activeCategory: category,
      posters: [],
      lastDocId: null,
      hasMore: true,
    });
    await get().fetchPosters();
  },

  fetchPosters: async () => {
    const { activeCategory } = get();
    set({ isLoading: true });
    try {
      const result = await getPosters(activeCategory, null);
      set({
        posters: result.posters,
        lastDocId: result.lastDocId,
        hasMore: result.hasMore,
        isLoading: false,
      });
    } catch (err) {
      console.error('Failed to fetch posters:', err);
      set({ isLoading: false });
    }
  },

  fetchMore: async () => {
    const { activeCategory, lastDocId, hasMore, isFetchingMore } = get();
    if (!hasMore || isFetchingMore) return;
    set({ isFetchingMore: true });
    try {
      const result = await getPosters(activeCategory, lastDocId);
      set((state) => ({
        posters: [...state.posters, ...result.posters],
        lastDocId: result.lastDocId,
        hasMore: result.hasMore,
        isFetchingMore: false,
      }));
    } catch (err) {
      console.error('Failed to fetch more posters:', err);
      set({ isFetchingMore: false });
    }
  },

  addPoster: (poster) =>
    set((state) => ({
      posters: [poster, ...state.posters],
    })),

  updatePoster: (id, data) =>
    set((state) => ({
      posters: state.posters.map((p) => (p.id === id ? { ...p, ...data } : p)),
    })),

  removePoster: (id) =>
    set((state) => ({
      posters: state.posters.filter((p) => p.id !== id),
    })),

  selectPoster: (id) => set({ selectedPosterId: id }),

  setUploadOpen: (open) => set({ isUploadOpen: open }),

  setAuthOpen: (open) => set({ isAuthOpen: open }),
}));
