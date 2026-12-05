import { and, asc, eq, gte, lte, sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/index';
import { postUploadChunks, postUploadSessions, posts } from '@/lib/db/schema';
import { getMongoMediaInfo, readMongoVideoRange } from '@/lib/mongo-store';
import { readS3VideoRange } from '@/lib/s3-media-store';
import type { MongoMediaInfo } from '@/lib/mongo-store';
import { getCommunityAccess } from '@/lib/community-access';
import { z } from 'zod';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxVideoBytes = 1_500 * 1024 * 1024;
const maxSocialOwnerVideoBytes = 2 * 1024 * 1024 * 1024;
const maxResponseBytes = 3 * 1024 * 1024;
const idSchema = z.string().uuid();

type VideoRange = { start: number; end: number; status: number };

function rangeNotSatisfiable(size: number) {
  return new Response(null, {
    status: 416,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes */${size}`,
    },
  });
}

function getVideoRange(request: Request, size: number): VideoRange | Response {
  const rangeHeader = request.headers.get('range');
  let start = 0;
  let end = size - 1;
  let status = 200;

  if (rangeHeader) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (!range || (range[1] === '' && range[2] === '')) return rangeNotSatisfiable(size);

    if (range[1] === '') {
      const suffixLength = Number(range[2]);
      if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return rangeNotSatisfiable(size);
      start = Math.max(size - Math.min(suffixLength, maxResponseBytes), 0);
    } else {
      start = Number(range[1]);
      if (range[2] !== '') end = Math.min(Number(range[2]), size - 1);
    }

    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) {
      return rangeNotSatisfiable(size);
    }
    status = 206;
  }

  end = Math.min(end, start + maxResponseBytes - 1);
  return { start, end, status };
}

function videoResponse(bytes: Buffer, size: number, range: VideoRange) {
  const responseLength = range.end - range.start + 1;
  if (bytes.byteLength !== responseLength) {
    return NextResponse.json({ error: 'Could not load this video.' }, { status: 500 });
  }

  const status = responseLength < size ? 206 : range.status;
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, no-store',
    'Content-Length': String(bytes.byteLength),
    'Content-Type': 'video/mp4',
    'X-Content-Type-Options': 'nosniff',
  });
  if (status === 206) headers.set('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
  return new Response(bytes, { status, headers });
}

async function serveMongoVideo(request: Request, id: string, media: MongoMediaInfo, maximumSize = maxVideoBytes) {
  if (!media.size || media.size > maximumSize) {
    return NextResponse.json({ error: 'Video is unavailable.' }, { status: 404 });
  }
  const range = getVideoRange(request, media.size);
  if (range instanceof Response) return range;
  if (media.s3Prefix && !media.chunkSize) {
    return NextResponse.json({ error: 'Video is unavailable.' }, { status: 404 });
  }
  const bytes = media.s3Prefix && media.chunkSize
    ? await readS3VideoRange(media.s3Prefix, media.chunkSize, range.start, range.end)
    : await readMongoVideoRange(id, range.start, range.end, media.videoData, media.session);
  if (!bytes) return NextResponse.json({ error: 'Could not load this video.' }, { status: 500 });
  return videoResponse(bytes, media.size, range);
}

async function serveLegacyVideo(request: Request, id: string) {
  const [post] = await db.select({
    storageUrl: posts.storageUrl,
    size: sql<number | null>`octet_length(${posts.videoData})`,
  }).from(posts).where(eq(posts.id, id)).limit(1);
  if (!post) return null;

  let legacyVideo: Buffer | null = null;
  let size = post.size ?? 0;
  let uploadSession: { id: string; chunkSize: number; totalSize: number } | null = null;

  if (!size) {
    const [session] = await db.select({
      id: postUploadSessions.id,
      chunkSize: postUploadSessions.chunkSize,
      totalSize: postUploadSessions.totalSize,
    }).from(postUploadSessions).where(eq(postUploadSessions.completedPostId, id)).limit(1);
    if (session) {
      uploadSession = session;
      size = session.totalSize;
    }
  }

  if (!size) {
    const legacyMatch = post.storageUrl.match(/^data:video\/mp4;base64,([A-Za-z0-9+/]+=*)$/);
    if (!legacyMatch) return null;
    legacyVideo = Buffer.from(legacyMatch[1], 'base64');
    size = legacyVideo.byteLength;
  }
  if (!size || size > maxVideoBytes) {
    return NextResponse.json({ error: 'Video is unavailable.' }, { status: 404 });
  }

  const range = getVideoRange(request, size);
  if (range instanceof Response) return range;
  const responseLength = range.end - range.start + 1;
  let bytes: Buffer | undefined;
  if (legacyVideo) {
    bytes = legacyVideo.subarray(range.start, range.end + 1);
  } else if (uploadSession) {
    const firstChunkIndex = Math.floor(range.start / uploadSession.chunkSize);
    const lastChunkIndex = Math.floor(range.end / uploadSession.chunkSize);
    const videoChunks = await db.select({
      chunkIndex: postUploadChunks.chunkIndex,
      data: postUploadChunks.chunkData,
    }).from(postUploadChunks).where(and(
      eq(postUploadChunks.uploadId, uploadSession.id),
      gte(postUploadChunks.chunkIndex, firstChunkIndex),
      lte(postUploadChunks.chunkIndex, lastChunkIndex),
    )).orderBy(asc(postUploadChunks.chunkIndex));

    const parts = videoChunks.map((videoChunk) => {
      const chunkStart = videoChunk.chunkIndex * uploadSession!.chunkSize;
      const localStart = Math.max(0, range.start - chunkStart);
      const localEnd = Math.min(videoChunk.data.byteLength, range.end - chunkStart + 1);
      return Buffer.from(videoChunk.data).subarray(localStart, localEnd);
    }).filter((part) => part.byteLength > 0);
    const assembledBytes = parts.reduce((total, part) => total + part.byteLength, 0);
    if (assembledBytes === responseLength) bytes = Buffer.concat(parts, responseLength);
  } else {
    bytes = (await db.select({
      data: sql<Buffer>`substring(${posts.videoData} from ${range.start + 1} for ${responseLength})`,
    }).from(posts).where(eq(posts.id, id)).limit(1))[0]?.data;
  }

  if (!bytes || bytes.byteLength !== responseLength) {
    return NextResponse.json({ error: 'Could not load this video.' }, { status: 500 });
  }
  return videoResponse(bytes, size, range);
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const hasMemberAccess = getCommunityAccess(request.cookies).isAuthorized;
  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
  }

  let mongoError: unknown;
  try {
    const media = await getMongoMediaInfo(id);
    if (!hasMemberAccess && !(media?.publicSocial && ['image', 'video'].includes(media.contentType))) {
      return NextResponse.json({ error: 'Membership login is required to view this media.' }, { status: 401 });
    }
    if (media?.contentType === 'image') {
      if (!media.videoData || media.size > 15 * 1024 * 1024 || !media.mediaMimeType) {
        return NextResponse.json({ error: 'Image is unavailable.' }, { status: 404 });
      }
      return new Response(media.videoData, {
        headers: {
          'Cache-Control': 'private, no-store',
          'Content-Length': String(media.size),
          'Content-Type': media.mediaMimeType,
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    if (media) {
      const maximumSize = media.publicSocial ? maxSocialOwnerVideoBytes : maxVideoBytes;
      return await serveMongoVideo(request, id, media, maximumSize);
    }
  } catch (error) {
    mongoError = error;
  }

  if (!hasMemberAccess) {
    return NextResponse.json({ error: 'Membership login is required to view this media.' }, { status: 401 });
  }

  try {
    const legacyResponse = await serveLegacyVideo(request, id);
    if (legacyResponse) return legacyResponse;
    if (mongoError) {
      console.error('Mongo video retrieval failed:', mongoError instanceof Error ? mongoError.message : 'Unknown error');
      return NextResponse.json({ error: 'Could not load this video.' }, { status: 503 });
    }
    return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
  } catch (error) {
    console.error('Video retrieval failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not load this video.' }, { status: 503 });
  }
}
