'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BadgeCheck, ImagePlus, LogOut, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';

type SocialProfilePost = {
  id: string;
  caption: string;
  contentType: 'image' | 'text';
  createdAt: string;
  storageUrl: string;
};

type ProfileGalleryPhoto = { id: string; url: string };

interface SocialProfileProps {
  name: string;
  email: string;
  emailVerified: boolean;
  posts: SocialProfilePost[];
  profilePhotoUrl: string | null;
  gallery: ProfileGalleryPhoto[];
}

export function SocialProfile({ name, email, emailVerified, posts, profilePhotoUrl: initialProfilePhotoUrl, gallery: initialGallery }: SocialProfileProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(initialProfilePhotoUrl);
  const [gallery, setGallery] = useState(initialGallery);
  const [mediaError, setMediaError] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);

  async function uploadPhoto(file: File, kind: 'avatar' | 'gallery') {
    if (file.size > 4 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Choose a JPG, PNG, or WebP photo that is 4 MB or smaller.');
    }
    const formData = new FormData();
    formData.set('kind', kind);
    formData.set('photo', file);
    const response = await fetch('/api/social/profile', { method: 'POST', body: formData });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.id) throw new Error(result?.error ?? 'Could not save this photo.');
    return result as ProfileGalleryPhoto;
  }

  async function handleAvatarChange(file: File | undefined) {
    if (!file) return;
    setIsUploadingAvatar(true);
    setMediaError('');
    try {
      const saved = await uploadPhoto(file, 'avatar');
      setProfilePhotoUrl(saved.url);
    } catch (error) {
      setMediaError(error instanceof Error ? error.message : 'Could not save your profile photo.');
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handleGalleryChange(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files).slice(0, Math.max(0, 20 - gallery.length));
    if (!selected.length) {
      setMediaError('Your gallery already has 20 photos. Remove one before adding more.');
      return;
    }
    setIsUploadingGallery(true);
    setMediaError('');
    try {
      for (const file of selected) {
        const saved = await uploadPhoto(file, 'gallery');
        setGallery((current) => [...current, saved]);
      }
    } catch (error) {
      setMediaError(error instanceof Error ? error.message : 'Could not add photos to your gallery.');
    } finally {
      setIsUploadingGallery(false);
    }
  }

  async function handleDeleteGalleryPhoto(photo: ProfileGalleryPhoto) {
    setDeletingPhotoId(photo.id);
    setMediaError('');
    try {
      const response = await fetch('/api/social/profile', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: photo.id }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? 'Could not remove this photo.');
      setGallery((current) => current.filter((item) => item.id !== photo.id));
    } catch (error) {
      setMediaError(error instanceof Error ? error.message : 'Could not remove this photo.');
    } finally {
      setDeletingPhotoId(null);
    }
  }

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
              <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-lg font-bold text-emerald-900">
                {profilePhotoUrl ? <Image src={profilePhotoUrl} alt={`${name}'s profile photo`} width={56} height={56} unoptimized className="size-14 object-cover" /> : <span aria-hidden="true">{name.trim().slice(0, 1).toUpperCase() || 'C'}</span>}
              </div>
              <div>
                <h1 id="profile-title" className="text-2xl font-semibold tracking-tight">{name}</h1>
                <p className="mt-1 break-all text-sm text-zinc-600">{email}</p>
              </div>
            </div>
            <Button type="button" variant="outline" disabled={isSigningOut} onClick={() => void handleSignOut()} className="min-h-10 rounded-full border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 hover:text-emerald-950">
              <LogOut data-icon="inline-start" aria-hidden="true" />
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </Button>
          </div>
          {signOutError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{signOutError}</p>}
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900">
            {emailVerified ? <BadgeCheck className="size-4" aria-hidden="true" /> : null}
            {emailVerified ? 'Email verified' : 'Email verification pending'}
          </p>
          <p className="mt-4 text-sm leading-6 text-zinc-600">Your profile name is shown with your posts and comments. Guests can also share public posts using a display name.</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <label htmlFor="profile-photo" className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100 focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-700">
              <ImagePlus className="size-4" aria-hidden="true" />{isUploadingAvatar ? 'Saving photo…' : profilePhotoUrl ? 'Change profile photo' : 'Add profile photo'}
              <input id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={isUploadingAvatar} onChange={(event) => { void handleAvatarChange(event.currentTarget.files?.[0]); event.currentTarget.value = ''; }} className="sr-only" />
            </label>
            <span className="text-xs text-zinc-500">JPG, PNG, or WebP · up to 4 MB</span>
          </div>
        </section>

        <section className="mt-8" aria-labelledby="personal-gallery-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Your photos</p>
              <h2 id="personal-gallery-title" className="mt-1 text-xl font-semibold">Personal gallery</h2>
            </div>
            <span className="text-sm text-zinc-500">{gallery.length} / 20 photos</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-zinc-600">Add up to 20 photos to your personal gallery. Only you can view and manage these photos.</p>
          {mediaError && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{mediaError}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label htmlFor="gallery-photos" className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-700 ${gallery.length >= 20 || isUploadingGallery ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-500' : 'cursor-pointer border-emerald-200 bg-emerald-50 text-emerald-900 transition hover:bg-emerald-100'}`}>
              <ImagePlus className="size-4" aria-hidden="true" />{isUploadingGallery ? 'Adding photos…' : 'Add photos'}
              <input id="gallery-photos" type="file" multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" disabled={gallery.length >= 20 || isUploadingGallery} onChange={(event) => { void handleGalleryChange(event.currentTarget.files); event.currentTarget.value = ''; }} className="sr-only" />
            </label>
            <span className="text-xs text-zinc-500">Up to 4 MB per photo</span>
          </div>
          {gallery.length > 0 ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {gallery.map((photo, index) => (
                <figure key={photo.id} className="group relative aspect-square overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                  <Image src={photo.url} alt={`Photo ${index + 1} in your personal gallery`} fill unoptimized sizes="(max-width: 640px) 50vw, 160px" className="object-cover" />
                  <button type="button" onClick={() => void handleDeleteGalleryPhoto(photo)} disabled={deletingPhotoId === photo.id} aria-label={`Remove photo ${index + 1} from your gallery`} className="absolute right-2 top-2 inline-flex size-9 items-center justify-center rounded-full bg-zinc-950/80 text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50">
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm leading-6 text-zinc-600">Your personal gallery is empty. Add a few photos to get started.</div>
          )}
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
