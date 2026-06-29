export interface AnimeItem {
  id: string;
  rank: number;
  malId?: number;
  title: string;
  studio: string;
  description: string;
  category: string;
  type: 'series' | 'movie';
  status: 'completed' | 'watching' | 'plan-to-watch' | 'on-hold' | 'dropped';
  year: number;
  genres: string[];
  imageUrl?: string; // user-provided or uploaded; AniList used for malId-based anime
}

export interface AnimeWithImage extends AnimeItem {
  imageUrl: string;
}

export type FilterCategory =
  | 'All'
  | 'Shonen & Action'
  | 'Sci-Fi & Seinen'
  | 'Slice of Life & Drama'
  | 'Sports & Strategy'
  | 'Cinematic Icons';

export type AnimeStatus =
  | 'completed'
  | 'watching'
  | 'plan-to-watch'
  | 'on-hold'
  | 'dropped';

export const STATUS_META: Record<AnimeStatus, { label: string; color: string; dot: string }> = {
  completed:      { label: 'Completed',     color: 'badge-completed',     dot: '#4ade80' },
  watching:       { label: 'Watching',      color: 'badge-watching',      dot: '#22d3ee' },
  'plan-to-watch':{ label: 'Plan to Watch', color: 'badge-plan-to-watch', dot: '#a78bfa' },
  'on-hold':      { label: 'On Hold',       color: 'badge-on-hold',       dot: '#fbbf24' },
  dropped:        { label: 'Dropped',       color: 'badge-dropped',       dot: '#f87171' },
};

export const CATEGORIES: FilterCategory[] = [
  'All',
  'Shonen & Action',
  'Sci-Fi & Seinen',
  'Slice of Life & Drama',
  'Sports & Strategy',
  'Cinematic Icons',
];
