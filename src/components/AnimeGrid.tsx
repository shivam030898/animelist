'use client';

import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import AnimeCard from './AnimeCard';
import type { AnimeWithImage, AnimeStatus } from '@/types/anime';

interface AnimeGridProps {
  initialAnime: AnimeWithImage[];
  isAdmin: boolean;
  adminToken: string;
}

export default function AnimeGrid({ initialAnime, isAdmin, adminToken }: AnimeGridProps) {
  const [anime, setAnime] = useState<AnimeWithImage[]>(initialAnime);

  const filteredAnime = useMemo(() => {
    return anime.filter((a) => a.type !== 'movie');
  }, [anime]);

  const sortedAnime = useMemo(() => {
    return [...filteredAnime].sort((a, b) => a.title.localeCompare(b.title));
  }, [filteredAnime]);

  const handleStatusChange = (id: string, status: AnimeStatus) => {
    setAnime((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  };

  const handleDelete = (id: string) => {
    setAnime((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <section className="grid-section">
      <div className="container">
        <div className="grid-meta">
          <h2 className="grid-meta-title font-display">
            ALL TITLES
          </h2>
          <span className="grid-meta-count font-mono">
            {filteredAnime.length} TITLES
          </span>
        </div>

        <motion.div className="anime-grid" layout>
          <AnimatePresence mode="popLayout">
            {sortedAnime.length > 0 ? (
              sortedAnime.map((a, i) => (
                <AnimeCard
                  key={a.id}
                  anime={a}
                  index={i}
                  isAdmin={isAdmin}
                  adminToken={adminToken}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDelete}
                />
              ))
            ) : (
              <motion.div
                key="empty"
                className="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                No anime in your list yet.
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
