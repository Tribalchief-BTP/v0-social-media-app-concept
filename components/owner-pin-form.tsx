'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useSWRConfig } from 'swr';
import { getCommunityFeedCacheKey } from '@/lib/community-feed-cache';

export function OwnerPinForm() {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [pin, setPin] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/owner/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.error ?? 'Could not sign in. Please try again.');
        return;
      }

      setPin('');
      setIsAccepted(true);
      void Promise.allSettled([
        mutate('/api/owner/session', { isOwner: true }, { revalidate: false }),
        mutate(getCommunityFeedCacheKey('/api/posts')),
      ]);
    } catch {
      setError('Could not sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mt-6">
      {isAccepted ? (
        <div className="flex flex-col gap-4">
          <p role="status" aria-live="polite" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
            <span className="font-semibold">Code accepted.</span> Owner access is active.
          </p>
          <button
            type="button"
            onClick={() => {
              router.push('/');
              router.refresh();
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            Continue to owner feed
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="owner-pin" className="text-sm font-medium">Owner code</label>
            <div className="relative">
              <input
                id="owner-pin"
                type={isVisible ? 'text' : 'password'}
                autoComplete="current-password"
                autoCapitalize="none"
                spellCheck={false}
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                required
                minLength={20}
                maxLength={128}
                className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-3 pr-12 text-sm outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
              />
              <button
                type="button"
                onClick={() => setIsVisible((visible) => !visible)}
                aria-label={isVisible ? 'Hide owner code' : 'Show owner code'}
                aria-pressed={isVisible}
                className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center rounded-r-xl text-zinc-600 transition hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
              >
                {isVisible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </button>
            </div>
            <p className="text-xs leading-5 text-zinc-500">Use at least 20 characters. Your owner code is private and is never stored in your browser.</p>
          </div>
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting || pin.length < 20}
            className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {isSubmitting ? 'Checking code…' : 'Continue as owner'}
          </button>
        </form>
      )}
    </div>
  );
}
