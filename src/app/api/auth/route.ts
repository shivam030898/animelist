import { NextResponse } from 'next/server';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'animelist2024';

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    if (password === ADMIN_PASSWORD) {
      // Token is base64(password) — simple, stateless, personal site only
      const token = Buffer.from(ADMIN_PASSWORD).toString('base64');
      return NextResponse.json({ success: true, token });
    }
    return NextResponse.json({ success: false, message: 'Wrong password' }, { status: 401 });
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}
