import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { completeMongoUpload, getMongoUploadSession, MongoUploadError } from '@/lib/mongo-store';
import { verifyS3VideoUpload } from '@/lib/s3-media-store';
import { getCommunityAccess } from '@/lib/community-access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const idSchema = z.string().uuid();

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const uploadToken = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!idSchema.safeParse(id).success || !idSchema.safeParse(uploadToken).success) {
    return NextResponse.json({ error: 'Invalid upload request.' }, { status: 400 });
  }

  try {
    const uploadSession = await getMongoUploadSession(id, uploadToken!);
    const { isOwner, memberId } = getCommunityAccess(request.cookies);
    if (!uploadSession || (!isOwner && (!memberId || uploadSession.creatorMemberId !== memberId))) {
      return NextResponse.json({ error: 'Only the member who started this upload can publish it.' }, { status: 403 });
    }
    const s3UploadVerified = uploadSession?.storageProvider === 's3' && !uploadSession.completedPostId;
    if (s3UploadVerified) {
      if (!uploadSession.mediaKeyPrefix) {
        return NextResponse.json({ error: 'The upload storage location is missing.' }, { status: 409 });
      }
      try {
        await verifyS3VideoUpload({
          prefix: uploadSession.mediaKeyPrefix,
          totalSize: uploadSession.totalSize,
          chunkSize: uploadSession.chunkSize,
          chunkCount: uploadSession.chunkCount,
        });
      } catch (error) {
        console.error('S3 video upload verification failed:', error instanceof Error ? error.message : 'Unknown storage error');
        return NextResponse.json({ error: 'Could not verify all video parts. Retry the upload.' }, { status: 409 });
      }
    }

    const result = await completeMongoUpload(id, uploadToken!, Boolean(s3UploadVerified));
    const { creatorMemberId: _creatorMemberId, ...post } = result.post;
    return NextResponse.json({ post }, {
      status: result.alreadyPublished ? 200 : 201,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    if (error instanceof MongoUploadError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('Video finalization failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not publish the video. Retry the upload.' }, { status: 503 });
  }
}
