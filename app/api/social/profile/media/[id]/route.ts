import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { getMongoProfile, getMongoProfileMedia } from '@/lib/mongo-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAuth().then((auth) => auth.api.getSession({ headers: request.headers })).catch(() => null);
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view these photos.' }, { status: 401 });
  const { id } = await params;
  try {
    const profile = await getMongoProfile(session.user.id);
    if (id !== profile.profilePhotoId && !profile.galleryPhotoIds.includes(id)) {
      return NextResponse.json({ error: 'Photo not found.' }, { status: 404 });
    }
    const media = await getMongoProfileMedia(session.user.id, id);
    if (!media || media.data.byteLength > 4 * 1024 * 1024) return NextResponse.json({ error: 'Photo not found.' }, { status: 404 });
    return new Response(media.data, {
      headers: {
        'Cache-Control': 'private, no-store',
        'Content-Length': String(media.data.byteLength),
        'Content-Type': media.contentType,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Profile media delivery failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not load this photo.' }, { status: 503 });
  }
}
