'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface MusicPlayerProps {
  isVisible: boolean;
  onClose: () => void;
}

const PLAYLIST = [
  { id: '1', title: 'I Love The Dough', artist: 'Notorious B.I.G. Ft. Jay-Z', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/The_Notorious_B.I.G._-_I_love_the_dough_Ft._Jay-Z_Angela_Winbush_%28mp3.pm%29-idutFvQHzX5K9HLbuc5mqcY21IJkRO.mp3' },
  { id: '2', title: 'Track 2', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000002425-I0dOl2Tv9vTe9pDLxjRIKtHAXuFr54.mp3' },
  { id: '3', title: 'Recorder Mix', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/XRecorder_Edited_22042024_044431-JZhnoaHxMPPDlSbBfdmDJxdGImKjPh.mp3' },
  { id: '4', title: 'Fly Like Cloud 10', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Fly%20like%20cloud%2010-rr9KYn1egAqekZk3GOaY1tvQdsz3W0.mp3' },
  { id: '5', title: 'The Most Beautiful Girl', artist: 'Raheem The Dream', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Raheem_the_Dream_-_The_Most_Beautiful_Girl_In_The_World_%28mp3.pm%29%20%281%29-n7Obt6REmCsqhA07dGuhIvuksuYr0h.mp3' },
  { id: '6', title: 'Track 6', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000001760-4hiDo8Er0qST5PWMoEeQy0tSoMr29D.mp3' },
  { id: '7', title: 'Track 7', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000000750-Nn0Il0yUFElvec17fTBoNHCrfOvCxA.mp3' },
  { id: '8', title: 'My Body', artist: 'LSG', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_-_lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_%28zf.fm%29-aegYZ02M6bU3Brl2SJk2ZwRgSXZMyW.mp3' },
  { id: '9', title: "I'm Not Going To Marry", artist: 'Unknown', url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/I%27m%20not%20going%20to%20marry_83-Dp5esZjrpbi6ahQGoMlwrairYYv2RQ.mp3" },
  { id: '10', title: 'VIP Big Delph', artist: 'The Chop Doctors', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/thechopdoctors_vipbigdelph-gZ6nFki318y4JlU5rXiZ3sT4ypg8KR.mp3' },
  { id: '11', title: 'Recorder Mix 2', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/XRecorder_Edited_09092024_033253_093227-japJHChFAvSWu3pGw0MrCcxEwokZI7.mp3' },
];

const MATCH_BGM_URL = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/10%20-%20Match%20BGM-Wa8HdFHGb98j2E7eRlGy3Z64M3mhL3.mp3';

export function MusicPlayer({ isVisible, onClose }: MusicPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTinyMode, setIsTinyMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Drag state
  const panelRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ dragging: false, startX: 0, startY: 0, posX: 0, posY: 0 });
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const posRef = useRef({ x: 0, y: 0 });

  const currentTrack = PLAYLIST[currentTrackIndex];

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnded = () => {
      const next = (currentTrackIndex + 1) % PLAYLIST.length;
      setCurrentTrackIndex(next);
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
    };
  }, [currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.load();
      audioRef.current.play().catch(() => {});
    }
  }, [currentTrackIndex]);

  // Touch drag handlers for tiny mode pill
  const onDragStart = useCallback((clientX: number, clientY: number) => {
    const panel = panelRef.current;
    if (!panel) return;
    dragState.current.dragging = true;
    dragState.current.startX = clientX - posRef.current.x;
    dragState.current.startY = clientY - posRef.current.y;
  }, []);

  const onDragMove = useCallback((clientX: number, clientY: number) => {
    if (!dragState.current.dragging) return;
    const newX = clientX - dragState.current.startX;
    const newY = clientY - dragState.current.startY;
    posRef.current = { x: newX, y: newY };
    setPos({ x: newX, y: newY });
  }, []);

  const onDragEnd = useCallback(() => {
    dragState.current.dragging = false;
  }, []);

  // Mouse events
  const onMouseDown = (e: React.MouseEvent) => { e.preventDefault(); onDragStart(e.clientX, e.clientY); };
  useEffect(() => {
    const move = (e: MouseEvent) => onDragMove(e.clientX, e.clientY);
    const up = () => onDragEnd();
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [onDragMove, onDragEnd]);

  // Touch events
  const onTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    onDragStart(e.touches[0].clientX, e.touches[0].clientY);
  };
  useEffect(() => {
    const move = (e: TouchEvent) => { if (dragState.current.dragging) { e.preventDefault(); onDragMove(e.touches[0].clientX, e.touches[0].clientY); }};
    const end = () => onDragEnd();
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
    return () => { window.removeEventListener('touchmove', move); window.removeEventListener('touchend', end); };
  }, [onDragMove, onDragEnd]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) { audioRef.current.pause(); } else { audioRef.current.play().catch(() => {}); }
    setIsPlaying(!isPlaying);
  };

  const playTrack = (index: number) => { setCurrentTrackIndex(index); setIsPlaying(true); };
  const nextTrack = () => setCurrentTrackIndex((i) => (i + 1) % PLAYLIST.length);
  const prevTrack = () => setCurrentTrackIndex((i) => (i === 0 ? PLAYLIST.length - 1 : i - 1));

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    if (audioRef.current) { audioRef.current.currentTime = t; setCurrentTime(t); }
  };

  const fmt = (t: number) => {
    if (!isFinite(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!isVisible) return null;

  // ---- TINY MODE ----
  if (isTinyMode) {
    return (
      <div
        ref={panelRef}
        className="fixed z-50 select-none"
        style={{ bottom: `${16 - pos.y}px`, right: `${16 - pos.x}px`, transform: 'none', touchAction: 'none' }}
      >
        <audio ref={audioRef} src={currentTrack.url} preload="auto" />

        {/* Drag handle bar */}
        <div
          className="flex justify-center pb-1 cursor-grab active:cursor-grabbing"
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
        >
          <div className="w-10 h-1.5 bg-white/30 rounded-full" />
        </div>

        <div className="bg-black/90 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden w-72">
          <div className="px-4 pt-3 pb-2">
            <div className="flex items-center gap-3">
              {/* Animated music icon */}
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{currentTrack.title}</p>
                <p className="text-white/50 text-xs truncate">{currentTrack.artist}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={prevTrack} className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
                </button>
                <button onClick={togglePlay} className="bg-blue-600 hover:bg-blue-500 text-white rounded-full p-1.5 transition-colors">
                  {isPlaying
                    ? <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
                    : <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  }
                </button>
                <button onClick={nextTrack} className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M16 18h2V6h-2zm-11-7 8.5-6v12z"/></svg>
                </button>
                <button onClick={() => setIsTinyMode(false)} className="text-white/50 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors ml-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5-5-5m5 5v-4m0 4h-4"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
          {/* Slim progress bar */}
          <div className="px-4 pb-3">
            <input
              type="range" min="0" max={duration || 0} value={currentTime} onChange={handleSeek}
              className="w-full h-1 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right,#3b82f6 ${progress}%,rgba(255,255,255,0.15) ${progress}%)` }}
            />
            <div className="flex justify-between text-white/40 text-xs mt-1">
              <span>{fmt(currentTime)}</span>
              <span>{fmt(duration)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- FULL MODE ----
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/10 z-50 rounded-t-3xl max-h-[82vh] overflow-y-auto">
      <audio ref={audioRef} src={currentTrack.url} preload="auto" />

      {/* Drag handle */}
      <div className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing" onMouseDown={onMouseDown} onTouchStart={onTouchStart}>
        <div className="w-12 h-1.5 bg-white/25 rounded-full" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-6 pb-4">
        <h3 className="text-white text-lg font-bold">Music Player</h3>
        <div className="flex gap-1">
          <button onClick={() => setIsTinyMode(true)} className="text-white/50 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors" title="Tiny mode">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4"/>
            </svg>
          </button>
          <button onClick={onClose} className="text-white/50 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 pb-8">
        {/* Now Playing Card */}
        <div className="bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/20 rounded-2xl p-5 mb-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-blue-600/30 rounded-xl flex items-center justify-center flex-shrink-0">
              {isPlaying ? (
                <div className="flex items-end gap-0.5 h-6">
                  {[0, 150, 300].map((delay) => (
                    <div key={delay} className="w-1 bg-blue-400 rounded-full animate-pulse" style={{ height: `${50 + delay / 10}%`, animationDelay: `${delay}ms` }} />
                  ))}
                </div>
              ) : (
                <svg className="w-7 h-7 text-white/60" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-white text-base font-bold truncate">{currentTrack.title}</h4>
              <p className="text-white/60 text-sm truncate">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Progress */}
          <input
            type="range" min="0" max={duration || 0} value={currentTime} onChange={handleSeek}
            className="w-full h-2 rounded-full appearance-none cursor-pointer mb-1"
            style={{ background: `linear-gradient(to right,#3b82f6 ${progress}%,rgba(255,255,255,0.15) ${progress}%)` }}
          />
          <div className="flex justify-between text-white/50 text-xs mb-4">
            <span>{fmt(currentTime)}</span>
            <span>{fmt(duration)}</span>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-6">
            <button onClick={prevTrack} className="text-white/70 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
            </button>
            <button onClick={togglePlay} className="bg-blue-600 hover:bg-blue-500 text-white rounded-full p-4 transition-colors shadow-lg shadow-blue-600/30">
              {isPlaying
                ? <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
                : <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              }
            </button>
            <button onClick={nextTrack} className="text-white/70 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M16 18h2V6h-2zm-11-7 8.5-6v12z"/></svg>
            </button>
          </div>
        </div>

        {/* Playlist */}
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-3">Playlist</h4>
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
          {PLAYLIST.map((track, index) => (
            <button
              key={track.id}
              onClick={() => playTrack(index)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left ${
                index === currentTrackIndex ? 'bg-blue-600/25 border border-blue-500/40' : 'hover:bg-white/5'
              }`}
            >
              <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-medium bg-white/10 text-white/50">
                {index === currentTrackIndex && isPlaying ? (
                  <div className="flex items-end gap-px h-4">
                    {[0, 120, 240].map((d) => (
                      <div key={d} className="w-0.5 bg-blue-400 rounded-full animate-pulse" style={{ height: '70%', animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                ) : index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${index === currentTrackIndex ? 'text-white' : 'text-white/75'}`}>{track.title}</p>
                <p className="text-xs text-white/40 truncate">{track.artist}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Export the Match BGM URL and volume for the reel feed
export const MATCH_BGM = { url: MATCH_BGM_URL, volume: 0.5 };
