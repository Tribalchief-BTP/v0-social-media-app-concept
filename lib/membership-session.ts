import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';

export const MEMBERSHIP_SESSION_COOKIE = 'championbandwagon_membership';
export const MEMBERSHIP_ID_COOKIE = 'championbandwagon_member_id';
export const MEMBERSHIP_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;
export const MEMBERSHIP_ID_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
const minimumMembershipCodeBytes = 20;
const minimumSessionSecretBytes = 32;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type MembershipSessionPayload = {
  issuedAt?: unknown;
  expiresAt?: unknown;
  nonce?: unknown;
  memberId?: unknown;
};

function getMembershipCode() {
  return process.env.MEMBERSHIP_PIN ?? '';
}

function getSessionSecret() {
  return process.env.OWNER_SESSION_SECRET ?? '';
}

function hasSessionSecret() {
  return Buffer.byteLength(getSessionSecret(), 'utf8') >= minimumSessionSecretBytes;
}

function sign(value: string) {
  return createHmac('sha256', getSessionSecret()).update(value).digest();
}

function verifySignature(value: string, provided: string) {
  const expectedSignature = sign(value);
  const signature = Buffer.from(provided, 'base64url');
  return signature.length === expectedSignature.length && timingSafeEqual(signature, expectedSignature);
}

export function isMembershipCredentialsConfigured() {
  const membershipCode = getMembershipCode();
  const sessionSecret = getSessionSecret();
  return Buffer.byteLength(membershipCode, 'utf8') >= minimumMembershipCodeBytes
    && Buffer.byteLength(sessionSecret, 'utf8') >= minimumSessionSecretBytes
    && membershipCode !== sessionSecret
    && membershipCode !== (process.env.OWNER_PIN ?? '');
}

export function matchesMembershipCode(provided: string) {
  if (!isMembershipCredentialsConfigured()) return false;
  const providedDigest = createHash('sha256').update(provided).digest();
  const expectedDigest = createHash('sha256').update(getMembershipCode()).digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

export function hashMembershipAddress(address: string) {
  return createHmac('sha256', getSessionSecret()).update(address).digest('hex');
}

export function createMembershipIdentity() {
  const memberId = randomUUID();
  return {
    memberId,
    token: `${memberId}.${sign(`membership-id:${memberId}`).toString('base64url')}`,
  };
}

export function getMembershipIdentityId(token?: string) {
  if (!token || !hasSessionSecret()) return null;
  const [memberId, signature, extra] = token.split('.');
  if (!memberId || !signature || extra !== undefined || !uuidPattern.test(memberId)) return null;
  return verifySignature(`membership-id:${memberId}`, signature) ? memberId : null;
}

export function createMembershipSessionToken(memberId: string) {
  const now = Date.now();
  const payload = Buffer.from(JSON.stringify({
    issuedAt: now,
    expiresAt: now + MEMBERSHIP_SESSION_MAX_AGE_SECONDS * 1000,
    nonce: randomBytes(16).toString('base64url'),
    memberId,
  })).toString('base64url');
  const signature = sign(payload).toString('base64url');
  return `${payload}.${signature}`;
}

export function getMembershipMemberId(token?: string) {
  if (!token || !hasSessionSecret()) return null;
  const [payload, providedSignature, extra] = token.split('.');
  if (!payload || !providedSignature || extra !== undefined || !verifySignature(payload, providedSignature)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as MembershipSessionPayload;
    const now = Date.now();
    const isValid = typeof data.issuedAt === 'number'
      && typeof data.expiresAt === 'number'
      && typeof data.nonce === 'string'
      && typeof data.memberId === 'string'
      && uuidPattern.test(data.memberId)
      && data.expiresAt > now
      && data.issuedAt <= now + 30_000
      && data.expiresAt - data.issuedAt === MEMBERSHIP_SESSION_MAX_AGE_SECONDS * 1000;
    return isValid ? data.memberId as string : null;
  } catch {
    return null;
  }
}

export function hasMembershipSession(token?: string) {
  return Boolean(getMembershipMemberId(token));
}
