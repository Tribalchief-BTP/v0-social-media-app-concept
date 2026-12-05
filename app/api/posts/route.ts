import { NextRequest, NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { posts } from '@/lib/db/schema';

export const dynamic = 'force-dynamic';

const createPostSchema = z.object({
  displayName: z.string().trim().max(40).default('Bandwagon member'),
  caption: z.string().trim().max(2200).default(''),
  storageUrl: z.string().url().max(2048),
  contentType: z.enum(['image', 'video']),
});

const publicBlobHost = (hostname: string) =>
  hostname === 'public.blob.vercel-storage.com' || hostname.endsWith('.public.blob.vercel-storage.com');

export async function GET(request: NextRequest) {
  const parsedLimit = Number(request.nextUrl.searchParams.get('limit') ?? '24');
  const parsedOffset = Number(request.nextUrl.searchParams.get('offset') ?? '0');
  const limit = Number.isFinite(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 50) : 24;
  const offset = Number.isFinite(parsedOffset) ? Math.max(parsedOffset, 0) : 0;

  try {
    const results = await db.select().from(posts).orderBy(desc(posts.createdAt), desc(posts.id)).limit(limit).offset(offset);
    return NextResponse.json({ posts: results, hasMore: results.length === limit });
  } catch (error) {
    console.error('Posts query failed:', error);
    return NextResponse.json({ error: 'Could not load posts.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createPostSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Check the post details and try again.' }, { status: 400 });
  }

  const mediaUrl = new URL(parsed.data.storageUrl);
  if (mediaUrl.protocol !== 'https:' || !publicBlobHost(mediaUrl.hostname)) {
    return NextResponse.json({ error: 'Posts must use a public Vercel Blob media URL.' }, { status: 400 });
  }

  try {
    const [post] = await db.insert(posts).values({
      displayName: parsed.data.displayName || 'Bandwagon member',
      caption: parsed.data.caption,
      storageUrl: mediaUrl.toString(),
      contentType: parsed.data.contentType,
    }).returning();

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error('Post creation failed:', error);
    return NextResponse.json({ error: 'Could not publish this post.' }, { status: 500 });
  }
}
