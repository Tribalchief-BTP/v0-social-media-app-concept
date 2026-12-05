import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { posts } from '@/lib/db/schema';
import {
  createMongoPostComment,
  getMongoPostInteractionSummaries,
  hasMongoPost,
  listMongoPostComments,
  setMongoPostReaction,
} from '@/lib/mongo-store';
import { VISITOR_SESSION_COOKIE, VISITOR_SESSION_MAX_AGE_SECONDS, getOrCreateVisitorSession } from '@/lib/visitor-session';
import { getCommunityAccess } from '@/lib/community-access';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const postIdSchema = z.string().uuid();
const interactionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('reaction'), reaction: z.enum(['like', 'dislike']).nullable() }),
  z.object({ type: z.literal('comment'), text: z.string().trim().min(1).max(1000) }),
]);

type RouteContext = { params: Promise<{ id: string }> };

function jsonWithVisitorCookie(
  body: Record<string, unknown>,
  cookieValue: string | null,
  status = 200,
) {
  const response = NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
  if (cookieValue) {
    response.cookies.set(VISITOR_SESSION_COOKIE, cookieValue, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: VISITOR_SESSION_MAX_AGE_SECONDS,
    });
  }
  return response;
}

async function postExists(id: string) {
  const [mongoPost, legacyPost] = await Promise.allSettled([
    hasMongoPost(id),
    db.select({ id: posts.id }).from(posts).where(eq(posts.id, id)).limit(1),
  ]);
  if (mongoPost.status === 'fulfilled' && mongoPost.value) return true;
  return legacyPost.status === 'fulfilled' && legacyPost.value.length > 0;
}

export async function GET(request: NextRequest, context: RouteContext) {
  if (!getCommunityAccess(request.cookies).isAuthorized) {
    return NextResponse.json({ error: 'Membership login is required to view post interactions.' }, { status: 401 });
  }
  const { id } = await context.params;
  if (!postIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'This post could not be found.' }, { status: 404 });
  }

  const visitorSession = getOrCreateVisitorSession(request.cookies.get(VISITOR_SESSION_COOKIE)?.value);
  try {
    if (!await postExists(id)) {
      return jsonWithVisitorCookie({ error: 'This post could not be found.' }, visitorSession.cookieValue, 404);
    }
    const [summaries, comments] = await Promise.all([
      getMongoPostInteractionSummaries([id], visitorSession.visitorId),
      listMongoPostComments(id),
    ]);
    return jsonWithVisitorCookie({
      summary: summaries[id],
      comments,
    }, visitorSession.cookieValue);
  } catch {
    return jsonWithVisitorCookie({ error: 'Could not load this post’s comments.' }, visitorSession.cookieValue, 503);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  if (!getCommunityAccess(request.cookies).isAuthorized) {
    return NextResponse.json({ error: 'Membership login is required to interact with posts.' }, { status: 401 });
  }
  const origin = request.headers.get('origin');
  const requestHost = request.headers.get('x-forwarded-host')?.split(',')[0].trim()
    || request.headers.get('host');
  const requestProtocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim()
    || request.nextUrl.protocol.replace(':', '');
  const requestOrigin = requestHost ? `${requestProtocol}://${requestHost}` : request.nextUrl.origin;
  if (origin && origin !== requestOrigin) {
    return NextResponse.json({ error: 'This request could not be verified.' }, { status: 403 });
  }

  const { id } = await context.params;
  if (!postIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'This post could not be found.' }, { status: 404 });
  }
  const parsed = interactionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Check your reaction or comment and try again.' }, { status: 400 });
  }

  const visitorSession = getOrCreateVisitorSession(request.cookies.get(VISITOR_SESSION_COOKIE)?.value);
  try {
    if (!await postExists(id)) {
      return jsonWithVisitorCookie({ error: 'This post could not be found.' }, visitorSession.cookieValue, 404);
    }

    let comment: Awaited<ReturnType<typeof createMongoPostComment>> | null = null;
    if (parsed.data.type === 'reaction') {
      await setMongoPostReaction(id, visitorSession.visitorId, parsed.data.reaction);
    } else {
      comment = await createMongoPostComment({ postId: id, visitorId: visitorSession.visitorId, text: parsed.data.text });
    }

    const summaries = await getMongoPostInteractionSummaries([id], visitorSession.visitorId);
    return jsonWithVisitorCookie({ summary: summaries[id], comment }, visitorSession.cookieValue, 200);
  } catch {
    return jsonWithVisitorCookie({ error: 'Could not save your interaction. Please try again.' }, visitorSession.cookieValue, 503);
  }
}
