import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const OWNER_SESSION_COOKIE = 'championbandwagon_owner';
export const OWNER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;
const minimumOwnerCodeBytes = 20;
const minimumSessionSecretBytes = 32;

function getOwnerCode() {
  return process.env.OWNER_PIN ?? '';
}

function getSessionSecret() {
  return process.env.OWNER_SESSION_SECRET ?? '';
}

export function isOwnerCredentialsConfigured() {
  const ownerCode = getOwnerCode();
  const sessionSecret = getSessionSecret();
  return Buffer.byteLength(ownerCode, 'utf8') >= minimumOwnerCodeBytes
    && Buffer.byteLength(sessionSecret, 'utf8') >= minimumSessionSecretBytes
    && ownerCode !== sessionSecret
    && ownerCode !== (process.env.MEMBERSHIP_PIN ?? '');
}

export function matchesOwnerCode(provided: string) {
  const expected = getOwnerCode();
  if (!isOwnerCredentialsConfigured()) return false;

  const providedDigest = createHash('sha256').update(provided).digest();
  const expectedDigest = createHash('sha256').update(expected).digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

export function hashOwnerAddress(address: string) {
  return createHmac('sha256', getSessionSecret()).update(address).digest('hex');
}

export function createOwnerSessionToken() {
  const now = Date.now();
  const payload = Buffer.from(JSON.stringify({
    issuedAt: now,
    expiresAt: now + OWNER_SESSION_MAX_AGE_SECONDS * 1000,
    nonce: randomBytes(16).toString('base64url'),
  })).toString('base64url');
  const signature = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function hasOwnerSession(token?: string) {
  const sessionSecret = getSessionSecret();
  if (!token || Buffer.byteLength(sessionSecret, 'utf8') < minimumSessionSecretBytes) return false;

  const [payload, providedSignature, extra] = token.split('.');
  if (!payload || !providedSignature || extra !== undefined) return false;

  const expectedSignature = createHmac('sha256', sessionSecret).update(payload).digest();
  const signature = Buffer.from(providedSignature, 'base64url');
  if (signature.length !== expectedSignature.length || !timingSafeEqual(signature, expectedSignature)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      issuedAt?: unknown;
      expiresAt?: unknown;
      nonce?: unknown;
    };
    const now = Date.now();
    return typeof data.issuedAt === 'number'
      && typeof data.expiresAt === 'number'
      && typeof data.nonce === 'string'
      && data.expiresAt > now
      && data.issuedAt <= now + 30_000
      && data.expiresAt - data.issuedAt === OWNER_SESSION_MAX_AGE_SECONDS * 1000;
  } catch {
    return false;
  }
}
