'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import AdminAuthModal from '@/components/AdminAuthModal';
import AddAnimeModal from '@/components/AddAnimeModal';
import EditStatusPopover from '@/components/EditStatusPopover';
import type { AnimeWithImage, AnimeStatus, AnimeItem } from '@/types/anime';
import { STATUS_META } from '@/types/anime';

interface Top10ClientProps {
  initialAnime: AnimeWithImage[];
}

export default function Top10Client({ initialAnime }: Top10ClientProps) {
  const [anime, setAnime] = useState<AnimeWithImage[]>(initialAnime);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Popover state per card
  const [activePopoverId, setActivePopoverId] = useState<string | null>(null);
  const editButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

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
    // If the added anime is one of the top 10 titles, we could add it, but normally
    // new uploads go to the main list. We show a message and switch page.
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
        activeTab="top10"
      />

      <main className="top10-container">
        <section className="top10-hero">
          <div className="container text-center">
            <motion.h1
              className="top10-title font-display"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              MY <span>TOP 10</span> ANIME
            </motion.h1>
            <motion.p
              className="top10-subtitle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Shivam&apos;s personal hall of fame. The absolute pinnacle of narrative mastery, production, and impact.
            </motion.p>
          </div>
        </section>

        <section className="top10-grid-section">
          <div className="container">
            <div className="top10-list">
              <AnimatePresence mode="popLayout">
                {anime.map((item, index) => {
                  const meta = STATUS_META[item.status as AnimeStatus] ?? STATUS_META['completed'];
                  const rankDisplay = String(index + 1).padStart(2, '0');

                  return (
                    <motion.div
                      key={item.id}
                      className="top10-row"
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 30 }}
                      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                    >
                      {/* Rank Number Column */}
                      <div className="top10-rank-col font-display">
                        <span className={`rank-number glow-${(index % 5) + 1}`}>{rankDisplay}</span>
                      </div>

                      {/* Image/Cover Card */}
                      <div className="top10-cover-col">
                        <div className="top10-cover-wrapper">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.title}
                              fill
                              className="top10-cover-img"
                              sizes="(max-width: 640px) 100px, 120px"
                              unoptimized
                            />
                          ) : (
                            <div
                              className="top10-cover-img-fallback"
                              style={{
                                background: `linear-gradient(135deg, hsl(${(index * 37) % 360},50%,15%), hsl(${(index * 37 + 120) % 360},40%,6%))`
                              }}
                            >
                              <span>{item.title[0]}</span>
                            </div>
                          )}

                          {/* Admin Edit overlay on image */}
                          {isAdmin && (
                            <button
                              ref={(el) => { editButtonRefs.current[item.id] = el; }}
                              id={`edit-btn-top-${item.id}`}
                              className="top10-edit-btn"
                              title="Edit status"
                              onClick={() => setActivePopoverId(item.id)}
                            >
                              ✏
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Metadata / Details Column */}
                      <div className="top10-details-col">
                        <div className="top10-meta-header">
                          <span className="top10-studio">{item.studio}</span>
                          <span className="top10-separator">•</span>
                          <span className="top10-year">{item.year}</span>
                          <span className={`badge ${meta.color}`} style={{ marginLeft: '1rem' }}>
                            <span className="badge-dot" style={{ background: meta.dot }} />
                            {meta.label}
                          </span>
                        </div>
                        <h2 className="top10-anime-title">{item.title}</h2>
                        <p className="top10-anime-desc">{item.description}</p>

                        {/* Genres */}
                        <div className="top10-genres">
                          {item.genres.map((g) => (
                            <span key={g} className="top10-genre-pill">{g}</span>
                          ))}
                        </div>
                      </div>

                      {/* Edit Status Popover */}
                      {isAdmin && activePopoverId === item.id && (
                        <EditStatusPopover
                          anime={item}
                          adminToken={adminToken}
                          anchorRef={{ current: editButtonRefs.current[item.id] }}
                          onClose={() => setActivePopoverId(null)}
                          onStatusChange={handleStatusChange}
                          onDelete={handleDelete}
                        />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </section>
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
