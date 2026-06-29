import { NextResponse } from 'next/server';
import { readAnimeList, writeAnimeList } from '@/lib/fetchAnimeImages';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'animelist2024';

function isAdmin(req: Request): boolean {
  const auth = req.headers.get('Authorization') ?? '';
  const expected = `Bearer ${Buffer.from(ADMIN_PASSWORD).toString('base64')}`;
  return auth === expected;
}

// GET /api/anime — return the full list (no images, those come from AniList on page load)
export async function GET() {
  try {
    const list = await readAnimeList();
    return NextResponse.json(list);
  } catch {
    return NextResponse.json({ error: 'Failed to read data' }, { status: 500 });
  }
}

// POST /api/anime — add new anime (admin only)
export async function POST(req: Request) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const list = await readAnimeList();

    const maxRank = list.reduce((max, a) => Math.max(max, a.rank), 0);

    const newAnime = {
      id: `custom-${Date.now()}`,
      rank: maxRank + 1,
      malId: body.malId ? Number(body.malId) : undefined,
      title: String(body.title).trim(),
      studio: String(body.studio ?? '').trim(),
      description: String(body.description ?? '').trim(),
      category: String(body.category ?? 'Cinematic Icons'),
      type: body.type === 'movie' ? 'movie' : 'series',
      status: body.status ?? 'plan-to-watch',
      year: Number(body.year) || new Date().getFullYear(),
      genres: Array.isArray(body.genres) ? body.genres : [],
      imageUrl: body.imageUrl ?? '',
    };

    if (!newAnime.title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    list.push(newAnime as any);
    await writeAnimeList(list);

    return NextResponse.json(newAnime, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to add anime' }, { status: 500 });
  }
}
