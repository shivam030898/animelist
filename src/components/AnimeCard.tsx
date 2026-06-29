'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import type { AnimeWithImage, AnimeStatus } from '@/types/anime';
import { STATUS_META } from '@/types/anime';
import EditStatusPopover from './EditStatusPopover';

interface AnimeCardProps {
  anime: AnimeWithImage;
  index: number;
  isAdmin: boolean;
  adminToken: string;
  onStatusChange: (id: string, status: AnimeStatus) => void;
  onDelete: (id: string) => void;
  customRank?: number;
}

export default function AnimeCard({
  anime,
  index,
  isAdmin,
  adminToken,
  onStatusChange,
  onDelete,
  customRank,
}: AnimeCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
  const editBtnRef = useRef<HTMLButtonElement>(null);

  const meta = STATUS_META[anime.status as AnimeStatus] ?? STATUS_META['completed'];

  return (
    <>
      <motion.div
        className="card"
        layout
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.88 }}
        transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.5), ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* Skeleton */}
        {!imgLoaded && !imgError && <div className="skeleton" />}

        {/* Cover image */}
        {anime.imageUrl && !imgError ? (
          <Image
            src={anime.imageUrl}
            alt={anime.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 185px"
            className="card-img"
            style={{ opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.4s' }}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            unoptimized
          />
        ) : (
          // Gradient fallback
          <div
            className="card-img"
            style={{
              background: `linear-gradient(160deg, hsl(${(anime.rank * 41) % 360},50%,10%), hsl(${(anime.rank * 41 + 80) % 360},40%,6%))`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '3.5rem', color: 'rgba(255,255,255,0.15)' }}>
              {String(customRank !== undefined ? customRank : anime.rank).padStart(2, '0')}
            </span>
          </div>
        )}

        <div className="card-overlay" />

        {/* Rank */}
        <div className="card-rank">#{String(customRank !== undefined ? customRank : anime.rank).padStart(2, '0')}</div>

        {/* Movie tag */}
        {anime.type === 'movie' && <div className="card-movie-tag">FILM</div>}

        {/* Admin overlay */}
        {isAdmin && (
          <div className="card-admin-overlay">
            <button
              ref={editBtnRef}
              id={`edit-btn-${anime.id}`}
              className="edit-btn"
              title="Edit status"
              onClick={(e) => { e.stopPropagation(); setShowPopover(true); }}
            >
              ✏
            </button>
          </div>
        )}

        {/* Card body */}
        <div className="card-body">
          <div className="card-studio">{anime.studio}</div>
          <h3 className="card-title">{anime.title}</h3>
          <div className="card-footer">
            <span className="card-year">{anime.year}</span>
            <span className={`badge ${meta.color}`}>
              <span className="badge-dot" style={{ background: meta.dot }} />
              {meta.label}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Edit popover (rendered outside card to avoid overflow issues) */}
      {isAdmin && showPopover && (
        <EditStatusPopover
          anime={anime}
          adminToken={adminToken}
          anchorRef={editBtnRef}
          onClose={() => setShowPopover(false)}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      )}
    </>
  );
}
