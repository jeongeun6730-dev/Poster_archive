// src/app/page.tsx
'use client';

import { Suspense, useState } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ArchiveGrid from '@/components/archive/ArchiveGrid';
import PosterDetail from '@/components/archive/PosterDetail';
import UploadModal from '@/components/archive/UploadModal';
import EditModal from '@/components/archive/EditModal';
import AuthModal from '@/components/ui/AuthModal';
import { useArchiveStore } from '@/lib/store';
import type { Poster } from '@/types';

export default function ArchivePage() {
  const { selectedPosterId, posters } = useArchiveStore();
  const [editingPoster, setEditingPoster] = useState<Poster | null>(null);

  const handleEditFromDetail = (poster: Poster) => {
    setEditingPoster(poster);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-off-white">
      <Suspense>
        <Header />
      </Suspense>

      <div className="flex-1">
        <ArchiveGrid />
      </div>

      <Footer />

      {/* Overlays */}
      <PosterDetail onEdit={handleEditFromDetail} />
      <UploadModal />
      <AuthModal />

      {editingPoster && (
        <EditModal
          poster={editingPoster}
          onClose={() => setEditingPoster(null)}
        />
      )}
    </div>
  );
}
