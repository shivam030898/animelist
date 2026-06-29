'use client';

import { useState, useRef } from 'react';

interface AdminAuthModalProps {
  onSuccess: (token: string) => void;
  onClose: () => void;
}

export default function AdminAuthModal({ onSuccess, onClose }: AdminAuthModalProps) {
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();

      if (data.success && data.token) {
        onSuccess(data.token);
        onClose();
      } else {
        setError('Incorrect password. Try again.');
        setPassword('');
        inputRef.current?.focus();
      }
    } catch {
      setError('Could not connect. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <div className="modal-header">
          <h2 className="modal-title">ADMIN LOGIN</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <p className="auth-desc">
          Enter your admin password to unlock status editing and adding new anime.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-password">Password</label>
            <div className="password-wrapper">
              <input
                ref={inputRef}
                id="admin-password"
                type={showPw ? 'text' : 'password'}
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoFocus
                autoComplete="current-password"
                style={{ paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPw((p) => !p)}
                tabIndex={-1}
              >
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
            {error && <p className="auth-error">{error}</p>}
          </div>

          <button type="submit" id="admin-submit-btn" className="submit-btn" disabled={loading || !password}>
            {loading ? 'Verifying...' : 'Unlock Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
