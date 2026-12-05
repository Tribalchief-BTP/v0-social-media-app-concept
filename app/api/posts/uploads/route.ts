import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createMongoUploadSession,
  deleteExpiredMongoUploadSession,
  listExpiredMongoUploadSessions,
} from '@/lib/mongo-store';
import { deleteS3MediaPrefix, getS3MediaPrefix, s3UploadChunkSize } from '@/lib/s3-media-store';
import { getCommunityAccess } from '@/lib/community-access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxVideoBytes = 700 * 1024 * 1024;
const chunkSize = s3UploadChunkSize;
const uploadCooldownMs = 30 * 1000;
const uploadCooldowns = new Map<string, number>();
const uploadSchema = z.object({
  totalSize: z.number().int().min(12).max(maxVideoBytes),
  displayName: z.string().trim().max(40).default(''),
  caption: z.string().trim().max(2200).default(''),
});

export async function POST(request: NextRequest) {
  const { isAuthorized, memberId } = getCommunityAccess(request.cookies);
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Membership login is required to upload videos.' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = uploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Choose an MP4 video between 12 bytes and 700 MB, and check the post details.' }, { status: 400 });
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
  const mediaKeyPrefix = getS3MediaPrefix(id);

  try {
    const expiredSessions = await listExpiredMongoUploadSessions();
    for (const expiredSession of expiredSessions) {
      if (expiredSession.mediaKeyPrefix) await deleteS3MediaPrefix(expiredSession.mediaKeyPrefix);
      await deleteExpiredMongoUploadSession(expiredSession.id);
    }

    await createMongoUploadSession({
      id,
      uploadToken,
      displayName: parsed.data.displayName,
      caption: parsed.data.caption,
      totalSize: parsed.data.totalSize,
      chunkSize,
      chunkCount,
      expiresAt: new Date(now + 24 * 60 * 60 * 1000),
      storageProvider: 's3',
      mediaKeyPrefix,
      creatorMemberId: memberId ?? undefined,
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
