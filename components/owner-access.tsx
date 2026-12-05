'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useSWR, { useSWRConfig } from 'swr';
import { getCommunityFeedCacheKey } from '@/lib/community-feed-cache';

interface OwnerSessionResponse {
  isOwner: boolean;
}

interface MembershipSessionResponse {
  isMember: boolean;
}

async function fetchOwnerSession(url: string): Promise<OwnerSessionResponse> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not check owner access.');
  return response.json();
}

async function fetchMembershipSession(url: string): Promise<MembershipSessionResponse> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not check member access.');
  return response.json();
}

export function OwnerAccess({ darkBackground = false }: { darkBackground?: boolean }) {
  const router = useRouter();
  const { mutate: mutateCache } = useSWRConfig();
  const { data: session, error, mutate } = useSWR('/api/owner/session', fetchOwnerSession, {
    revalidateOnFocus: true,
  });
  const { data: membershipSession } = useSWR('/api/membership/access', fetchMembershipSession, {
    revalidateOnFocus: true,
  });

  if (!session && !error) return null;

  if (!session?.isOwner) {
    if (membershipSession?.isMember) return null;
    return (
      <Link href="/owner/login" className={`px-2 py-2.5 text-xs font-semibold transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${darkBackground ? 'text-emerald-300 drop-shadow-md' : 'text-emerald-800'}`}>
        Tribalcheif BTP
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={async () => {
        await fetch('/api/owner/session', { method: 'DELETE' });
        await mutate({ isOwner: false }, false);
        await mutateCache(getCommunityFeedCacheKey('/api/posts'));
        router.refresh();
      }}
      className={`px-2 py-2.5 text-xs font-semibold transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${darkBackground ? 'text-white' : 'text-zinc-900'}`}
    >
      Sign out
    </button>
  );
}
