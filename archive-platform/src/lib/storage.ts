// src/lib/storage.ts
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from './firebase';

export interface UploadResult {
  url: string;
  storagePath: string;
}

/**
 * Upload a poster file with progress callbacks.
 * Supports high-resolution files; original quality is preserved.
 */
export function uploadPosterFile(
  file: File,
  userId: string,
  onProgress: (progress: number) => void
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const timestamp = Date.now();
    const storagePath = `posters/${userId}/${timestamp}-original.${ext}`;
    const storageRef = ref(storage, storagePath);

    const metadata = {
      contentType: file.type,
      customMetadata: {
        originalName: file.name,
        uploadedBy: userId,
      },
    };

    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        );
        onProgress(pct);
      },
      (error) => {
        reject(error);
      },
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve({ url, storagePath });
      }
    );
  });
}

/**
 * Generate a compressed thumbnail from the original image using canvas.
 * Returns a File object for subsequent upload.
 */
export async function generateThumbnail(
  file: File,
  maxDimension = 800
): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const { width, height } = img;
      const scale = Math.min(maxDimension / width, maxDimension / height, 1);
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);

      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Thumbnail generation failed'));
          resolve(new File([blob], 'thumbnail.webp', { type: 'image/webp' }));
        },
        'image/webp',
        0.88
      );
    };
    img.onerror = reject;
    img.src = url;
  });
}

export async function uploadThumbnail(
  file: File,
  userId: string
): Promise<UploadResult> {
  const timestamp = Date.now();
  const storagePath = `posters/${userId}/${timestamp}-thumb.webp`;
  const storageRef = ref(storage, storagePath);

  const metadata = { contentType: 'image/webp' };
  const snap = await uploadBytesResumable(storageRef, file, metadata).then(
    (t) => t
  );
  const url = await getDownloadURL(storageRef);
  return { url, storagePath };
}

export async function deleteStorageFile(path: string): Promise<void> {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);
  } catch {
    // Silently ignore if file no longer exists
  }
}

/**
 * Read image dimensions from a File.
 */
export function getImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = reject;
    img.src = url;
  });
}
