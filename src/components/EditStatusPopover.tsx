'use client';

import { useEffect, useRef, RefObject } from 'react';
import type { AnimeWithImage, AnimeStatus } from '@/types/anime';
import { STATUS_META } from '@/types/anime';

const ALL_STATUSES: AnimeStatus[] = ['completed', 'watching', 'plan-to-watch', 'on-hold', 'dropped'];

interface EditStatusPopoverProps {
  anime: AnimeWithImage;
  adminToken: string;
  anchorRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onStatusChange: (id: string, status: AnimeStatus) => void;
  onDelete: (id: string) => void;
}

export default function EditStatusPopover({
  anime,
  adminToken,
  anchorRef,
  onClose,
  onStatusChange,
  onDelete,
}: EditStatusPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  // Position the popover near the anchor button
  useEffect(() => {
    const anchor = anchorRef.current;
    const popover = popoverRef.current;
    if (!anchor || !popover) return;

    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pW = popover.offsetWidth || 210;
    const pH = popover.offsetHeight || 280;

    let top = rect.bottom + 8;
    let left = rect.left;

    if (left + pW > vw - 12) left = vw - pW - 12;
    if (top + pH > vh - 12) top = rect.top - pH - 8;

    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
  }, [anchorRef]);

  const handleStatusChange = async (status: AnimeStatus) => {
    try {
      await fetch(`/api/anime/${anime.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status }),
      });
      onStatusChange(anime.id, status);
    } catch {
      alert('Failed to update status');
    }
    onClose();
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${anime.title}"? This cannot be undone.`)) return;
    try {
      await fetch(`/api/anime/${anime.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      onDelete(anime.id);
    } catch {
      alert('Failed to delete');
    }
    onClose();
  };

  return (
    <>
      {/* Invisible backdrop to close on outside click */}
      <div className="popover-backdrop" onClick={onClose} />

      <div ref={popoverRef} className="popover" style={{ position: 'fixed' }}>
        <p className="popover-title">Set Status</p>

        {ALL_STATUSES.map((s) => {
          const m = STATUS_META[s];
          return (
            <button
              key={s}
              id={`status-opt-${anime.id}-${s}`}
              className={`status-option ${anime.status === s ? 'active' : ''}`}
              onClick={() => handleStatusChange(s)}
            >
              <span
                style={{ width: 8, height: 8, borderRadius: '50%', background: m.dot, flexShrink: 0 }}
              />
              {m.label}
              {anime.status === s && (
                <svg style={{ marginLeft: 'auto' }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          );
        })}

        <div className="popover-divider" />
        <button className="delete-option" onClick={handleDelete}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
          </svg>
          Delete from list
        </button>
      </div>
    </>
  );
}
