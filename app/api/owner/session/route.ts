import { and, eq, gt, sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/index';
import { ownerPinAttempts } from '@/lib/db/schema';
import {
  createOwnerSessionToken,
  hashOwnerAddress,
  isOwnerCredentialsConfigured,
  matchesOwnerCode,
  OWNER_SESSION_COOKIE,
  OWNER_SESSION_MAX_AGE_SECONDS,
  hasOwnerSession,
} from '@/lib/owner-session';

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
    maxAge: OWNER_SESSION_MAX_AGE_SECONDS,
  };
}

function getClientAddress(request: NextRequest) {
  return request.headers.get('x-real-ip')?.trim()
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'unknown';
}

async function isAddressBlocked(ipHash: string, now: Date) {
  const [attempt] = await db.select({ blockedUntil: ownerPinAttempts.blockedUntil })
    .from(ownerPinAttempts)
    .where(and(eq(ownerPinAttempts.ipHash, ipHash), gt(ownerPinAttempts.blockedUntil, now)))
    .limit(1);
  return Boolean(attempt);
}

async function recordFailedAttempt(ipHash: string, now: Date) {
  const resetBefore = new Date(now.getTime() - attemptWindowMs);
  const blockedUntil = new Date(now.getTime() + attemptWindowMs);

  const [attempt] = await db.insert(ownerPinAttempts).values({
    ipHash,
    attempts: 1,
    windowStartedAt: now,
  }).onConflictDoUpdate({
    target: ownerPinAttempts.ipHash,
    set: {
      attempts: sql`CASE WHEN ${ownerPinAttempts.windowStartedAt} < ${resetBefore} THEN 1 ELSE ${ownerPinAttempts.attempts} + 1 END`,
      windowStartedAt: sql`CASE WHEN ${ownerPinAttempts.windowStartedAt} < ${resetBefore} THEN ${now} ELSE ${ownerPinAttempts.windowStartedAt} END`,
      blockedUntil: sql`CASE WHEN ${ownerPinAttempts.windowStartedAt} < ${resetBefore} THEN NULL WHEN ${ownerPinAttempts.attempts} + 1 >= ${maximumFailedAttempts} THEN ${blockedUntil} ELSE ${ownerPinAttempts.blockedUntil} END`,
    },
  }).returning({ blockedUntil: ownerPinAttempts.blockedUntil });

  return Boolean(attempt?.blockedUntil && attempt.blockedUntil > now);
}

export async function GET(request: NextRequest) {
  return NextResponse.json(
    { isOwner: hasOwnerSession(request.cookies.get(OWNER_SESSION_COOKIE)?.value) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin && !isSameOriginRequest(request, origin)) {
    return NextResponse.json({ error: 'Sign-in request was not accepted.' }, { status: 403 });
  }

  if (!isOwnerCredentialsConfigured()) {
    return NextResponse.json({ error: 'Owner login is unavailable. In Project Settings → Vars, set OWNER_PIN to a new private code of at least 20 characters and OWNER_SESSION_SECRET to a different random value of at least 32 characters, then reload.' }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter the owner code to continue.' }, { status: 400 });
  }

  const ipHash = hashOwnerAddress(getClientAddress(request));
  const now = new Date();

  try {
    if (await isAddressBlocked(ipHash, now)) {
      return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
    }

    if (!matchesOwnerCode(parsed.data.pin)) {
      const isBlocked = await recordFailedAttempt(ipHash, now);
      return NextResponse.json(
        { error: isBlocked ? 'Too many attempts. Try again in 15 minutes.' : 'That owner code is incorrect.' },
        { status: isBlocked ? 429 : 401 },
      );
    }

    await db.delete(ownerPinAttempts).where(eq(ownerPinAttempts.ipHash, ipHash));
    const response = NextResponse.json({ isOwner: true });
    response.cookies.set(OWNER_SESSION_COOKIE, createOwnerSessionToken(), cookieOptions());
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch {
    return NextResponse.json({ error: 'Could not sign in right now. Please try again.' }, { status: 503 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ isOwner: false });
  response.cookies.set(OWNER_SESSION_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
