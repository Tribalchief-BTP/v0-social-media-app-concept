'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';

interface Post {
  id: string;
  storage_url: string;
  content_type: 'image' | 'video';
  uploaded_at: string;
}

const MATCH_BGM_URL = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/10%20-%20Match%20BGM-Wa8HdFHGb98j2E7eRlGy3Z64M3mhL3.mp3';

const SAMPLE_POSTS: Post[] = [
  { id: '1', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_a2e92cf4-bba5-4fa0-b4ed-09deb7b1a1fb-UxhcPyQYwiRqyzdxxHXqeDEWNGpkcD.webp', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '2', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0fbf0777-4502-4424-b5ac-d411f6322756-mJzHi0PvwPwJ9tL38rnduUFI6K797q.webp', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '3', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik__the-style-is-candid-image-photography-with-natural__96786_1744364354-G3zkjeElbkaS4QfKvh1YRabGhqKYAR.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '4', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_dd9183b3-d55f-415d-9dd2-f53dd723eec4-WEz1U5NBanCpP0Qn800Sjd2xfai6Hm.webp', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '5', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_d6d4aa8f-e37f-4a5b-b96d-60d850748d71-qcL2BNrrIVtP91LkG90gr2Dn0V0720.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '6', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_bfp__by_jermaineraines_dmpwzw6-fullview-K1JKwUlLL71DmsbSEpnPFCNNRmiZMz.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '7', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/aeef4e2f683afe3459f799a91e8574f9-7GS68M5rBc9f0zqkSZXVqV4r8fZU3e.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '8', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik__the-style-is-candid-image-photography-with-natural__96785_1744364353-vBe6qWrG51qcasAfLLWEeBin8SAHTT.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '9', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_jermaine__by_jermaineraines_dmi6o08-375w-YBrwr5alNnu6G8cHDiwJwNV1Lu5wtf.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '10', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_body__by_jermaineraines_dmmqg0o-375w-HcaoWRgIpKen8uT7sL4YzNVny0Ccsr.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '11', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260922_014956-cffJ8nbwiHVookBZWXgvVLXdahlUIe.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '12', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/HE1tRkjbQAAgkx5-95jRq6Q9XTP29wdB1m5jBHHXSbiBqf.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '13', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261102_001318-hr6GNl5ZUf39ctORHgyUb6TsaQKWRW.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '14', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GPtZ0x2acAAY1cE-24TVC85F5EAT3mYtSW7onzcNU06Ybz.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '15', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260924_031604-81Pc1vHsCYs8weJGCrr7nrwctSZdFE.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '16', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/untitled_by_girlspark_dk0iphh-414w-m3YQnC0SXgnFKFfFU12rOEeeI9mbUA.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '17', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dk1go9s-25c85078-8ed9-42b5-8073-ea3718c985b6%20%281%29-E9NGkUTuHPOlGMAWjDXrAIkTPyoDbM.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '18', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/unifiedchampion-of-bigo-tangolive-bfp-champion-v0-mcldn0j9hf7f1%20%284%29-EtvfTBI7GDjThC7vWugIBs4GwHdxeC.png', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '19', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260915_193949-CoPVcBzxcMkCmVekDXoEimlvXth2fo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '20', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260825_020848-CViM9sjnfNkCMNtlkoEaC3DXpQSV0o.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
];

interface ReelFeedProps {
  onAddPost?: (addFn: (url: string, type: 'image' | 'video') => void) => void;
}

const SLIDESHOW_INTERVAL = 8000;

export function ReelFeed({ onAddPost }: ReelFeedProps) {
  const [posts, setPosts] = useState<Post[]>(SAMPLE_POSTS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideshowActive, setSlideshowActive] = useState(false);
  const [slideshowProgress, setSlideshowProgress] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const lastBgmTrigger = useRef(-1);
  const slideshowTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Expose addPost to parent
  useEffect(() => {
    if (onAddPost) {
      onAddPost((url: string, type: 'image' | 'video') => {
        const newPost: Post = {
          id: `user-${Date.now()}`,
          storage_url: url,
          content_type: type,
          uploaded_at: new Date().toISOString(),
        };
        setPosts((prev) => [newPost, ...prev]);
        setCurrentIndex(0);
      });
    }
  }, [onAddPost]);

  // Play Match BGM every 10 reels
  useEffect(() => {
    const trigger = Math.floor(currentIndex / 10);
    if (currentIndex > 0 && currentIndex % 10 === 0 && trigger !== lastBgmTrigger.current) {
      lastBgmTrigger.current = trigger;
      if (bgmRef.current) {
        bgmRef.current.currentTime = 0;
        bgmRef.current.volume = 0.5;
        bgmRef.current.play().catch(() => {});
      }
    }
  }, [currentIndex]);

  // Slideshow logic
  useEffect(() => {
    if (slideshowActive) {
      setSlideshowProgress(0);
      slideshowTimer.current = setInterval(() => {
        setCurrentIndex((i) => (i + 1 >= posts.length ? 0 : i + 1));
        setSlideshowProgress(0);
      }, SLIDESHOW_INTERVAL);
      progressTimer.current = setInterval(() => {
        setSlideshowProgress((p) => Math.min(p + (100 / (SLIDESHOW_INTERVAL / 100)), 100));
      }, 100);
    } else {
      if (slideshowTimer.current) clearInterval(slideshowTimer.current);
      if (progressTimer.current) clearInterval(progressTimer.current);
      setSlideshowProgress(0);
    }
    return () => {
      if (slideshowTimer.current) clearInterval(slideshowTimer.current);
      if (progressTimer.current) clearInterval(progressTimer.current);
    };
  }, [slideshowActive, posts.length]);

  const toggleSlideshow = () => setSlideshowActive((s) => !s);

  const handleSwipe = useCallback((direction: 'up' | 'down') => {
    if (direction === 'up' && currentIndex < posts.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else if (direction === 'down' && currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex, posts.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(diff) > 40) {
      handleSwipe(diff > 0 ? 'up' : 'down');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); handleSwipe('down'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); handleSwipe('up'); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSwipe]);

  const currentPost = posts[currentIndex];

  return (
    <div
      ref={feedRef}
      className="h-screen w-full overflow-hidden bg-black relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Hidden Match BGM audio */}
      <audio ref={bgmRef} src={MATCH_BGM_URL} preload="auto" />

      <div className="relative h-full w-full flex items-center justify-center bg-black">
        {currentPost.content_type === 'image' ? (
          <Image
            src={currentPost.storage_url}
            alt="Reel content"
            fill
            className="object-contain"
            priority
            unoptimized
          />
        ) : (
          <video
            src={currentPost.storage_url}
            className="h-full w-full object-contain"
            autoPlay
            loop
            muted
            playsInline
          />
        )}
      </div>

      {/* Slideshow progress bar */}
      {slideshowActive && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-20">
          <div
            className="h-full bg-white transition-none"
            style={{ width: `${slideshowProgress}%` }}
          />
        </div>
      )}

      {/* Slideshow toggle button */}
      <button
        onClick={toggleSlideshow}
        className={`absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg transition-all ${
          slideshowActive
            ? 'bg-white text-black'
            : 'bg-black/50 text-white border border-white/30 backdrop-blur-sm'
        }`}
        aria-label={slideshowActive ? 'Stop slideshow' : 'Start slideshow'}
      >
        {slideshowActive ? (
          <>
            <span className="inline-block w-2 h-2 rounded-sm bg-black" />
            <span className="inline-block w-2 h-2 rounded-sm bg-black" />
            Stop
          </>
        ) : (
          <>
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Slideshow
          </>
        )}
      </button>

      {/* Swipe hint */}
      {currentIndex === 0 && !slideshowActive && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-white text-sm opacity-60 animate-bounce text-center pointer-events-none">
          <svg className="w-5 h-5 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
          <p>Swipe up</p>
        </div>
      )}
    </div>
  );
}
