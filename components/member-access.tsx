'use client';

import { useRouter } from 'next/navigation';
import useSWR, { useSWRConfig } from 'swr';
import { getCommunityFeedCacheKey } from '@/lib/community-feed-cache';

interface MembershipSessionResponse {
  isMember: boolean;
}

async function fetchMembershipSession(url: string): Promise<MembershipSessionResponse> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not check member access.');
  return response.json();
}

export function MemberAccess() {
  const router = useRouter();
  const { mutate: mutateCache } = useSWRConfig();
  const { data: session } = useSWR('/api/membership/access', fetchMembershipSession, {
    revalidateOnFocus: true,
  });

  if (!session?.isMember) return null;

  return (
    <button
      type="button"
      onClick={async () => {
        await fetch('/api/membership/access', { method: 'DELETE' });
        await mutateCache(getCommunityFeedCacheKey('/api/posts'));
        router.replace('/membership');
        router.refresh();
      }}
      className="px-2 py-2.5 text-xs font-semibold text-zinc-900 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      Member sign out
    </button>
  );
}
