'use client';

import { useState, useCallback, useEffect } from 'react';
import Header from '@/components/Header';
import AnimeGrid from '@/components/AnimeGrid';
import AdminAuthModal from '@/components/AdminAuthModal';
import AddAnimeModal from '@/components/AddAnimeModal';
import type { AnimeWithImage, AnimeItem } from '@/types/anime';

interface AppClientProps {
  initialAnime: AnimeWithImage[];
}

export default function AppClient({ initialAnime }: AppClientProps) {
  const [anime, setAnime] = useState<AnimeWithImage[]>(initialAnime);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Restore admin token from sessionStorage on mount
  useEffect(() => {
    const token = sessionStorage.getItem('admin_token');
    if (token) {
      setAdminToken(token);
      setIsAdmin(true);
    }
  }, []);

  const handleAuthSuccess = useCallback((token: string) => {
    setAdminToken(token);
    setIsAdmin(true);
    // Persist for the session
    sessionStorage.setItem('admin_token', token);
  }, []);

  const handleExitAdmin = useCallback(() => {
    setIsAdmin(false);
    setAdminToken('');
    sessionStorage.removeItem('admin_token');
  }, []);

  const handleAdded = useCallback((newAnime: AnimeItem & { imageUrl: string }) => {
    setAnime((prev) => [...prev, newAnime as AnimeWithImage]);
  }, []);

  return (
    <>
      <Header
        isAdmin={isAdmin}
        onAdminClick={() => setShowAuthModal(true)}
        onExitAdmin={handleExitAdmin}
        onAddClick={() => setShowAddModal(true)}
        activeTab="explore"
      />

      <AnimeGrid
        initialAnime={anime}
        isAdmin={isAdmin}
        adminToken={adminToken}
      />

      <footer className="footer">
        <p>Shivam&apos;s Anime List</p>
      </footer>

      {showAuthModal && (
        <AdminAuthModal
          onSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {showAddModal && isAdmin && (
        <AddAnimeModal
          adminToken={adminToken}
          onClose={() => setShowAddModal(false)}
          onAdded={handleAdded}
        />
      )}
    </>
  );
}
