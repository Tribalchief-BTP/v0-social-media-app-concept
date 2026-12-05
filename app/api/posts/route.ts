import { experimental_generateVideo as generateVideo } from 'ai';
import { NextRequest, NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { posts } from '@/lib/db/schema';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const createPostSchema = z.object({
  prompt: z.string().trim().min(8).max(700),
  displayName: z.string().trim().max(40).default('Bandwagon member'),
  caption: z.string().trim().max(2200).default(''),
});

const maxVideoBytes = 12 * 1024 * 1024;
const maxUploadVideoBytes = 4 * 1024 * 1024;
const generationCooldownMs = 2 * 60 * 1000;
const uploadCooldownMs = 30 * 1000;
const generationCooldowns = new Map<string, number>();
const uploadCooldowns = new Map<string, number>();
const uploadPostSchema = z.object({
  displayName: z.string().trim().max(40).default(''),
  caption: z.string().trim().max(2200).default(''),
});

async function saveVideoPost(videoData: Buffer, displayName: string, caption: string) {
  const id = randomUUID();
  const [post] = await db.insert(posts).values({
    id,
    displayName: displayName || 'Bandwagon member',
    caption,
    storageUrl: `/api/posts/${id}/media`,
    videoData,
    contentType: 'video',
  }).returning({
    id: posts.id,
    displayName: posts.displayName,
    caption: posts.caption,
    contentType: posts.contentType,
    createdAt: posts.createdAt,
  });

  return { ...post, storageUrl: `/api/posts/${post.id}/media` };
}

async function handleVideoUpload(request: NextRequest) {
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > maxUploadVideoBytes + 64 * 1024) {
    return NextResponse.json({ error: 'Choose an MP4 video under 4 MB.' }, { status: 413 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: 'Could not read the uploaded video.' }, { status: 400 });

  const file = formData.get('video');
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Choose an MP4 video to upload.' }, { status: 400 });
  }
  if (file.size > maxUploadVideoBytes) {
    return NextResponse.json({ error: 'Choose an MP4 video under 4 MB.' }, { status: 413 });
  }
  if (file.type && file.type !== 'video/mp4') {
    return NextResponse.json({ error: 'Only MP4 videos are supported.' }, { status: 415 });
  }

  const metadata = uploadPostSchema.safeParse({
    displayName: formData.get('displayName') ?? '',
    caption: formData.get('caption') ?? '',
  });
  if (!metadata.success) {
    return NextResponse.json({ error: 'Check the display name and caption length.' }, { status: 400 });
  }

  const videoData = Buffer.from(await file.arrayBuffer());
  if (videoData.toString('ascii', 4, 8) !== 'ftyp') {
    return NextResponse.json({ error: 'The selected file is not a valid MP4 video.' }, { status: 415 });
  }

  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  for (const [ip, expiresAt] of uploadCooldowns) {
    if (expiresAt <= now) uploadCooldowns.delete(ip);
  }
  if ((uploadCooldowns.get(ipAddress) ?? 0) > now) {
    return NextResponse.json({ error: 'Please wait a few seconds before uploading another video.' }, { status: 429 });
  }
  if (uploadCooldowns.size >= 500) {
    return NextResponse.json({ error: 'Video uploads are busy right now. Please try again shortly.' }, { status: 503 });
  }

  uploadCooldowns.set(ipAddress, now + uploadCooldownMs);
  try {
    const post = await saveVideoPost(videoData, metadata.data.displayName, metadata.data.caption);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    uploadCooldowns.delete(ipAddress);
    console.error('Uploaded video database write failed:', error instanceof Error ? error.message : 'Unknown database error');
    return NextResponse.json({ error: 'The video could not be saved. Please try again.' }, { status: 503 });
  }
}

export async function GET(request: NextRequest) {
  const parsedLimit = Number(request.nextUrl.searchParams.get('limit') ?? '24');
  const parsedOffset = Number(request.nextUrl.searchParams.get('offset') ?? '0');
  const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 50) : 24;
  const offset = Number.isFinite(parsedOffset) ? Math.max(parsedOffset, 0) : 0;

  try {
    const results = await db.select({
      id: posts.id,
      displayName: posts.displayName,
      caption: posts.caption,
      storageUrl: posts.storageUrl,
      contentType: posts.contentType,
      createdAt: posts.createdAt,
    }).from(posts).orderBy(desc(posts.createdAt), desc(posts.id)).limit(limit).offset(offset);
    const feedPosts = results.map((post) => ({
      ...post,
      storageUrl: post.storageUrl.startsWith('data:video/mp4;base64,')
        ? `/api/posts/${post.id}/media`
        : post.storageUrl,
    }));
    return NextResponse.json({ posts: feedPosts, hasMore: results.length === limit });
  } catch (error) {
    console.error('Posts query failed:', error);
    return NextResponse.json({ error: 'Could not load posts.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.get('content-type')?.toLowerCase().includes('multipart/form-data')) {
    return handleVideoUpload(request);
  }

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
    const post = await saveVideoPost(generatedVideo, parsed.data.displayName || 'Bandwagon member', parsed.data.caption);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    generationCooldowns.delete(ipAddress);
    console.error('Generated video database write failed:', error instanceof Error ? error.message : 'Unknown database error');
    return NextResponse.json({ error: 'The video was generated but could not be saved. Please try again.' }, { status: 503 });
  }
}
