'use client';

import { useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clapperboard, ImagePlus, LoaderCircle, MessageCircle, Music2 } from 'lucide-react';
import useSWR, { useSWRConfig } from 'swr';
import { CommunityFeed } from '@/components/community-feed';
import { getCommunityFeedCacheKey } from '@/lib/community-feed-cache';
import { SocialMembershipAds } from '@/components/social-membership-ads';
import { SocialPhotoGallery } from '@/components/social-photo-gallery';
import { UploadModal } from '@/components/upload-modal';
import { FREE_PAGE_PLAYLIST, MusicPlayer } from '@/components/music-player';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { authClient } from '@/lib/auth-client';

async function fetchSocialVideoAccess() {
  const [ownerResponse, memberResponse] = await Promise.all([
    fetch('/api/owner/session', { cache: 'no-store' }),
    fetch('/api/membership/access', { cache: 'no-store' }),
  ]);
  if (!ownerResponse.ok || !memberResponse.ok) throw new Error('Could not check video posting access.');
  const [ownerSession, membershipSession] = await Promise.all([ownerResponse.json(), memberResponse.json()]);
  return { isOwner: Boolean(ownerSession.isOwner), isMember: Boolean(membershipSession.isMember) };
}

export function SocialPage() {
  const [composerOpen, setComposerOpen] = useState(false);
  const [videoComposerOpen, setVideoComposerOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [thought, setThought] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const { mutate } = useSWRConfig();
  const { data: videoAccess, isLoading: isCheckingVideoAccess } = useSWR('social-video-upload-access', fetchSocialVideoAccess, { revalidateOnFocus: true });
  const { data: session } = authClient.useSession();
  const verifiedProfileName = session?.user.emailVerified ? session.user.name : null;

  function resetComposer() {
    setThought('');
    setDisplayName('');
    setImage(null);
    setError(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const caption = thought.trim();
    if (!caption) {
      setError('Write a thought before sharing.');
      return;
    }
    if (!verifiedProfileName && displayName.trim().length < 2) {
      setError('Choose a display name so people know who shared this post.');
      return;
    }
    if (image && (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 4 * 1024 * 1024)) {
      setError('Choose a JPG, PNG, or WebP photo that is 4 MB or smaller.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const formData = new FormData();
    formData.set('caption', caption);
    formData.set('displayName', displayName.trim());
    if (image) formData.set('image', image);

    try {
      const response = await fetch('/api/social/posts', { method: 'POST', body: formData });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.post) throw new Error(result?.error ?? 'Could not publish your post.');
      await mutate(getCommunityFeedCacheKey('/api/social/posts'));
      resetComposer();
      setComposerOpen(false);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not publish your post.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div id="social-page-root" className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-800 text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-amber-300/25 bg-zinc-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div>
            <Link href="/" className="text-sm font-bold tracking-tight text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">Championbandwagon</Link>
            <p className="text-xs text-zinc-400">Public community</p>
          </div>
          <nav aria-label="Main navigation" className="flex flex-wrap items-center justify-end gap-2 text-sm">
            <Link href="/" className="rounded-full border border-amber-300/50 bg-amber-300 px-3 py-2 font-semibold text-zinc-950 transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200">Homepage</Link>
            <span aria-current="page" className="rounded-full border border-amber-300/40 bg-zinc-800 px-3 py-2 font-semibold text-amber-100">Social</span>
            <Link href="/social/account" className="rounded-full px-3 py-2 font-semibold text-zinc-200 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">Sign in / create profile</Link>
            <Link href="/social/profile" className="rounded-full px-3 py-2 font-semibold text-zinc-200 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">My profile</Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-4 pb-2 pt-8 sm:px-8 sm:pt-12" aria-labelledby="social-title">
        <div className="rounded-3xl border border-amber-300/35 bg-gradient-to-br from-zinc-800 via-zinc-900 to-black p-6 shadow-xl shadow-black/20 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Open to everyone</p>
          <h1 id="social-title" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">The social page</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300">Share a thought or photo. Verified members post under their profile; guests can choose a public display name.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => setComposerOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-yellow-300 to-amber-400 px-5 text-sm font-semibold text-zinc-950 transition hover:from-yellow-200 hover:to-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900">
              <MessageCircle className="size-4" aria-hidden="true" /> Share a thought
            </button>
            <button type="button" onClick={() => setMusicOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-300/60 bg-zinc-700 px-5 text-sm font-semibold text-zinc-50 transition hover:bg-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900">
              <Music2 className="size-4 text-amber-300" aria-hidden="true" /> Free page playlist
            </button>
            {videoAccess?.isOwner || videoAccess?.isMember ? (
              <button type="button" onClick={() => setVideoComposerOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-300/50 bg-zinc-800 px-5 text-sm font-semibold text-amber-100 transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900">
                <Clapperboard className="size-4" aria-hidden="true" /> Post a video
              </button>
            ) : isCheckingVideoAccess ? (
              <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-zinc-700 px-5 text-sm text-zinc-400" role="status">Checking video access...</span>
            ) : (
              <>
                <Link href="/membership" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-300/50 bg-zinc-800 px-5 text-sm font-semibold text-amber-100 transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900">
                  <Clapperboard className="size-4" aria-hidden="true" /> Member video access
                </Link>
                <Link href="/owner/login" className="inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">Owner sign in</Link>
              </>
            )}
          </div>
          <p className="mt-3 text-xs text-zinc-400">Music starts when you press play; browsers block autoplay with sound.</p>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 pb-7 pt-4 sm:px-8" aria-labelledby="membership-promo-title">
        <div className="overflow-hidden rounded-3xl border border-amber-300/70 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white shadow-[0_20px_55px_-30px_rgba(5,46,22,0.7)]">
          <div className="grid sm:grid-cols-[1.1fr_0.9fr]">
            <div className="flex flex-col items-start justify-center p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-yellow-300">The Championbandwagon membership</p>
              <h2 id="membership-promo-title" className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">More reels. More community.</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-emerald-50/85">Join for expanded video posting, member-only reels, and more ways to share your highlights. Posts still follow community guidelines. One-time membership contribution: <strong className="text-yellow-200">$100.00</strong>.</p>
              <a href="https://cash.app/$Coffeetownburough" target="_blank" rel="noreferrer" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-yellow-200/70 bg-gradient-to-r from-yellow-300 to-amber-400 px-5 text-sm font-bold text-emerald-950 shadow-sm transition hover:from-yellow-200 hover:to-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-900">Join for $100.00</a>
              <p className="mt-3 text-xs leading-5 text-emerald-100/70">After payment, contact the site owner to arrange membership access.</p>
            </div>
            <div className="relative min-h-56 border-t border-white/10 sm:min-h-full sm:border-l sm:border-t-0">
              <Image src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/aeef4e2f683afe3459f799a91e8574f9-4XGeXHQDqkWlsNVxNgFfXEZTEvIj8Z.jpg" alt="A community member visiting the Universal Studios globe" fill sizes="(max-width: 640px) 100vw, 40vw" unoptimized className="object-cover object-center" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/55 via-transparent to-transparent sm:bg-gradient-to-l sm:from-emerald-950/25 sm:via-transparent sm:to-emerald-950/25" aria-hidden="true" />
              <div className="absolute bottom-4 left-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-xs font-semibold text-emerald-950 shadow-sm">Green · Gold · Silver</div>
            </div>
          </div>
        </div>
      </section>

      <SocialPhotoGallery />
      <CommunityFeed publicSocial onCreatePost={() => setComposerOpen(true)} />
      <SocialMembershipAds />
      <MusicPlayer isVisible={musicOpen} onClose={() => setMusicOpen(false)} playlist={FREE_PAGE_PLAYLIST} />
      <UploadModal
        open={videoComposerOpen}
        onOpenChange={setVideoComposerOpen}
        onPostSuccess={() => void Promise.allSettled([
          mutate(getCommunityFeedCacheKey('/api/social/posts')),
          mutate(getCommunityFeedCacheKey('/api/posts')),
        ])}
        publicSocial
        ownerMode={Boolean(videoAccess?.isOwner)}
      />

      <Dialog open={composerOpen} onOpenChange={(open) => { setComposerOpen(open); if (!open && !isSubmitting) setError(null); }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto border-zinc-200 bg-white text-zinc-950 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Share with the community</DialogTitle>
            <DialogDescription className="text-sm text-zinc-600">Write a thought or add a photo. Posts are public on the social page.</DialogDescription>
            <p className="text-sm text-zinc-600">Verified profiles post under their account. Guests can post with a display name. <Link href="/social/account" className="font-semibold text-emerald-800 underline underline-offset-4">Sign in or create a profile</Link>.</p>
          </DialogHeader>
          <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
            {verifiedProfileName ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-950">Posting as <strong>{verifiedProfileName}</strong></p>
            ) : (
              <div>
                <label htmlFor="social-display-name" className="mb-1.5 block text-sm font-medium">Display name</label>
                <Input id="social-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={40} minLength={2} required autoComplete="nickname" placeholder="Your name on this post" aria-describedby="social-display-name-help" />
                <p id="social-display-name-help" className="mt-1 text-xs text-zinc-500">This name is public. You do not need an account to post.</p>
              </div>
            )}
            <div>
              <label htmlFor="social-thought" className="mb-1.5 block text-sm font-medium">Your thought</label>
              <textarea id="social-thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={2200} rows={5} required placeholder="What would you like to share?" className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm leading-6 outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
              <p className="mt-1 text-right text-xs text-zinc-500">{thought.length}/2200</p>
            </div>
            <div>
              <label htmlFor="social-image" className="mb-1.5 block text-sm font-medium">Add a photo <span className="font-normal text-zinc-500">(optional)</span></label>
              <input ref={imageInputRef} id="social-image" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => { setImage(event.currentTarget.files?.[0] ?? null); setError(null); }} className="block w-full cursor-pointer rounded-xl border border-zinc-300 bg-white text-sm text-zinc-700 file:mr-4 file:border-0 file:bg-emerald-50 file:px-4 file:py-3 file:font-semibold file:text-emerald-900 hover:file:bg-emerald-100" aria-describedby="social-image-help" />
              <p id="social-image-help" className="mt-1 text-xs text-zinc-500">JPG, PNG, or WebP · up to 4 MB</p>
            </div>
            {image && <p className="text-xs text-zinc-600">Selected: {image.name} · {(image.size / (1024 * 1024)).toFixed(1)} MB</p>}
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{error}</p>}
            <div className="flex gap-3 pt-1">
              <Button type="button" variant="outline" onClick={() => setComposerOpen(false)} disabled={isSubmitting} className="flex-1 rounded-full">Cancel</Button>
              <Button type="submit" disabled={!thought.trim() || (!verifiedProfileName && displayName.trim().length < 2) || isSubmitting} className="flex-1 rounded-full bg-emerald-800 text-white hover:bg-emerald-900 disabled:opacity-50">
                {isSubmitting ? <><LoaderCircle className="mr-2 size-4 animate-spin" aria-hidden="true" />Sharing...</> : <><ImagePlus className="mr-2 size-4" aria-hidden="true" />Share post</>}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
