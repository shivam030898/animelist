'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';

interface HeaderProps {
  isAdmin: boolean;
  onAdminClick: () => void;
  onExitAdmin: () => void;
  onAddClick: () => void;
  activeTab?: 'explore' | 'top10' | 'movies';
}

export default function Header({
  isAdmin,
  onAdminClick,
  onExitAdmin,
  onAddClick,
  activeTab = 'explore',
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close menu on resize to desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      <header className="header">
        <div className="container">
          {/* Main header row */}
          <div className="header-inner">
            {/* Logo */}
            <div className="header-logo">
              <span className="logo-brand">SHIVAM&apos;S</span> <span>ANIME</span> LIST
            </div>

            {/* Desktop Navigation Tabs */}
            <nav className="nav-tabs" aria-label="Main navigation">
              <Link href="/" className={`nav-link ${activeTab === 'explore' ? 'active' : ''}`}>
                Full List
              </Link>
              <Link href="/top10" className={`nav-link ${activeTab === 'top10' ? 'active' : ''}`}>
                Top 10
              </Link>
              <Link href="/movies" className={`nav-link ${activeTab === 'movies' ? 'active' : ''}`}>
                Movies
              </Link>
            </nav>

            {/* Right side */}
            <div className="header-actions">
              {/* Admin controls — always visible */}
              {isAdmin && (
                <>
                  <span className="admin-badge admin-badge--hide-xs">⚡ ADMIN</span>
                  <button className="add-btn" onClick={onAddClick}>
                    <span className="add-btn__plus">+</span>
                    <span className="add-btn__text"> Add Anime</span>
                  </button>
                  <button className="icon-btn" title="Exit admin" onClick={onExitAdmin}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                  </button>
                </>
              )}
              {!isAdmin && (
                <button id="admin-lock-btn" className="icon-btn" title="Admin login" onClick={onAdminClick}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </button>
              )}

              {/* Hamburger — mobile only */}
              <button
                id="hamburger-btn"
                className={`hamburger-btn ${menuOpen ? 'open' : ''}`}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((o) => !o)}
              >
                <span className="hamburger-line" />
                <span className="hamburger-line" />
                <span className="hamburger-line" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile slide-down menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
            />

            {/* Menu panel */}
            <motion.div
              className="mobile-menu"
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* Admin badge in menu */}
              {isAdmin && (
                <div className="mobile-menu__admin-row">
                  <span className="admin-badge">⚡ ADMIN MODE</span>
                </div>
              )}

              {/* Navigation Section in Mobile Menu */}
              <p className="mobile-menu__section-label">Navigation</p>
              <nav className="mobile-menu__nav" aria-label="Main navigation" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <Link href="/" className={`mobile-nav-link ${activeTab === 'explore' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                  Full List
                </Link>
                <Link href="/top10" className={`mobile-nav-link ${activeTab === 'top10' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                  Top 10
                </Link>
                <Link href="/movies" className={`mobile-nav-link ${activeTab === 'movies' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>
                  Movies
                </Link>
              </nav>

              {/* Admin actions in menu */}
              {isAdmin && (
                <>
                  <div className="mobile-menu__divider" />
                  <p className="mobile-menu__section-label">Admin</p>
                  <button
                    className="mobile-action-btn mobile-action-btn--add"
                    onClick={() => { onAddClick(); setMenuOpen(false); }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    Add New Anime
                  </button>
                  <button
                    className="mobile-action-btn mobile-action-btn--exit"
                    onClick={() => { onExitAdmin(); setMenuOpen(false); }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Exit Admin Mode
                  </button>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
