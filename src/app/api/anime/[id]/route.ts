import { NextResponse } from 'next/server';
import { readAnimeList, writeAnimeList } from '@/lib/fetchAnimeImages';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'animelist2024';

function isAdmin(req: Request): boolean {
  const auth = req.headers.get('Authorization') ?? '';
  const expected = `Bearer ${Buffer.from(ADMIN_PASSWORD).toString('base64')}`;
  return auth === expected;
}

// PATCH /api/anime/[id] — update status (admin only)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const list = await readAnimeList();

    const index = list.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    // Allow updating: status, imageUrl, description, studio, year
    if (body.status) list[index].status = body.status;
    if (body.imageUrl !== undefined) list[index].imageUrl = body.imageUrl;
    if (body.description !== undefined) list[index].description = body.description;

    await writeAnimeList(list);
    return NextResponse.json(list[index]);
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

// DELETE /api/anime/[id] — remove anime (admin only)
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const list = await readAnimeList();

    const index = list.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    list.splice(index, 1);
    // Re-rank
    list.forEach((a, i) => { a.rank = i + 1; });
    await writeAnimeList(list);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
