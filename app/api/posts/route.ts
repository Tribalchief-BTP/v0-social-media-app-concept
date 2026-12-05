import { experimental_generateVideo as generateVideo } from 'ai';
import { NextRequest, NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { posts } from '@/lib/db/schema';
import {
  createMongoPost,
  deleteMongoPost,
  listMongoPosts,
  type MongoPost,
} from '@/lib/mongo-store';
import { hasOwnerSession, OWNER_SESSION_COOKIE } from '@/lib/owner-session';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const createPostSchema = z.object({
  prompt: z.string().trim().min(8).max(700),
  displayName: z.string().trim().max(40).default('Bandwagon member'),
  caption: z.string().trim().max(2200).default(''),
});

const maxVideoBytes = 12 * 1024 * 1024;
const generationCooldownMs = 2 * 60 * 1000;
const generationCooldowns = new Map<string, number>();

function comparePosts(a: MongoPost, b: MongoPost) {
  return b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);
}

export async function GET(request: NextRequest) {
  const parsedLimit = Number(request.nextUrl.searchParams.get('limit') ?? '24');
  const parsedOffset = Number(request.nextUrl.searchParams.get('offset') ?? '0');
  const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 50) : 24;
  const offset = Number.isFinite(parsedOffset) ? Math.min(Math.max(parsedOffset, 0), 5000) : 0;
  const sourceLimit = limit + offset + 1;
  const isOwner = hasOwnerSession(request.cookies.get(OWNER_SESSION_COOKIE)?.value);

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
  return NextResponse.json({ posts: feedPosts, hasMore: allPosts.length > offset + limit, isOwner });
}

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: 'Only the owner can remove community videos.' }, { status: 403 });
  }

  if (!hasOwnerSession(request.cookies.get(OWNER_SESSION_COOKIE)?.value)) {
    return NextResponse.json({ error: 'Only the owner can remove community videos.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = z.object({ id: z.string().uuid() }).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Choose a valid video to remove.' }, { status: 400 });
  }

  try {
    const deleted = await deleteMongoPost(parsed.data.id);
    if (!deleted) {
      return NextResponse.json({ error: 'This video is an existing Neon post and cannot be removed from MongoDB.' }, { status: 409 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Owner video takedown failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not remove the video. Please try again.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createPostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Add a video description and check the post details.' }, { status: 400 });
  }

  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const nextAllowedAt = generationCooldowns.get(ipAddress) ?? 0;
  if (nextAllowedAt > now) {
    return NextResponse.json({ error: 'Please wait a couple of minutes before generating another video.' }, { status: 429 });
  }
  for (const [ip, expiresAt] of generationCooldowns) {
    if (expiresAt <= now) generationCooldowns.delete(ip);
  }
  if (generationCooldowns.size >= 500) {
    return NextResponse.json({ error: 'Video generation is busy right now. Please try again shortly.' }, { status: 503 });
  }

  generationCooldowns.set(ipAddress, now + generationCooldownMs);
  let generatedVideo: Buffer;
  try {
    const { video } = await generateVideo({
      model: 'spacexai/grok-imagine-video-1.5',
      prompt: parsed.data.prompt,
      aspectRatio: '9:16',
      duration: 6,
      poll: { intervalMs: 5000, timeoutMs: 240000 },
    });
    generatedVideo = Buffer.from(video.base64, 'base64');
  } catch (error) {
    generationCooldowns.delete(ipAddress);
    const errorDetails = error instanceof Error
      ? `${error.message} ${error.cause instanceof Error ? error.cause.message : ''}`
      : String(error);
    console.error('Grok video generation failed:', error instanceof Error ? error.message : 'Unknown provider error');

    if (/customer_verification_required|valid credit card on file/i.test(errorDetails)) {
      return NextResponse.json({
        error: 'Vercel AI Gateway requires a valid payment card on file before Grok video generation can run.',
        billingUrl: 'https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fai%3Fmodal%3Dadd-credit-card',
      }, { status: 402 });
    }

    return NextResponse.json({ error: 'Grok could not generate that video. Please revise the description and try again.' }, { status: 502 });
  }

  if (!generatedVideo.byteLength || generatedVideo.byteLength > maxVideoBytes) {
    generationCooldowns.delete(ipAddress);
    return NextResponse.json({ error: 'The generated video was too large to publish. Try a shorter or simpler prompt.' }, { status: 413 });
  }

  try {
    const post = await createMongoPost({
      displayName: parsed.data.displayName || 'Bandwagon member',
      caption: parsed.data.caption,
      videoData: generatedVideo,
    });
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    generationCooldowns.delete(ipAddress);
    console.error('Generated video database write failed:', error instanceof Error ? error.message : 'Unknown database error');
    return NextResponse.json({ error: 'The video was generated but could not be saved. Please try again.' }, { status: 503 });
  }
}
