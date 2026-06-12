// src/lib/posters.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  DocumentSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Poster, PosterCategory, PosterEditData } from '@/types';

const POSTERS_COLLECTION = 'posters';
const PAGE_SIZE = 20;

function toDate(val: unknown): Date {
  if (val instanceof Timestamp) return val.toDate();
  if (val instanceof Date) return val;
  return new Date(val as string);
}

function docToPoster(docSnap: DocumentSnapshot): Poster {
  const d = docSnap.data()!;
  return {
    id: docSnap.id,
    title: d.title,
    description: d.description,
    hashtags: d.hashtags ?? [],
    category: d.category,
    imageUrl: d.imageUrl,
    imageStoragePath: d.imageStoragePath,
    thumbnailUrl: d.thumbnailUrl,
    thumbnailStoragePath: d.thumbnailStoragePath,
    width: d.width ?? 0,
    height: d.height ?? 0,
    fileSize: d.fileSize ?? 0,
    uploaderId: d.uploaderId,
    uploaderEmail: d.uploaderEmail,
    createdAt: toDate(d.createdAt),
    updatedAt: toDate(d.updatedAt),
    index: d.index ?? 0,
  };
}

export async function getPosters(
  category: PosterCategory,
  lastDocId?: string | null
): Promise<{ posters: Poster[]; lastDocId: string | null; hasMore: boolean }> {
  const col = collection(db, POSTERS_COLLECTION);

  const constraints = [
    ...(category !== 'all' ? [where('category', '==', category)] : []),
    orderBy('createdAt', 'desc'),
    limit(PAGE_SIZE + 1),
  ];

  // Cursor-based pagination
  if (lastDocId) {
    const lastDoc = await getDoc(doc(db, POSTERS_COLLECTION, lastDocId));
    if (lastDoc.exists()) {
      constraints.push(startAfter(lastDoc) as any);
    }
  }

  const q = query(col, ...constraints);
  const snap = await getDocs(q);
  const docs = snap.docs;
  const hasMore = docs.length > PAGE_SIZE;
  const posters = docs.slice(0, PAGE_SIZE).map(docToPoster);

  return {
    posters,
    lastDocId: posters.length > 0 ? posters[posters.length - 1].id : null,
    hasMore,
  };
}

export async function getPosterById(id: string): Promise<Poster | null> {
  const docRef = doc(db, POSTERS_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return docToPoster(docSnap);
}

export async function createPoster(
  data: Omit<Poster, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const col = collection(db, POSTERS_COLLECTION);
  const docRef = await addDoc(col, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updatePoster(
  id: string,
  data: PosterEditData
): Promise<void> {
  const docRef = doc(db, POSTERS_COLLECTION, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deletePoster(id: string): Promise<void> {
  const docRef = doc(db, POSTERS_COLLECTION, id);
  await deleteDoc(docRef);
}
