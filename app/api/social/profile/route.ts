import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuth } from '@/lib/auth';
import {
  addMongoProfilePhoto,
  deleteMongoProfileGalleryPhoto,
  getMongoProfile,
  reserveMonthlyUploadBytes,
} from '@/lib/mongo-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxPhotoBytes = 4 * 1024 * 1024;
const supportedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const deleteSchema = z.object({ id: z.string().uuid() });

function hasValidSignature(contentType: string, bytes: Buffer) {
  if (contentType === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (contentType === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return contentType === 'image/webp' && bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
}

async function getSignedInUser(request: NextRequest) {
  const session = await getAuth().then((auth) => auth.api.getSession({ headers: request.headers })).catch(() => null);
  return session?.user ?? null;
}

export async function GET(request: NextRequest) {
  const user = await getSignedInUser(request);
  if (!user) return NextResponse.json({ error: 'Sign in to manage your profile photos.' }, { status: 401 });
  try {
    const profile = await getMongoProfile(user.id);
    return NextResponse.json({
      ...profile,
      gallery: profile.galleryPhotoIds.map((id) => ({ id, url: `/api/social/profile/media/${id}` })),
      profilePhotoUrl: profile.profilePhotoId ? `/api/social/profile/media/${profile.profilePhotoId}` : null,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Profile media lookup failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not load your profile photos.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getSignedInUser(request);
  if (!user) return NextResponse.json({ error: 'Sign in to upload profile photos.' }, { status: 401 });
  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: 'This upload request could not be verified.' }, { status: 403 });
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > maxPhotoBytes + 64 * 1024) return NextResponse.json({ error: 'Choose a photo that is 4 MB or smaller.' }, { status: 413 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Choose a valid photo and try again.' }, { status: 400 });
  }
  const kind = formData.get('kind');
  const file = formData.get('photo');
  if ((kind !== 'avatar' && kind !== 'gallery') || !(file instanceof File) || file.size < 1 || file.size > maxPhotoBytes || !supportedTypes.has(file.type)) {
    return NextResponse.json({ error: 'Choose a JPG, PNG, or WebP photo that is 4 MB or smaller.' }, { status: 400 });
  }
  const data = Buffer.from(await file.arrayBuffer());
  if (!hasValidSignature(file.type, data)) return NextResponse.json({ error: 'This file does not appear to be a valid image.' }, { status: 415 });

  try {
    if (!await reserveMonthlyUploadBytes(Math.max(file.size, Number.isSafeInteger(contentLength) ? contentLength : 0))) {
      return NextResponse.json({ error: 'The monthly upload allowance has been reached. Please try again next month.' }, { status: 429, headers: { 'Cache-Control': 'no-store' } });
    }
    const saved = await addMongoProfilePhoto({ ownerId: user.id, kind, data, contentType: file.type });
    if (saved.full) return NextResponse.json({ error: 'Your gallery can hold up to 20 photos. Remove one before adding another.' }, { status: 409 });
    return NextResponse.json({ id: saved.id, url: `/api/social/profile/media/${saved.id}` }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Profile photo upload failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not save this photo. Please try again.' }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getSignedInUser(request);
  if (!user) return NextResponse.json({ error: 'Sign in to manage your gallery.' }, { status: 401 });
  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: 'This request could not be verified.' }, { status: 403 });
  const body = await request.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Choose a valid gallery photo.' }, { status: 400 });
  try {
    const deleted = await deleteMongoProfileGalleryPhoto(user.id, parsed.data.id);
    return deleted
      ? NextResponse.json({ deleted: true })
      : NextResponse.json({ error: 'That photo is not in your gallery.' }, { status: 404 });
  } catch (error) {
    console.error('Profile gallery delete failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not remove this photo.' }, { status: 503 });
  }
}
