'use client';

import { useCallback, useRef, useState } from 'react';
import { mutate } from 'swr';
import { Clapperboard, Music2, Plus } from 'lucide-react';
import { ReelFeed } from '@/components/reel-feed';
import { UploadModal } from '@/components/upload-modal';
import { MusicPlayer } from '@/components/music-player';
import { OwnerAccess } from '@/components/owner-access';
import { CommunityFeed, type CommunityPost } from '@/components/community-feed';

export default function Page() {
  const [activeView, setActiveView] = useState<'feed' | 'reels'>('feed');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const addReelRef = useRef<((url: string, type: 'image' | 'video') => void) | null>(null);

  const registerAddReel = useCallback((fn: (url: string, type: 'image' | 'video') => void) => {
    addReelRef.current = fn;
  }, []);

  const handlePostSuccess = useCallback((post: CommunityPost) => {
    addReelRef.current?.(post.storageUrl, post.contentType);
    setActiveView('feed');
    void mutate((key) => typeof key === 'string' && key.startsWith('/api/posts?'));
  }, []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      {activeView === 'feed' ? (
        <CommunityFeed onCreatePost={() => setUploadOpen(true)} />
      ) : (
        <ReelFeed onAddPost={registerAddReel} />
      )}

      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 bg-gradient-to-b from-black/45 to-transparent px-4 pb-6 pt-4 sm:px-6">
        <a href="#home" onClick={(event) => { event.preventDefault(); setActiveView('feed'); }} className="pointer-events-auto text-lg font-bold tracking-tight text-white drop-shadow-sm sm:text-xl">
          Championbandwagon
        </a>
        <nav aria-label="Main navigation" className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/20 bg-black/65 p-1 text-white shadow-lg backdrop-blur-md">
          <button onClick={() => setActiveView('feed')} aria-pressed={activeView === 'feed'} className={`rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4 ${activeView === 'feed' ? 'bg-white text-zinc-900' : 'text-white hover:bg-white/15'}`}>Feed</button>
          <button onClick={() => setActiveView('reels')} aria-pressed={activeView === 'reels'} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition sm:px-4 ${activeView === 'reels' ? 'bg-white text-zinc-900' : 'text-white hover:bg-white/15'}`}>
            <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" /> Reels
          </button>
        </nav>
        <div className="pointer-events-auto flex items-center gap-2">
          {activeView === 'reels' && (
            <button onClick={() => setMusicOpen((value) => !value)} aria-label={musicOpen ? 'Close music player' : 'Open music player'} aria-pressed={musicOpen} className="rounded-full border border-white/20 bg-black/65 p-2.5 text-white backdrop-blur-md transition hover:bg-black/80">
              <Music2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <OwnerAccess />
          <button onClick={() => setUploadOpen(true)} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3.5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:px-4">
            <Plus className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Create post</span><span className="sm:hidden">Post</span>
          </button>
        </div>
      </header>

      <UploadModal open={uploadOpen} onOpenChange={setUploadOpen} onPostSuccess={handlePostSuccess} />
      <MusicPlayer isVisible={musicOpen && activeView === 'reels'} onClose={() => setMusicOpen(false)} />
    </div>
  );
}
