import { and, eq } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, getDatabaseErrorContext } from '@/lib/db/index';
import { postUploadChunks, postUploadSessions } from '@/lib/db/schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const idSchema = z.string().uuid();
const maxChunkSize = 3 * 1024 * 1024;

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; index: string }> },
) {
  const { id, index: indexParam } = await params;
  const parsedId = idSchema.safeParse(id);
  const chunkIndex = Number(indexParam);
  const uploadToken = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];

  if (!parsedId.success || !Number.isSafeInteger(chunkIndex) || chunkIndex < 0 || !idSchema.safeParse(uploadToken).success) {
    return NextResponse.json({ error: 'Invalid upload request.' }, { status: 400 });
  }

  try {
    const [session] = await db.select({
      uploadToken: postUploadSessions.uploadToken,
      totalSize: postUploadSessions.totalSize,
      chunkSize: postUploadSessions.chunkSize,
      chunkCount: postUploadSessions.chunkCount,
      expiresAt: postUploadSessions.expiresAt,
      completedPostId: postUploadSessions.completedPostId,
    }).from(postUploadSessions).where(and(
      eq(postUploadSessions.id, id),
      eq(postUploadSessions.uploadToken, uploadToken!),
    )).limit(1);

    if (!session || session.expiresAt <= new Date()) {
      return NextResponse.json({ error: 'This upload session has expired. Start the upload again.' }, { status: 404 });
    }
    if (session.completedPostId) {
      return NextResponse.json({ error: 'This upload has already been published.' }, { status: 409 });
    }
    if (chunkIndex >= session.chunkCount) {
      return NextResponse.json({ error: 'Invalid video chunk.' }, { status: 400 });
    }

    const expectedSize = Math.min(session.chunkSize, session.totalSize - chunkIndex * session.chunkSize);
    const contentLength = Number(request.headers.get('content-length') ?? 0);
    if (contentLength > maxChunkSize || (contentLength > 0 && contentLength !== expectedSize)) {
      return NextResponse.json({ error: 'The video chunk has an invalid size.' }, { status: 413 });
    }

    const chunkData = Buffer.from(await request.arrayBuffer());
    if (chunkData.byteLength !== expectedSize || chunkData.byteLength > maxChunkSize) {
      return NextResponse.json({ error: 'The video chunk has an invalid size.' }, { status: 400 });
    }
    if (chunkIndex === 0 && chunkData.toString('ascii', 4, 8) !== 'ftyp') {
      return NextResponse.json({ error: 'The selected file is not a valid MP4 video.' }, { status: 415 });
    }

    await db.insert(postUploadChunks).values({ uploadId: id, chunkIndex, chunkData }).onConflictDoUpdate({
      target: [postUploadChunks.uploadId, postUploadChunks.chunkIndex],
      set: { chunkData },
    });

    return NextResponse.json({ uploaded: true, chunkIndex }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Neon video chunk write failed:', getDatabaseErrorContext(error));
    return NextResponse.json({ error: 'Could not save this part of the video. Please retry the upload.' }, { status: 503 });
  }
}
