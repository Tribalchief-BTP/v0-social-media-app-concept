import { hasOwnerSession, OWNER_SESSION_COOKIE } from '@/lib/owner-session';
import { getMembershipMemberId, MEMBERSHIP_SESSION_COOKIE } from '@/lib/membership-session';

type CookieReader = { get: (name: string) => { value: string } | undefined };

export function getCommunityAccess(cookies: CookieReader) {
  const isOwner = hasOwnerSession(cookies.get(OWNER_SESSION_COOKIE)?.value);
  const memberId = getMembershipMemberId(cookies.get(MEMBERSHIP_SESSION_COOKIE)?.value);
  return { isOwner, memberId, isMember: Boolean(memberId), isAuthorized: isOwner || Boolean(memberId) };
}
