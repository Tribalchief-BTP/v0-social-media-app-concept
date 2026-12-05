import { NextRequest, NextResponse } from 'next/server';
import { getAuth, type Auth } from '@/lib/auth';
import { z } from 'zod';
import {
  createMongoPostComment,
  getMongoPost,
  getMongoPostInteractionSummaries,
  listMongoPostComments,
  setMongoPostReaction,
} from '@/lib/mongo-store';
import { getOrCreateVisitorSession, VISITOR_SESSION_COOKIE, VISITOR_SESSION_MAX_AGE_SECONDS } from '@/lib/visitor-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };
const postIdSchema = z.string().uuid();
const interactionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('reaction'), reaction: z.enum(['like', 'dislike']).nullable() }),
  z.object({ type: z.literal('comment'), text: z.string().trim().min(1).max(1000) }),
]);
const commentCooldowns = new Map<string, number>();

function jsonWithVisitorCookie(body: Record<string, unknown>, cookieValue: string | null, status = 200) {
  const response = NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
  if (cookieValue) response.cookies.set(VISITOR_SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: VISITOR_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host')?.split(',')[0].trim() ?? request.headers.get('host');
  try {
    return Boolean(host) && new URL(origin).host.toLowerCase() === host?.toLowerCase();
  } catch {
    return false;
  }
}

async function getPublicSocialPost(id: string) {
  const post = await getMongoPost(id);
  return post?.publicSocial && ['image', 'text', 'video'].includes(post.contentType) ? post : null;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!postIdSchema.safeParse(id).success) return NextResponse.json({ error: 'This post could not be found.' }, { status: 404 });
  const visitor = getOrCreateVisitorSession(request.cookies.get(VISITOR_SESSION_COOKIE)?.value);
  try {
    if (!await getPublicSocialPost(id)) return jsonWithVisitorCookie({ error: 'This post could not be found.' }, visitor.cookieValue, 404);
    const memberSession = await getAuth().then((auth) => auth.api.getSession({ headers: request.headers })).catch(() => null);
    const viewerId = memberSession?.user.emailVerified ? memberSession.user.id : visitor.visitorId;
    const [summaries, comments] = await Promise.all([
      getMongoPostInteractionSummaries([id], viewerId),
      listMongoPostComments(id),
    ]);
    return jsonWithVisitorCookie({ summary: summaries[id], comments }, visitor.cookieValue);
  } catch {
    return jsonWithVisitorCookie({ error: 'Could not load comments for this post.' }, visitor.cookieValue, 503);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'This request could not be verified.' }, { status: 403 });
  const { id } = await context.params;
  if (!postIdSchema.safeParse(id).success) return NextResponse.json({ error: 'This post could not be found.' }, { status: 404 });
  let memberSession: Awaited<ReturnType<Auth['api']['getSession']>>;
  try {
    memberSession = await (await getAuth()).api.getSession({ headers: request.headers });
  } catch {
    return NextResponse.json({ error: 'The account service is temporarily unavailable.' }, { status: 503 });
  }
  if (!memberSession?.user.emailVerified) {
    return NextResponse.json({ error: 'Sign in with a verified profile to react or comment.' }, { status: 401 });
  }
  const parsed = interactionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Check your reaction or comment and try again.' }, { status: 400 });

  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  if (parsed.data.type === 'comment' && (commentCooldowns.get(ipAddress) ?? 0) > now) {
    return NextResponse.json({ error: 'Please wait a few seconds before adding another comment.' }, { status: 429 });
  }

  const memberId = memberSession.user.id;
  try {
    if (!await getPublicSocialPost(id)) return NextResponse.json({ error: 'This post could not be found.' }, { status: 404 });
    let comment: Awaited<ReturnType<typeof createMongoPostComment>> | null = null;
    if (parsed.data.type === 'reaction') {
      await setMongoPostReaction(id, memberId, parsed.data.reaction);
    } else {
      comment = await createMongoPostComment({ postId: id, visitorId: memberId, authorName: memberSession.user.name, text: parsed.data.text });
      commentCooldowns.set(ipAddress, now + 5_000);
    }
    const summaries = await getMongoPostInteractionSummaries([id], memberId);
    return NextResponse.json({ summary: summaries[id], comment }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not save your interaction. Please try again.' }, { status: 503 });
  }
}
