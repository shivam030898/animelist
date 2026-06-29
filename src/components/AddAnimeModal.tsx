'use client';

import { useState, useRef } from 'react';
import { CATEGORIES, type AnimeItem } from '@/types/anime';

interface AddAnimeModalProps {
  adminToken: string;
  onClose: () => void;
  onAdded: (anime: AnimeItem & { imageUrl: string }) => void;
}

const STATUS_OPTIONS = [
  { value: 'completed',      label: 'Completed' },
  { value: 'watching',       label: 'Watching' },
  { value: 'plan-to-watch',  label: 'Plan to Watch' },
  { value: 'on-hold',        label: 'On Hold' },
  { value: 'dropped',        label: 'Dropped' },
];

export default function AddAnimeModal({ adminToken, onClose, onAdded }: AddAnimeModalProps) {
  const [imgSource, setImgSource] = useState<'url' | 'file'>('url');
  const [imgUrl, setImgUrl] = useState('');
  const [imgPreview, setImgPreview] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadedUrlRef = useRef('');

  const handleFileSelect = async (file: File) => {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setImgPreview(preview);

    // Upload immediately
    const form = new FormData();
    form.append('image', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: form,
      });
      const data = await res.json();
      if (data.url) uploadedUrlRef.current = data.url;
      else setError('Image upload failed');
    } catch {
      setError('Image upload failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const form = e.currentTarget;
    const data = new FormData(form);

    const finalImageUrl =
      imgSource === 'file' ? uploadedUrlRef.current : imgUrl.trim();

    const payload = {
      title:       data.get('title') as string,
      studio:      data.get('studio') as string,
      category:    data.get('category') as string,
      status:      data.get('status') as string,
      type:        data.get('type') as string,
      year:        Number(data.get('year')),
      description: data.get('description') as string,
      malId:       data.get('malId') ? Number(data.get('malId')) : undefined,
      genres:      (data.get('genres') as string).split(',').map((g) => g.trim()).filter(Boolean),
      imageUrl:    finalImageUrl,
    };

    try {
      const res = await fetch('/api/anime', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok) { setError(result.error ?? 'Failed to add anime'); return; }
      onAdded({ ...result, imageUrl: finalImageUrl || result.imageUrl || '' });
      onClose();
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">ADD ANIME</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="add-title">Title *</label>
            <input id="add-title" name="title" className="form-input" required placeholder="e.g. Frieren: Beyond Journey's End" />
          </div>

          <div className="form-row">
            {/* Studio */}
            <div className="form-group">
              <label className="form-label" htmlFor="add-studio">Studio</label>
              <input id="add-studio" name="studio" className="form-input" placeholder="e.g. Madhouse" />
            </div>

            {/* MAL ID (optional) */}
            <div className="form-group">
              <label className="form-label" htmlFor="add-malid">MAL ID (optional)</label>
              <input id="add-malid" name="malId" type="number" className="form-input" placeholder="e.g. 52991" />
            </div>
          </div>

          <div className="form-row">
            {/* Category */}
            <div className="form-group">
              <label className="form-label" htmlFor="add-category">Category *</label>
              <select id="add-category" name="category" className="form-select" required>
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div className="form-group">
              <label className="form-label" htmlFor="add-status">Status *</label>
              <select id="add-status" name="status" className="form-select" required defaultValue="plan-to-watch">
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            {/* Type */}
            <div className="form-group">
              <label className="form-label" htmlFor="add-type">Type</label>
              <select id="add-type" name="type" className="form-select" defaultValue="series">
                <option value="series">Series</option>
                <option value="movie">Movie / Film</option>
              </select>
            </div>

            {/* Year */}
            <div className="form-group">
              <label className="form-label" htmlFor="add-year">Year</label>
              <input id="add-year" name="year" type="number" className="form-input"
                defaultValue={new Date().getFullYear()} min="1960" max="2030" />
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="add-desc">Description</label>
            <textarea id="add-desc" name="description" className="form-textarea" rows={2}
              placeholder="Brief reason why it's worth watching..." />
          </div>

          {/* Genres */}
          <div className="form-group">
            <label className="form-label" htmlFor="add-genres">Genres (comma separated)</label>
            <input id="add-genres" name="genres" className="form-input" placeholder="Action, Drama, Fantasy" />
          </div>

          {/* Image */}
          <div className="form-group">
            <label className="form-label">Cover Image</label>
            <div className="img-source-toggle">
              <button type="button" className={`img-source-btn ${imgSource === 'url' ? 'active' : ''}`}
                onClick={() => setImgSource('url')}>Paste URL</button>
              <button type="button" className={`img-source-btn ${imgSource === 'file' ? 'active' : ''}`}
                onClick={() => setImgSource('file')}>Upload File</button>
            </div>

            {imgSource === 'url' ? (
              <input
                className="form-input"
                placeholder="https://example.com/cover.jpg"
                value={imgUrl}
                onChange={(e) => setImgUrl(e.target.value)}
              />
            ) : (
              <>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => { if (e.target.files?.[0]) handleFileSelect(e.target.files[0]); }}
                />
                <div
                  id="file-drop-zone"
                  className={`file-zone ${isDragging ? 'drag' : ''}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault(); setIsDragging(false);
                    if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]);
                  }}
                >
                  <p>Click or drag & drop an image</p>
                  <small>JPG, PNG, WebP supported</small>
                </div>
                {imgPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imgPreview} alt="Preview" className="file-preview" />
                )}
              </>
            )}
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Adding...' : 'Add to Archive'}
          </button>
        </form>
      </div>
    </div>
  );
}
