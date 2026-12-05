import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createMongoPost, getMongoPostInteractionSummaries, listMongoPublicSocialPosts, reserveMonthlyUploadBytes } from '@/lib/mongo-store';
import { getAuth, type Auth } from '@/lib/auth';
import { getCommunityAccess } from '@/lib/community-access';
import { getOrCreateVisitorSession, VISITOR_SESSION_COOKIE, VISITOR_SESSION_MAX_AGE_SECONDS } from '@/lib/visitor-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const maxImageBytes = 4 * 1024 * 1024;
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const postCooldowns = new Map<string, number>();

function setVisitorCookie(response: NextResponse, cookieValue: string | null) {
  if (!cookieValue) return response;
  response.cookies.set(VISITOR_SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: VISITOR_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

function hasValidImageSignature(contentType: string, bytes: Buffer) {
  if (contentType === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (contentType === 'image/png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return contentType === 'image/webp' && bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
}

function requestIsSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host')?.split(',')[0].trim() ?? request.headers.get('host');
  try {
    return Boolean(host) && new URL(origin).host.toLowerCase() === host?.toLowerCase();
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const limitParam = Number(request.nextUrl.searchParams.get('limit') ?? '12');
  const offsetParam = Number(request.nextUrl.searchParams.get('offset') ?? '0');
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(Math.floor(limitParam), 1), 30) : 12;
  const offset = Number.isFinite(offsetParam) ? Math.min(Math.max(Math.floor(offsetParam), 0), 5000) : 0;

  try {
    const allPosts = await listMongoPublicSocialPosts(limit + 1, offset);
    const pagePosts = allPosts.slice(0, limit);
    const visitor = getOrCreateVisitorSession(request.cookies.get(VISITOR_SESSION_COOKIE)?.value);
    const memberSession = await getAuth().then((auth) => auth.api.getSession({ headers: request.headers })).catch(() => null);
    const viewerId = memberSession?.user.emailVerified ? memberSession.user.id : visitor.visitorId;
    const summaries = await getMongoPostInteractionSummaries(pagePosts.map((post) => post.id), viewerId);
    const { isOwner, memberId } = getCommunityAccess(request.cookies);
    const response = NextResponse.json({
      posts: pagePosts.map(({ creatorMemberId, creatorAccountId: _creatorAccountId, publicSocial: _publicSocial, ...post }) => ({
        ...post,
        ...summaries[post.id],
        canDelete: isOwner || Boolean(memberId && creatorMemberId === memberId),
      })),
      hasMore: allPosts.length > limit,
      isOwner,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
    return setVisitorCookie(response, visitor.cookieValue);
  } catch (error) {
    console.error('Public social feed query failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not load social posts.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!requestIsSameOrigin(request)) return NextResponse.json({ error: 'This post could not be verified.' }, { status: 403 });
  let memberSession: Awaited<ReturnType<Auth['api']['getSession']>>;
  try {
    memberSession = await (await getAuth()).api.getSession({ headers: request.headers });
  } catch {
    return NextResponse.json({ error: 'The account service is temporarily unavailable.' }, { status: 503 });
  }
  const verifiedUser = memberSession?.user.emailVerified ? memberSession.user : null;
  const visitor = verifiedUser ? null : getOrCreateVisitorSession(request.cookies.get(VISITOR_SESSION_COOKIE)?.value);
  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const rateLimitKeys = [`ip:${ipAddress}`, verifiedUser ? `account:${verifiedUser.id}` : `visitor:${visitor!.visitorId}`];
  for (const [key, expiresAt] of postCooldowns) if (expiresAt <= now) postCooldowns.delete(key);
  if (rateLimitKeys.some((key) => (postCooldowns.get(key) ?? 0) > now)) return NextResponse.json({ error: 'Please wait a few seconds before posting again.' }, { status: 429 });

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > maxImageBytes + 64 * 1024) return NextResponse.json({ error: 'Choose a photo that is 4 MB or smaller.' }, { status: 413 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Could not read this post. Please try again.' }, { status: 400 });
  }

  const captionValue = formData.get('caption');
  const displayNameValue = formData.get('displayName');
  const file = formData.get('image');
  const caption = typeof captionValue === 'string' ? captionValue.trim() : '';
  const guestDisplayName = typeof displayNameValue === 'string'
    ? displayNameValue.replace(/[\u0000-\u001f\u007f]/g, '').trim()
    : '';
  if (!verifiedUser && (guestDisplayName.length < 2 || guestDisplayName.length > 40)) {
    return NextResponse.json({ error: 'Choose a display name between 2 and 40 characters.' }, { status: 400 });
  }
  if (caption.length < 1 || caption.length > 2200) {
    return NextResponse.json({ error: 'Add a thought of up to 2,200 characters.' }, { status: 400 });
  }
  if (file && (!(file instanceof File) || file.size < 1 || file.size > maxImageBytes || !imageTypes.has(file.type))) {
    return NextResponse.json({ error: 'Choose a JPG, PNG, or WebP photo that is 4 MB or smaller.' }, { status: 400 });
  }

  try {
    if (file instanceof File && !await reserveMonthlyUploadBytes(Math.max(file.size, Number.isSafeInteger(contentLength) ? contentLength : 0))) {
      return NextResponse.json({ error: 'The monthly upload allowance has been reached. Please try again next month.' }, { status: 429, headers: { 'Cache-Control': 'no-store' } });
    }
    const imageBytes = file instanceof File ? Buffer.from(await file.arrayBuffer()) : null;
    if (file instanceof File && !hasValidImageSignature(file.type, imageBytes!)) {
      return NextResponse.json({ error: 'This file does not appear to be a valid image.' }, { status: 415 });
    }
    const post = await createMongoPost({
      id: randomUUID(),
      displayName: verifiedUser?.name.trim().slice(0, 60) || guestDisplayName || 'Anonymous member',
      caption,
      videoData: imageBytes,
      contentType: file instanceof File ? 'image' : 'text',
      mediaMimeType: file instanceof File ? file.type : undefined,
      creatorAccountId: verifiedUser?.id,
      publicSocial: true,
    });
    for (const key of rateLimitKeys) postCooldowns.set(key, now + 15_000);
    const { creatorMemberId: _creatorMemberId, creatorAccountId: _creatorAccountId, publicSocial: _publicSocial, ...publicPost } = post;
    const response = NextResponse.json({ post: { ...publicPost, likeCount: 0, dislikeCount: 0, commentCount: 0, myReaction: null, canDelete: false } }, {
      status: 201,
      headers: { 'Cache-Control': 'no-store' },
    });
    return setVisitorCookie(response, visitor?.cookieValue ?? null);
  } catch (error) {
    console.error('Public social post creation failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not publish this post. Please try again.' }, { status: 503 });
  }
}
