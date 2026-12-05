import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export const VISITOR_SESSION_COOKIE = 'championbandwagon_visitor';
export const VISITOR_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

function createSignature(visitorId: string) {
  const secret = process.env.OWNER_SESSION_SECRET;
  if (!secret) throw new Error('Visitor sessions are not configured.');
  return createHmac('sha256', secret).update(`community-visitor:${visitorId}`).digest();
}

export function createVisitorSession(visitorId = randomUUID()) {
  return `${visitorId}.${createSignature(visitorId).toString('base64url')}`;
}

export function getVisitorId(token?: string) {
  if (!token) return null;
  const [visitorId, providedSignature, extra] = token.split('.');
  if (!visitorId || !/^[0-9a-f-]{36}$/i.test(visitorId) || !providedSignature || extra !== undefined) return null;

  const expectedSignature = createSignature(visitorId);
  const signature = Buffer.from(providedSignature, 'base64url');
  if (signature.length !== expectedSignature.length || !timingSafeEqual(signature, expectedSignature)) return null;
  return visitorId;
}

export function getOrCreateVisitorSession(token?: string) {
  const existingVisitorId = getVisitorId(token);
  if (existingVisitorId) return { visitorId: existingVisitorId, cookieValue: null };

  const visitorId = randomUUID();
  return { visitorId, cookieValue: createVisitorSession(visitorId) };
}
