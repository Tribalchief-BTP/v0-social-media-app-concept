import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getMongoUploadSession, reserveMonthlyUploadBytes, saveMongoUploadChunk } from '@/lib/mongo-store';
import { putS3VideoChunk } from '@/lib/s3-media-store';
import { getCommunityAccess } from '@/lib/community-access';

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
    const session = await getMongoUploadSession(id, uploadToken);
    if (!session || session.expiresAt <= new Date()) {
      return NextResponse.json({ error: 'This upload session has expired. Start the upload again.' }, { status: 404 });
    }
    const { isOwner, memberId } = getCommunityAccess(request.cookies);
    if (!isOwner && (!memberId || session.creatorMemberId !== memberId)) {
      return NextResponse.json({ error: 'Only the member who started this upload can continue it.' }, { status: 403 });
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

    if (!await reserveMonthlyUploadBytes(expectedSize)) {
      return NextResponse.json({ error: 'The monthly upload allowance has been reached. Please try again next month.' }, { status: 429, headers: { 'Cache-Control': 'no-store' } });
    }

    const chunkData = Buffer.from(await request.arrayBuffer());
    if (chunkData.byteLength !== expectedSize || chunkData.byteLength > maxChunkSize) {
      return NextResponse.json({ error: 'The video chunk has an invalid size.' }, { status: 400 });
    }
    if (chunkIndex === 0 && chunkData.toString('ascii', 4, 8) !== 'ftyp') {
      return NextResponse.json({ error: 'The selected file is not a valid MP4 video.' }, { status: 415 });
    }

    if (session.storageProvider === 's3') {
      if (!session.mediaKeyPrefix) throw new Error('The S3 upload key is missing.');
      await putS3VideoChunk(session.mediaKeyPrefix, chunkIndex, chunkData);
    } else {
      await saveMongoUploadChunk(id, chunkIndex, chunkData);
    }
    return NextResponse.json({ uploaded: true, chunkIndex }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('S3 video chunk write failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not save this part of the video. Please retry the upload.' }, { status: 503 });
  }
}
