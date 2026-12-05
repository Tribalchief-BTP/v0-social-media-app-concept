'use client';

import { useState } from 'react';
import Image from 'next/image';
import useSWRInfinite from 'swr/infinite';
import { ImagePlus, LoaderCircle, Play, Trash2 } from 'lucide-react';

export interface CommunityPost {
  id: string;
  displayName: string;
  caption: string;
  storageUrl: string;
  contentType: 'image' | 'video';
  createdAt: string;
}

async function fetchPosts(url: string): Promise<{ posts: CommunityPost[]; hasMore: boolean; isOwner: boolean }> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load posts.');
  return response.json();
}

interface CommunityFeedProps {
  onCreatePost: () => void;
}

export function CommunityFeed({ onCreatePost }: CommunityFeedProps) {
  const { data, error, isLoading, isValidating, size, setSize, mutate } = useSWRInfinite(
    (pageIndex, previousPage) => {
      if (previousPage && !previousPage.hasMore) return null;
      return `/api/posts?limit=12&offset=${pageIndex * 12}`;
    },
    fetchPosts,
    { revalidateOnFocus: true, persistSize: true },
  );
  const posts = data?.flatMap((page) => page.posts) ?? [];
  const hasMore = data?.at(-1)?.hasMore ?? false;
  const isOwner = data?.[0]?.isOwner ?? false;
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDeletePost(post: CommunityPost) {
    if (!window.confirm(`Remove the video posted by ${post.displayName}? This cannot be undone.`)) return;

    setDeletingPostId(post.id);
    setDeleteError(null);
    try {
      const response = await fetch('/api/posts', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: post.id }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? 'Could not remove this video.');
      await mutate();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not remove this video.');
    } finally {
      setDeletingPostId(null);
    }
  }

  return (
    <main className="h-full overflow-y-auto bg-[#f6f7f5] text-zinc-950">
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-20 sm:px-8 sm:pt-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">The public square</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Community feed</h1>
            <p className="mt-2 text-sm text-zinc-600">See what everyone is sharing.</p>
          </div>
          <button onClick={onCreatePost} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2">
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Create post</span>
            <span className="sm:hidden">Post</span>
          </button>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-white px-5 py-12 text-sm text-zinc-500">
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading the latest posts...
          </div>
        )}
        {error && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">{error.message}</p>}
        {deleteError && <p role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{deleteError}</p>}
        {!isLoading && !error && posts.length === 0 && (
          <div className="rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">Start the conversation</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-600">Generate a short video and share it with the community. Your post will be visible to everyone.</p>
            <button onClick={onCreatePost} className="mt-5 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2">Make the first post</button>
          </div>
        )}

        <div className="space-y-5">
          {posts.map((post) => (
            <article key={post.id} className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_12px_36px_-28px_rgba(0,0,0,0.3)]">
              <header className="flex items-center justify-between px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold">{post.displayName}</h2>
                  <time className="mt-1 block text-xs text-zinc-500" dateTime={post.createdAt}>
                    {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(post.createdAt))}
                  </time>
                </div>
                <div className="flex items-center gap-2">
                  {post.contentType === 'video' && <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700"><Play className="h-3 w-3 fill-current" aria-hidden="true" /> Video</span>}
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => void handleDeletePost(post)}
                      disabled={deletingPostId === post.id}
                      aria-label={`Remove video posted by ${post.displayName}`}
                      title="Remove this video"
                      className="inline-flex size-9 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:opacity-50"
                    >
                      {deletingPostId === post.id ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
                    </button>
                  )}
                </div>
              </header>
              <div className="relative flex max-h-[70vh] min-h-48 items-center justify-center bg-zinc-100">
                {post.contentType === 'image' ? (
                  <Image src={post.storageUrl} alt={`Photo shared by ${post.displayName}`} width={1200} height={1200} unoptimized className="max-h-[70vh] w-full object-contain" />
                ) : (
                  <video src={post.storageUrl} controls playsInline preload="none" className="max-h-[70vh] w-full object-contain" aria-label={`Video shared by ${post.displayName}`} />
                )}
              </div>
              {post.caption && <p className="whitespace-pre-wrap break-words px-5 py-4 text-sm leading-6 text-zinc-800"><span className="mr-2 font-semibold text-zinc-950">{post.displayName}</span>{post.caption}</p>}
            </article>
          ))}
        </div>
        {hasMore && (
          <div className="mt-6 flex justify-center">
            <button onClick={() => void setSize(size + 1)} disabled={isValidating} className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 disabled:opacity-60">
              {isValidating ? 'Loading...' : 'Load more posts'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
