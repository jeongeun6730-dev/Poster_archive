// src/types/index.ts

export type PosterCategory = 'all' | 'form' | 'typo' | 'image';

export interface Poster {
  id: string;
  title: string;
  description: string;
  hashtags: string[];
  category: Exclude<PosterCategory, 'all'>;
  imageUrl: string;
  imageStoragePath: string;
  thumbnailUrl?: string;
  thumbnailStoragePath?: string;
  width: number;
  height: number;
  fileSize: number;
  uploaderId: string;
  uploaderEmail: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  index: number; // for ordering
}

export interface PosterUploadData {
  title: string;
  description: string;
  hashtags: string[];
  category: Exclude<PosterCategory, 'all'>;
  file: File;
}

export interface PosterEditData {
  title: string;
  description: string;
  hashtags: string[];
  category: Exclude<PosterCategory, 'all'>;
}

export interface UploadProgress {
  phase: 'idle' | 'uploading' | 'processing' | 'saving' | 'done' | 'error';
  progress: number; // 0–100
  message: string;
  error?: string;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface ArchiveState {
  posters: Poster[];
  activeCategory: PosterCategory;
  isLoading: boolean;
  hasMore: boolean;
  lastDocId: string | null;
  selectedPosterId: string | null;
}
