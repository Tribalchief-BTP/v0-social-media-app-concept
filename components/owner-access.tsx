'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useSWR, { useSWRConfig } from 'swr';

interface OwnerSessionResponse {
  isOwner: boolean;
}

async function fetchOwnerSession(url: string): Promise<OwnerSessionResponse> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not check owner access.');
  return response.json();
}

export function OwnerAccess() {
  const router = useRouter();
  const { mutate: mutateCache } = useSWRConfig();
  const { data: session, error, mutate } = useSWR('/api/owner/session', fetchOwnerSession, {
    revalidateOnFocus: true,
  });

  if (!session && !error) return null;

  if (!session?.isOwner) {
    return (
      <Link href="/owner/login" className="rounded-full border border-white/25 bg-black/65 px-3 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black">
        Owner
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={async () => {
        await fetch('/api/owner/session', { method: 'DELETE' });
        await mutate({ isOwner: false }, false);
        await mutateCache((key) => typeof key === 'string' && key.startsWith('/api/posts?'));
        router.refresh();
      }}
      className="rounded-full border border-white/25 bg-black/65 px-3 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
    >
      Sign out
    </button>
  );
}
