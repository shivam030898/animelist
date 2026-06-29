import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import type { AnimeItem, AnimeWithImage } from '@/types/anime';

const DATA_PATH = join(process.cwd(), 'data', 'animelist.json');

// ── File helpers ───────────────────────────────────────────────────────────
export async function readAnimeList(): Promise<AnimeItem[]> {
  const raw = await readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw) as AnimeItem[];
}

export async function writeAnimeList(list: AnimeItem[]): Promise<void> {
  await writeFile(DATA_PATH, JSON.stringify(list, null, 2), 'utf-8');
}

// ── AniList image fetch (single batch call for MAL-sourced anime) ──────────
const ANILIST_QUERY = `
query ($ids: [Int]) {
  Page(page: 1, perPage: 50) {
    media(type: ANIME, idMal_in: $ids) {
      idMal
      coverImage { large extraLarge }
    }
  }
}
`;

export async function fetchAllAnimeWithImages(): Promise<AnimeWithImage[]> {
  const list = await readAnimeList();

  // For anime that already have imageUrl stored (user-added), skip AniList
  const needsImage = list.filter((a) => a.malId && !a.imageUrl);
  const imageMap = new Map<number, string>();

  if (needsImage.length > 0) {
    const chunkSize = 50;
    const malIds = needsImage.map((a) => a.malId!);

    for (let i = 0; i < malIds.length; i += chunkSize) {
      const batch = malIds.slice(i, i + chunkSize);
      try {
        const res = await fetch('https://graphql.anilist.co', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            query: ANILIST_QUERY,
            variables: { ids: batch },
          }),
          next: { revalidate: 86400 },
        });

        if (res.ok) {
          const json = await res.json();
          const media: { idMal: number; coverImage: { large: string; extraLarge: string } }[] =
            json?.data?.Page?.media ?? [];

          for (const m of media) {
            imageMap.set(m.idMal, m.coverImage.extraLarge ?? m.coverImage.large);
          }
        }
      } catch {
        // Silently fall through — gradient fallback used in card
      }
    }
  }

  return list.map((anime) => ({
    ...anime,
    imageUrl:
      anime.imageUrl ??
      (anime.malId ? (imageMap.get(anime.malId) ?? '') : ''),
  }));
}
