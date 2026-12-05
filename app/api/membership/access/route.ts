import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  clearMongoFailedAttempts,
  isMongoAddressBlocked,
  recordMongoFailedAttempt,
} from '@/lib/mongo-store';
import {
  createMembershipIdentity,
  createMembershipSessionToken,
  getMembershipIdentityId,
  getMembershipMemberId,
  hashMembershipAddress,
  isMembershipCredentialsConfigured,
  matchesMembershipCode,
  MEMBERSHIP_ID_COOKIE,
  MEMBERSHIP_ID_MAX_AGE_SECONDS,
  MEMBERSHIP_SESSION_COOKIE,
  MEMBERSHIP_SESSION_MAX_AGE_SECONDS,
} from '@/lib/membership-session';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const loginSchema = z.object({ pin: z.string().min(1).max(128) });
const attemptWindowMs = 15 * 60 * 1000;
const maximumFailedAttempts = 5;

function isSameOriginRequest(request: NextRequest, originHeader: string) {
  try {
    const origin = new URL(originHeader);
    const host = request.headers.get('host');
    return Boolean(host)
      && origin.host.toLowerCase() === host?.toLowerCase()
      && origin.protocol === request.nextUrl.protocol;
  } catch {
    return false;
  }
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: true,
    sameSite: process.env.NODE_ENV === 'development' ? 'none' as const : 'lax' as const,
    path: '/',
    maxAge: MEMBERSHIP_SESSION_MAX_AGE_SECONDS,
  };
}

function getClientAddress(request: NextRequest) {
  return request.headers.get('x-real-ip')?.trim()
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'unknown';
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    isMember: Boolean(getMembershipMemberId(request.cookies.get(MEMBERSHIP_SESSION_COOKIE)?.value)),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function DELETE() {
  const response = NextResponse.json({ isMember: false });
  response.cookies.set(MEMBERSHIP_SESSION_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin && !isSameOriginRequest(request, origin)) {
    return NextResponse.json({ error: 'Sign-in request was not accepted.' }, { status: 403 });
  }

  if (!isMembershipCredentialsConfigured()) {
    return NextResponse.json({ error: 'Membership login is not configured. Set MEMBERSHIP_PIN to a private code distinct from OWNER_PIN in Project Settings → Vars.' }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter your membership pincode to continue.' }, { status: 400 });
  }

  const addressHash = hashMembershipAddress(`membership:${getClientAddress(request)}`);
  const now = new Date();

  try {
    if (await isMongoAddressBlocked(addressHash, now)) {
      return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
    }

    if (!matchesMembershipCode(parsed.data.pin)) {
      const isBlocked = await recordMongoFailedAttempt(addressHash, now, attemptWindowMs, maximumFailedAttempts);
      return NextResponse.json(
        { error: isBlocked ? 'Too many attempts. Try again in 15 minutes.' : 'That membership pincode is incorrect.' },
        { status: isBlocked ? 429 : 401 },
      );
    }

    await clearMongoFailedAttempts(addressHash);
    const identityToken = request.cookies.get(MEMBERSHIP_ID_COOKIE)?.value;
    const existingMemberId = getMembershipIdentityId(identityToken);
    const memberIdentity = existingMemberId && identityToken
      ? { memberId: existingMemberId, token: identityToken }
      : createMembershipIdentity();
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(MEMBERSHIP_SESSION_COOKIE, createMembershipSessionToken(memberIdentity.memberId), cookieOptions());
    response.cookies.set(MEMBERSHIP_ID_COOKIE, memberIdentity.token, {
      ...cookieOptions(),
      maxAge: MEMBERSHIP_ID_MAX_AGE_SECONDS,
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('Membership sign-in storage failed:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Could not sign in right now. Please try again.' }, { status: 503 });
  }
}
