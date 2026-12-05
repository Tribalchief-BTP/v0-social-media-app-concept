import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCommunityAccess } from '@/lib/community-access';
import { createMongoPost, reserveMonthlyUploadBytes } from '@/lib/mongo-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxImageBytes = 4 * 1024 * 1024;
const postDetailsSchema = z.object({
  displayName: z.string().trim().max(40).default(''),
  caption: z.string().trim().max(2200).default(''),
});
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

function hasValidImageSignature(contentType: string, bytes: Buffer) {
  if (contentType === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (contentType === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return contentType === 'image/webp'
    && bytes.length >= 12
    && bytes.toString('ascii', 0, 4) === 'RIFF'
    && bytes.toString('ascii', 8, 12) === 'WEBP';
}

export async function POST(request: NextRequest) {
  const { isAuthorized, memberId } = getCommunityAccess(request.cookies);
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Membership login is required to upload photos.' }, { status: 401 });
  }

  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: 'This upload request could not be verified.' }, { status: 403 });
  }
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (!Number.isSafeInteger(contentLength) || contentLength < 1 || contentLength > maxImageBytes + 64 * 1024) {
    return NextResponse.json({ error: 'Choose an image that is 4 MB or smaller.' }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Choose a valid image and try again.' }, { status: 400 });
  }

  const file = formData.get('image');
  const details = postDetailsSchema.safeParse({
    displayName: formData.get('displayName') ?? '',
    caption: formData.get('caption') ?? '',
  });
  if (!(file instanceof File) || !details.success || file.size < 1 || file.size > maxImageBytes || !imageTypes.has(file.type)) {
    return NextResponse.json({ error: 'Choose a JPG, PNG, or WebP image that is 4 MB or smaller.' }, { status: 400 });
  }

  try {
    if (!await reserveMonthlyUploadBytes(contentLength)) {
      return NextResponse.json({ error: 'The monthly upload allowance has been reached. Please try again next month.' }, { status: 429, headers: { 'Cache-Control': 'no-store' } });
    }
    const imageData = Buffer.from(await file.arrayBuffer());
    if (!hasValidImageSignature(file.type, imageData)) {
      return NextResponse.json({ error: 'This file does not appear to be a valid image.' }, { status: 415 });
    }

    const createdPost = await createMongoPost({
      id: randomUUID(),
      displayName: details.data.displayName,
      caption: details.data.caption,
      videoData: imageData,
      contentType: 'image',
      mediaMimeType: file.type,
      creatorMemberId: memberId ?? undefined,
    });
    const { creatorMemberId: _creatorMemberId, ...post } = createdPost;
    return NextResponse.json({ post }, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Member photo upload failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not publish the photo. Please try again.' }, { status: 503 });
  }
}
