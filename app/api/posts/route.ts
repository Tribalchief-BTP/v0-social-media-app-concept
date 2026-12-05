import { NextRequest, NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { posts } from '@/lib/db/schema';
import {
  deleteMongoPost,
  getMongoPostInteractionSummaries,
  getMongoPostMediaKeyPrefix,
  getMongoPostCreatorMemberId,
  listMongoPosts,
  type MongoPost,
} from '@/lib/mongo-store';
import { VISITOR_SESSION_COOKIE, VISITOR_SESSION_MAX_AGE_SECONDS, getOrCreateVisitorSession } from '@/lib/visitor-session';
import { getCommunityAccess } from '@/lib/community-access';
import { deleteS3MediaPrefix } from '@/lib/s3-media-store';

export const dynamic = 'force-dynamic';

function comparePosts(a: MongoPost, b: MongoPost) {
  return b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
}

export async function GET(request: NextRequest) {
  const parsedLimit = Number(request.nextUrl.searchParams.get('limit') ?? '24');
  const parsedOffset = Number(request.nextUrl.searchParams.get('offset') ?? '0');
  const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 50) : 24;
  const offset = Number.isFinite(parsedOffset) ? Math.min(Math.max(parsedOffset, 0), 5000) : 0;
  const sourceLimit = limit + offset + 1;
  const { isOwner, memberId, isAuthorized } = getCommunityAccess(request.cookies);
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Membership login is required to view community posts.' }, { status: 401 });
  }

  const [mongoResult, legacyResult] = await Promise.allSettled([
    listMongoPosts(sourceLimit, 0),
    db.select({
      id: posts.id,
      displayName: posts.displayName,
      caption: posts.caption,
      storageUrl: posts.storageUrl,
      contentType: posts.contentType,
      createdAt: posts.createdAt,
    }).from(posts).orderBy(desc(posts.createdAt), desc(posts.id)).limit(sourceLimit),
  ]);

  if (mongoResult.status === 'rejected' && legacyResult.status === 'rejected') {
    console.error('Post feed queries failed:', {
      mongo: mongoResult.reason instanceof Error ? mongoResult.reason.message : 'Unknown error',
      legacy: legacyResult.reason instanceof Error ? legacyResult.reason.message : 'Unknown error',
    });
    return NextResponse.json({ error: 'Could not load posts.' }, { status: 503 });
  }

  const postsById = new Map<string, MongoPost>();
  if (mongoResult.status === 'fulfilled') {
    for (const post of mongoResult.value) postsById.set(post.id, post);
  }
  if (legacyResult.status === 'fulfilled') {
    for (const post of legacyResult.value) {
      postsById.set(post.id, {
        ...post,
        createdAt: post.createdAt.toISOString(),
        storageUrl: post.storageUrl.startsWith('data:video/mp4;base64,')
          ? `/api/posts/${post.id}/media`
          : post.storageUrl,
      });
    }
  }

  const allPosts = [...postsById.values()].sort(comparePosts);
  const feedPosts = allPosts.slice(offset, offset + limit);
  const visitorSession = getOrCreateVisitorSession(request.cookies.get(VISITOR_SESSION_COOKIE)?.value);
  const interactionSummaries = await getMongoPostInteractionSummaries(
    feedPosts.map((post) => post.id),
    visitorSession.visitorId,
  );
  const postsWithInteractions = feedPosts.map((post) => {
    const { creatorMemberId, ...publicPost } = post;
    return {
      ...publicPost,
      ...interactionSummaries[post.id],
      canDelete: isOwner || Boolean(memberId && creatorMemberId === memberId),
    };
  });
  const response = NextResponse.json({
    posts: postsWithInteractions,
    hasMore: allPosts.length > offset + limit,
    isOwner,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
  if (visitorSession.cookieValue) {
    response.cookies.set(VISITOR_SESSION_COOKIE, visitorSession.cookieValue, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: VISITOR_SESSION_MAX_AGE_SECONDS,
    });
  }
  return response;
}

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: 'Only same-origin member requests can remove community posts.' }, { status: 403 });
  }

  const { isOwner, memberId, isAuthorized } = getCommunityAccess(request.cookies);
  if (!isAuthorized) {
    return NextResponse.json({ error: 'Membership login is required to remove community posts.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().uuid() }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Choose a valid video to remove.' }, { status: 400 });
  }

  try {
    if (!isOwner && await getMongoPostCreatorMemberId(parsed.data.id) !== memberId) {
      return NextResponse.json({ error: 'Members can only remove their own posts.' }, { status: 403 });
    }
    const mediaKeyPrefix = await getMongoPostMediaKeyPrefix(parsed.data.id);
    if (mediaKeyPrefix) await deleteS3MediaPrefix(mediaKeyPrefix);
    const deleted = await deleteMongoPost(parsed.data.id);
    if (!deleted) {
      return NextResponse.json({ error: 'This post is an existing Neon record and cannot be removed from MongoDB.' }, { status: 409 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Owner video takedown failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not remove the video. Please try again.' }, { status: 503 });
  }
}

