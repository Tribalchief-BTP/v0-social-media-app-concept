import { randomUUID } from 'node:crypto';
import { and, inArray, isNull, lte } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, getDatabaseErrorContext } from '@/lib/db/index';
import { postUploadChunks, postUploadSessions } from '@/lib/db/schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxVideoBytes = 700 * 1024 * 1024;
const chunkSize = 3 * 1024 * 1024;
const uploadCooldownMs = 30 * 1000;
const uploadCooldowns = new Map<string, number>();
const uploadSchema = z.object({
  totalSize: z.number().int().min(12).max(maxVideoBytes),
  displayName: z.string().trim().max(40).default(''),
  caption: z.string().trim().max(2200).default(''),
});

export async function POST(request: NextRequest) {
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

  try {
    const expiredSessions = await db.select({ id: postUploadSessions.id })
      .from(postUploadSessions)
      .where(and(lte(postUploadSessions.expiresAt, new Date()), isNull(postUploadSessions.completedPostId)))
      .limit(20);
    if (expiredSessions.length) {
      const expiredIds = expiredSessions.map((session) => session.id);
      await db.delete(postUploadChunks).where(inArray(postUploadChunks.uploadId, expiredIds));
      await db.delete(postUploadSessions).where(inArray(postUploadSessions.id, expiredIds));
    }

    await db.insert(postUploadSessions).values({
      id,
      uploadToken,
      displayName: parsed.data.displayName,
      caption: parsed.data.caption,
      totalSize: parsed.data.totalSize,
      chunkSize,
      chunkCount,
      expiresAt: new Date(now + 24 * 60 * 60 * 1000),
    });
    uploadCooldowns.set(ipAddress, now + uploadCooldownMs);

    return NextResponse.json({ uploadId: id, uploadToken, chunkSize, chunkCount }, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Neon upload session creation failed:', getDatabaseErrorContext(error));
    return NextResponse.json({ error: 'Could not start the upload. Please try again.' }, { status: 503 });
  }
}
