import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createMongoUploadSession,
  deleteExpiredMongoUploadSession,
  hasMonthlyUploadCapacity,
  listExpiredMongoUploadSessions,
} from '@/lib/mongo-store';
import { deleteS3MediaPrefix, getS3MediaPrefix, s3UploadChunkSize } from '@/lib/s3-media-store';
import { getCommunityAccess } from '@/lib/community-access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxVideoBytes = 1_500 * 1024 * 1024;
const maxSocialOwnerVideoBytes = 2 * 1024 * 1024 * 1024;
const chunkSize = s3UploadChunkSize;
const uploadCooldownMs = 30 * 1000;
const uploadCooldowns = new Map<string, number>();
const uploadSchema = z.object({
  totalSize: z.number().int().min(12).max(maxSocialOwnerVideoBytes),
  displayName: z.string().trim().max(40).default(''),
  caption: z.string().trim().max(2200).default(''),
  publicSocial: z.boolean().default(false),
});

export async function POST(request: NextRequest) {
  const { isOwner, isAuthorized, memberId } = getCommunityAccess(request.cookies);
  const body = await request.json().catch(() => null);
  const parsed = uploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Check the MP4 video size and post details.' }, { status: 400 });
  }

  if (!isAuthorized) {
    return NextResponse.json({ error: 'Owner or paid membership login is required to upload videos.' }, { status: 401 });
  }

  const maximumVideoBytes = parsed.data.publicSocial && isOwner ? maxSocialOwnerVideoBytes : maxVideoBytes;
  if (parsed.data.totalSize > maximumVideoBytes) {
    return NextResponse.json({ error: `This video exceeds the ${maximumVideoBytes === maxSocialOwnerVideoBytes ? '2 GB owner social' : '1,500 MB'} upload limit.` }, { status: 413 });
  }
  if (parsed.data.publicSocial && !isOwner && parsed.data.displayName.length < 2) {
    return NextResponse.json({ error: 'Add a display name at least 2 characters long for your public video post.' }, { status: 400 });
  }

  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  for (const [ip, expiresAt] of uploadCooldowns) {
    if (expiresAt <= now) uploadCooldowns.delete(ip);
  }
  if ((uploadCooldowns.get(ipAddress) ?? 0) > now) {
    return NextResponse.json({ error: 'Please wait a few seconds before starting another video upload.' }, { status: 429 });
  }
  if (uploadCooldowns.size >= 500) {
    return NextResponse.json({ error: 'Video uploads are busy right now. Please try again shortly.' }, { status: 503 });
  }

  const id = randomUUID();
  const uploadToken = randomUUID();
  const chunkCount = Math.ceil(parsed.data.totalSize / chunkSize);
  const mediaKeyPrefix = getS3MediaPrefix(id, parsed.data.publicSocial);

  try {
    if (!await hasMonthlyUploadCapacity(parsed.data.totalSize)) {
      return NextResponse.json({ error: 'This video exceeds the remaining monthly upload allowance. Please try a smaller video or try again next month.' }, { status: 429, headers: { 'Cache-Control': 'no-store' } });
    }
    const expiredSessions = await listExpiredMongoUploadSessions();
    for (const expiredSession of expiredSessions) {
      if (expiredSession.mediaKeyPrefix) await deleteS3MediaPrefix(expiredSession.mediaKeyPrefix);
      await deleteExpiredMongoUploadSession(expiredSession.id);
    }

    await createMongoUploadSession({
      id,
      uploadToken,
      displayName: parsed.data.publicSocial && isOwner ? 'Championbandwagon' : parsed.data.displayName,
      caption: parsed.data.caption,
      totalSize: parsed.data.totalSize,
      chunkSize,
      chunkCount,
      expiresAt: new Date(now + 24 * 60 * 60 * 1000),
      storageProvider: 's3',
      mediaKeyPrefix,
      creatorMemberId: memberId ?? undefined,
      publicSocial: parsed.data.publicSocial,
    });
    uploadCooldowns.set(ipAddress, now + uploadCooldownMs);

    return NextResponse.json({ uploadId: id, uploadToken, chunkSize, chunkCount }, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('S3 upload session creation failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not start the upload. Please try again.' }, { status: 503 });
  }
}
