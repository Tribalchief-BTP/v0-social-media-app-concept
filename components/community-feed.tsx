'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import useSWRInfinite from 'swr/infinite';
import { createCommunityFeedPageKey } from '@/lib/community-feed-cache';
import { ImagePlus, LoaderCircle, MessageCircle, Play, Send, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

export interface CommunityPost {
  id: string;
  displayName: string;
  caption: string;
  storageUrl: string;
  contentType: 'image' | 'video' | 'text';
  createdAt: string;
  likeCount: number;
  dislikeCount: number;
  commentCount: number;
  myReaction: 'like' | 'dislike' | null;
  canDelete: boolean;
}

interface PostComment {
  id: string;
  postId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

function getPostAuthorLabel(displayName: string) {
  return displayName === 'Bandwagon member' ? "Visitor's post" : displayName;
}

async function fetchPosts(url: string): Promise<{ posts: CommunityPost[]; hasMore: boolean; isOwner: boolean }> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load posts.');
  return response.json();
}

interface CommunityFeedProps {
  onCreatePost: () => void;
  publicSocial?: boolean;
}

export function CommunityFeed({ onCreatePost, publicSocial = false }: CommunityFeedProps) {
  const postsEndpoint = publicSocial ? '/api/social/posts' : '/api/posts';
  const interactionsEndpoint = publicSocial ? '/api/social/posts' : '/api/posts';
  const getPageKey = createCommunityFeedPageKey(postsEndpoint);
  const { data, error, isLoading, isValidating, size, setSize, mutate } = useSWRInfinite(
    getPageKey,
    fetchPosts,
    { revalidateOnFocus: true, persistSize: true },
  );
  const FeedTitle = publicSocial ? 'h2' : 'h1';
  const posts = data?.flatMap((page) => page.posts) ?? [];
  const hasMore = data?.at(-1)?.hasMore ?? false;
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [commentsOpenPostId, setCommentsOpenPostId] = useState<string | null>(null);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, PostComment[]>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [interactionErrors, setInteractionErrors] = useState<Record<string, string>>({});
  const [interactionBusyPostId, setInteractionBusyPostId] = useState<string | null>(null);
  const [commentsLoadingPostId, setCommentsLoadingPostId] = useState<string | null>(null);
  const [fullscreenPhoto, setFullscreenPhoto] = useState<{ src: string; alt: string } | null>(null);

  async function handleDeletePost(post: CommunityPost) {
    if (!window.confirm(`Remove the post shared by ${getPostAuthorLabel(post.displayName)}? This cannot be undone.`)) return;

    setDeletingPostId(post.id);
    setDeleteError(null);
    try {
      const response = await fetch('/api/posts', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: post.id }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? 'Could not remove this post.');
      await mutate();
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not remove this post.');
    } finally {
      setDeletingPostId(null);
    }
  }

  async function handleReaction(post: CommunityPost, reaction: 'like' | 'dislike') {
    setInteractionBusyPostId(post.id);
    setInteractionErrors((current) => ({ ...current, [post.id]: '' }));
    try {
      const response = await fetch(`${interactionsEndpoint}/${post.id}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'reaction',
          reaction: post.myReaction === reaction ? null : reaction,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? 'Could not save your reaction.');
      await mutate();
    } catch (error) {
      setInteractionErrors((current) => ({
        ...current,
        [post.id]: error instanceof Error ? error.message : 'Could not save your reaction.',
      }));
    } finally {
      setInteractionBusyPostId(null);
    }
  }

  async function handleToggleComments(postId: string) {
    if (commentsOpenPostId === postId) {
      setCommentsOpenPostId(null);
      return;
    }
    setCommentsOpenPostId(postId);
    setCommentsLoadingPostId(postId);
    setInteractionErrors((current) => ({ ...current, [postId]: '' }));
    try {
      const response = await fetch(`${interactionsEndpoint}/${postId}/interactions`, { cache: 'no-store' });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? 'Could not load comments.');
      setCommentsByPost((current) => ({ ...current, [postId]: result.comments ?? [] }));
    } catch (error) {
      setInteractionErrors((current) => ({
        ...current,
        [postId]: error instanceof Error ? error.message : 'Could not load comments.',
      }));
    } finally {
      setCommentsLoadingPostId(null);
    }
  }

  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>, postId: string) {
    event.preventDefault();
    const text = commentDrafts[postId]?.trim();
    if (!text) return;

    setInteractionBusyPostId(postId);
    setInteractionErrors((current) => ({ ...current, [postId]: '' }));
    try {
      const response = await fetch(`${interactionsEndpoint}/${postId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'comment', text }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? 'Could not post your comment.');
      if (result.comment) {
        setCommentsByPost((current) => ({
          ...current,
          [postId]: [...(current[postId] ?? []), result.comment],
        }));
      }
      setCommentDrafts((current) => ({ ...current, [postId]: '' }));
      await mutate();
    } catch (error) {
      setInteractionErrors((current) => ({
        ...current,
        [postId]: error instanceof Error ? error.message : 'Could not post your comment.',
      }));
    } finally {
      setInteractionBusyPostId(null);
    }
  }

  return (
    <main className={`${publicSocial ? 'min-h-full' : 'h-full overflow-y-auto'} bg-[#f6f7f5] text-zinc-950`}>
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-20 sm:px-8 sm:pt-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">{publicSocial ? 'Community conversation' : 'Green💚Friday Jeraniushow🏠ofda🌟✨⭐S'}</p>
            <FeedTitle className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{publicSocial ? 'Latest posts' : 'Community feed'}</FeedTitle>
            <p className="mt-2 text-sm text-zinc-600">{publicSocial ? 'Thoughts, photos, and public videos shared by the community.' : 'See what members are sharing, including public social videos.'}</p>
          </div>
          <button onClick={onCreatePost} className="inline-flex shrink-0 items-center gap-2 px-2 py-3 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2">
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
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-600">{publicSocial ? 'Share a thought or photo to start the conversation.' : 'Share a photo or video with the community. Your post will be visible to members.'}</p>
            <button onClick={onCreatePost} className="mt-5 px-2 py-2.5 text-sm font-semibold text-emerald-700 hover:text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2">Make the first post</button>
          </div>
        )}

        <div className="flex flex-col gap-5">
          {posts.map((post) => (
            <article key={post.id} className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_12px_36px_-28px_rgba(0,0,0,0.3)]">
              <header className="flex items-center justify-between px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-emerald-700">{getPostAuthorLabel(post.displayName)}</h2>
                  <time className="mt-1 block text-xs text-zinc-500" dateTime={post.createdAt}>
                    {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(post.createdAt))}
                  </time>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">{post.contentType === 'video' ? <><Play className="h-3 w-3 fill-current" aria-hidden="true" /> Video</> : post.contentType === 'image' ? <><ImagePlus className="h-3 w-3" aria-hidden="true" /> Photo</> : 'Thought'}</span>
                  {post.canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDeletePost(post)}
                      disabled={deletingPostId === post.id}
                      aria-label={`Remove post shared by ${getPostAuthorLabel(post.displayName)}`}
                      title="Remove this post"
                      className="inline-flex size-9 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:opacity-50"
                    >
                      {deletingPostId === post.id ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
                    </button>
                  )}
                </div>
              </header>
              {post.contentType !== 'text' && (
                <div className="relative flex max-h-[70vh] min-h-48 items-center justify-center bg-zinc-100">
                  {post.contentType === 'image' ? (
                    <button type="button" onClick={() => setFullscreenPhoto({ src: post.storageUrl, alt: `Photo shared by ${getPostAuthorLabel(post.displayName)}` })} aria-label={`View photo shared by ${getPostAuthorLabel(post.displayName)} full screen`} className="w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-400">
                      <Image src={post.storageUrl} alt={`Photo shared by ${getPostAuthorLabel(post.displayName)}`} width={1200} height={1200} unoptimized className="max-h-[70vh] w-full object-contain" />
                    </button>
                  ) : (
                    <video src={post.storageUrl} controls playsInline preload="none" className="max-h-[70vh] w-full object-contain" aria-label={`Video shared by ${getPostAuthorLabel(post.displayName)}`} />
                  )}
                </div>
              )}
              {post.caption && <p className="whitespace-pre-wrap break-words px-5 py-4 text-sm leading-6 text-zinc-800"><span className="mr-2 font-semibold text-emerald-700">{getPostAuthorLabel(post.displayName)}</span>{post.caption}</p>}
              <div className="flex items-center gap-2 border-t border-zinc-100 px-4 py-2.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => void handleReaction(post, 'like')}
                  disabled={interactionBusyPostId === post.id}
                  aria-pressed={post.myReaction === 'like'}
                  aria-label={`Like this post (${post.likeCount} likes)`}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-50 ${post.myReaction === 'like' ? 'text-emerald-800' : 'text-zinc-600 hover:text-emerald-700'}`}
                >
                  <ThumbsUp className="size-4" aria-hidden="true" />
                  <span>Like</span>
                  <span className="tabular-nums">{post.likeCount}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleReaction(post, 'dislike')}
                  disabled={interactionBusyPostId === post.id}
                  aria-pressed={post.myReaction === 'dislike'}
                  aria-label={`Dislike this post (${post.dislikeCount} dislikes)`}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:opacity-50 ${post.myReaction === 'dislike' ? 'text-emerald-800' : 'text-zinc-600 hover:text-emerald-700'}`}
                >
                  <ThumbsDown className="size-4" aria-hidden="true" />
                  <span>Dislike</span>
                  <span className="tabular-nums">{post.dislikeCount}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleToggleComments(post.id)}
                  aria-expanded={commentsOpenPostId === post.id}
                  aria-controls={`comments-${post.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-zinc-600 transition hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>Comment</span>
                  <span className="tabular-nums">{post.commentCount}</span>
                </button>
              </div>
              {interactionErrors[post.id] && <p role="alert" className="px-5 pb-3 text-sm text-red-700">{interactionErrors[post.id]}</p>}
              {commentsOpenPostId === post.id && (
                <section id={`comments-${post.id}`} aria-label={`Comments on ${getPostAuthorLabel(post.displayName)}`} className="border-t border-zinc-100 bg-zinc-50/70 px-5 py-4">
                  {commentsLoadingPostId === post.id ? (
                    <p className="flex items-center gap-2 py-2 text-sm text-zinc-500"><LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Loading comments...</p>
                  ) : commentsByPost[post.id]?.length ? (
                    <ul className="mb-4 max-h-64 space-y-3 overflow-y-auto">
                      {commentsByPost[post.id].map((comment) => (
                        <li key={comment.id} className="rounded-xl bg-white px-3.5 py-3">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-semibold text-emerald-800">{comment.authorName}</p>
                            <time className="text-xs text-zinc-500" dateTime={comment.createdAt}>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(comment.createdAt))}</time>
                          </div>
                          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-5 text-zinc-800">{comment.text}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mb-4 py-1 text-sm text-zinc-500">No comments yet. Start the conversation.</p>
                  )}
                  <form onSubmit={(event) => void handleCommentSubmit(event, post.id)} className="flex items-end gap-2">
                    <label className="sr-only" htmlFor={`comment-input-${post.id}`}>Write a comment</label>
                    <textarea
                      id={`comment-input-${post.id}`}
                      value={commentDrafts[post.id] ?? ''}
                      onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))}
                      maxLength={1000}
                      rows={2}
                      placeholder="Write a comment..."
                      className="min-h-11 flex-1 resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm leading-5 outline-none transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                    />
                    <button type="submit" disabled={!commentDrafts[post.id]?.trim() || interactionBusyPostId === post.id} aria-label="Send comment" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                      <Send className="size-4" aria-hidden="true" /><span className="hidden sm:inline">Send</span>
                    </button>
                  </form>
                </section>
              )}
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
      <Dialog open={fullscreenPhoto !== null} onOpenChange={(open) => { if (!open) setFullscreenPhoto(null); }}>
        <DialogContent className="fixed inset-0 left-0 top-0 z-50 flex h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 items-center justify-center overflow-hidden rounded-none border-0 bg-black/95 p-3 text-white sm:rounded-none">
          <DialogTitle className="sr-only">{fullscreenPhoto?.alt ?? 'Photo viewer'}</DialogTitle>
          {fullscreenPhoto && <Image src={fullscreenPhoto.src} alt={fullscreenPhoto.alt} fill unoptimized sizes="100vw" className="!static max-h-[calc(100dvh-2rem)] w-auto max-w-[calc(100vw-2rem)] object-contain" />}
        </DialogContent>
      </Dialog>
    </main>
  );
}
