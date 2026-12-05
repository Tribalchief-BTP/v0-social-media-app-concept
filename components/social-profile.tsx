'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BadgeCheck, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

type SocialProfilePost = {
  id: string;
  caption: string;
  contentType: 'image' | 'text';
  createdAt: string;
  storageUrl: string;
};

interface SocialProfileProps {
  name: string;
  email: string;
  emailVerified: boolean;
  posts: SocialProfilePost[];
}

export function SocialProfile({ name, email, emailVerified, posts }: SocialProfileProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  async function handleSignOut() {
    setIsSigningOut(true);
    setSignOutError('');
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error('Could not sign out. Please try again.');
      router.replace('/social');
      router.refresh();
    } catch {
      setSignOutError('Could not sign out. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <main className="fixed inset-0 overflow-y-auto bg-[#f6f7f5] px-4 py-8 text-zinc-950 sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <Link href="/social" className="text-sm font-bold text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">Championbandwagon · Social</Link>
        <section className="mt-6 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="profile-title">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-900" aria-hidden="true">
                {name.trim().slice(0, 1).toUpperCase() || 'C'}
              </div>
              <div>
                <h1 id="profile-title" className="text-2xl font-semibold tracking-tight">{name}</h1>
                <p className="mt-1 break-all text-sm text-zinc-600">{email}</p>
              </div>
            </div>
            <Button type="button" variant="outline" disabled={isSigningOut} onClick={() => void handleSignOut()} className="min-h-10 rounded-full">
              <LogOut data-icon="inline-start" aria-hidden="true" />
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </Button>
          </div>
          {signOutError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{signOutError}</p>}
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900">
            {emailVerified ? <BadgeCheck className="size-4" aria-hidden="true" /> : null}
            {emailVerified ? 'Email verified' : 'Email verification pending'}
          </p>
          <p className="mt-4 text-sm leading-6 text-zinc-600">Your profile name is shown with posts and comments. Only verified accounts can publish or interact with the community.</p>
        </section>

        <section className="mt-8" aria-labelledby="your-posts-title">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Your activity</p>
              <h2 id="your-posts-title" className="mt-1 text-xl font-semibold">Your posts</h2>
            </div>
            <span className="text-sm text-zinc-500">{posts.length} recent</span>
          </div>
          {posts.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm leading-6 text-zinc-600">
              You haven&apos;t shared a post yet. <Link href="/social" className="font-semibold text-emerald-800 underline underline-offset-4">Visit the social page</Link> to start the conversation.
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-4">
              {posts.map((post) => (
                <article key={post.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                  {post.contentType === 'image' && (
                    <div className="relative aspect-[4/3] bg-zinc-100">
                      <Image src={post.storageUrl} alt={`Photo shared by ${name}`} fill unoptimized sizes="(max-width: 640px) 100vw, 640px" className="object-contain" />
                    </div>
                  )}
                  <p className="whitespace-pre-wrap break-words px-5 py-4 text-sm leading-6 text-zinc-800">{post.caption}</p>
                  <time className="block px-5 pb-4 text-xs text-zinc-500" dateTime={post.createdAt}>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(post.createdAt))}</time>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
