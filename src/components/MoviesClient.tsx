'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import AnimeCard from '@/components/AnimeCard';
import AdminAuthModal from '@/components/AdminAuthModal';
import AddAnimeModal from '@/components/AddAnimeModal';
import type { AnimeWithImage, AnimeStatus, AnimeItem } from '@/types/anime';

interface MoviesClientProps {
  initialAnime: AnimeWithImage[];
}

export default function MoviesClient({ initialAnime }: MoviesClientProps) {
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
    sessionStorage.setItem('admin_token', token);
  }, []);

  const handleExitAdmin = useCallback(() => {
    setIsAdmin(false);
    setAdminToken('');
    sessionStorage.removeItem('admin_token');
  }, []);

  const handleAdded = useCallback((newAnime: AnimeItem & { imageUrl: string }) => {
    window.location.href = '/';
  }, []);

  const handleStatusChange = useCallback((id: string, status: AnimeStatus) => {
    setAnime((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  }, []);

  const handleDelete = useCallback((id: string) => {
    setAnime((prev) => prev.filter((a) => a.id !== id));
  }, []);

  return (
    <>
      <Header
        isAdmin={isAdmin}
        onAdminClick={() => setShowAuthModal(true)}
        onExitAdmin={handleExitAdmin}
        onAddClick={() => setShowAddModal(true)}
        activeTab="movies"
      />

      <main className="grid-section">
        <div className="container">
          <div className="grid-meta">
            <h2 className="grid-meta-title font-display">
              TOP 25 MOVIES
            </h2>
            <span className="grid-meta-count font-mono">
              {anime.length} MOVIES
            </span>
          </div>

          <motion.div className="anime-grid" layout>
            <AnimatePresence mode="popLayout">
              {anime.map((item, index) => (
                <AnimeCard
                  key={item.id}
                  anime={item}
                  index={index}
                  isAdmin={isAdmin}
                  adminToken={adminToken}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                  customRank={index + 1}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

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
