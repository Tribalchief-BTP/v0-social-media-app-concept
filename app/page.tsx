'use client';

import { useCallback, useRef, useState } from 'react';
import { WelcomeFlow } from '@/components/welcome-flow';
import Link from 'next/link';
import useSWR, { mutate } from 'swr';
import { Clapperboard, Music2, Plus } from 'lucide-react';
import { ReelFeed } from '@/components/reel-feed';
import { UploadModal } from '@/components/upload-modal';
import { MusicPlayer } from '@/components/music-player';
import { OwnerAccess } from '@/components/owner-access';
import { MemberAccess } from '@/components/member-access';
import { CommunityFeed, type CommunityPost } from '@/components/community-feed';
import { getCommunityFeedCacheKey } from '@/lib/community-feed-cache';

export default function Page() {
  const [activeView, setActiveView] = useState<'feed' | 'reels'>('feed');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const { data: ownerSession } = useSWR<{ isOwner: boolean }>('/api/owner/session', async (url: string) => {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not check owner access.');
    return response.json();
  });
  const addReelRef = useRef<((url: string, type: 'image' | 'video') => void) | null>(null);

  const registerAddReel = useCallback((fn: (url: string, type: 'image' | 'video') => void) => {
    addReelRef.current = fn;
  }, []);

  const handlePostSuccess = useCallback((post: CommunityPost) => {
    if (post.contentType !== 'text') addReelRef.current?.(post.storageUrl, post.contentType);
    setActiveView('feed');
    void mutate(getCommunityFeedCacheKey('/api/posts'));
    void mutate(getCommunityFeedCacheKey('/api/social/posts'));
  }, []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      <WelcomeFlow />
      {activeView === 'feed' ? (
        <CommunityFeed onCreatePost={() => setUploadOpen(true)} />
      ) : (
        <ReelFeed onAddPost={registerAddReel} />
      )}

      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 bg-transparent px-4 pb-6 pt-4 sm:px-6">
        <a href="#home" onClick={(event) => { event.preventDefault(); setActiveView('feed'); }} className={`pointer-events-auto text-lg font-bold tracking-tight sm:text-xl ${activeView === 'feed' ? 'text-zinc-900' : 'text-white drop-shadow-md'}`}>
          Championbandwagon
        </a>
        <nav aria-label="Main navigation" className={`pointer-events-auto flex items-center gap-3 p-1 ${activeView === 'feed' ? 'text-zinc-800' : 'text-white drop-shadow-md'}`}>
          <Link href="/" aria-current="page" className={`border-b-2 px-2 py-2 text-xs font-semibold transition sm:px-3 ${activeView === 'feed' ? 'border-emerald-700 text-emerald-800' : 'border-transparent opacity-80 hover:opacity-100'}`}>Homepage</Link>
          <button onClick={() => setActiveView('feed')} aria-pressed={activeView === 'feed'} className={`border-b-2 px-2 py-2 text-xs font-semibold transition sm:px-3 ${activeView === 'feed' ? 'border-emerald-700 text-emerald-800' : 'border-transparent opacity-80 hover:opacity-100'}`}>Feed</button>
          <button onClick={() => setActiveView('reels')} aria-pressed={activeView === 'reels'} className={`inline-flex items-center gap-1.5 border-b-2 px-2 py-2 text-xs font-semibold transition sm:px-3 ${activeView === 'reels' ? 'border-emerald-400 text-emerald-300' : 'border-transparent opacity-80 hover:opacity-100'}`}>
            <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" /> Reels
          </button>
          <Link href="/social" className="border-b-2 border-transparent px-2 py-2 text-xs font-semibold opacity-80 transition hover:opacity-100 sm:px-3">Social</Link>
        </nav>
        <div className="pointer-events-auto flex items-center gap-2">
          {activeView === 'reels' && (
            <button onClick={() => setMusicOpen((value) => !value)} aria-label={musicOpen ? 'Close music player' : 'Open music player'} aria-pressed={musicOpen} className="p-2 text-white drop-shadow-md transition hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              <Music2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <OwnerAccess darkBackground={activeView === 'reels'} />
          <MemberAccess />
          <button onClick={() => setUploadOpen(true)} className={`inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:px-3 ${activeView === 'feed' ? 'text-emerald-800 hover:text-emerald-950' : 'text-emerald-300 drop-shadow-md hover:text-emerald-200'}`}>
            <Plus className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Create post</span><span className="sm:hidden">Post</span>
          </button>
        </div>
      </header>

      <UploadModal open={uploadOpen} onOpenChange={setUploadOpen} onPostSuccess={handlePostSuccess} ownerMode={Boolean(ownerSession?.isOwner)} />
      <MusicPlayer isVisible={musicOpen && activeView === 'reels'} onClose={() => setMusicOpen(false)} />
    </div>
  );
}
