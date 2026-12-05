'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { SOCIAL_HIGHLIGHTS } from '@/components/social-photo-gallery';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const AD_IMAGES = [
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_175852-8FWS6b65ySOIgsdPXvI3gQwkV95tQ3.jpg', alt: 'Smoking Mirror in a firelit ancient city' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261116_225754-pZcRI9ssKY9DBiIBwmq9Xc7NPfc7rR.jpg', alt: 'Feathered mythic figure from an ancient-myths artwork' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/il_1080xN.7568961504_l8sg-5136FEAQOApWkX9mgugEt6E7a7ABD5.jpg', alt: 'Portrait of a woman wearing a feathered headdress' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Mythlok-Citlalatonac-New_-qtbpZ8igVR236JrRs9G3lSEOwPZCSv.png', alt: 'Golden mythic figure beneath a glowing sky' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261108_020031-M4iFUBhTvwzaYzInZism01X4c5XIIq.jpg', alt: 'Fantasy artwork of a powerful figure holding a glowing world' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_43b2c082-9d23-43fe-a2a0-55c1272f0574-jhPeonkx3tOIdXuDEzRfr7Lrttx0vn.jpg', alt: 'Legends Only welcome graphic and creator portrait' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260922_010103-MZWGJZlujAl9O98vocZJMKKt38T08F.jpg', alt: 'Creator portrait in a green swim outfit' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261017_023929-r9qQr3VSdbfLi50nDskqOT0X2rteE5.jpg', alt: 'Creator portrait in a white dress' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260703_014433-XErCEoLfpWVjhyu0myda6jSJZ3ZQcy.jpg', alt: 'Fitness and fashion portrait against a dark background' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/17068563996080-uUZPvuYNIoimA0WTjQwFDSzOIe1yIV.png', alt: 'Nighttime fashion portrait near the Eiffel Tower' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/e20742e02dc5849afd86ec8452ab3f69240c6707-f9N8cFAXpbpdMtqHfsuUgHcWE9jArM.jpg', alt: 'Creator portrait wearing sunglasses' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20251017_011051%20%281%29-8mcIM9NnC96QAZjLJsiSewf90mzN8q.jpg', alt: 'Creator showing a branded bottle' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260530_185937-gOio5jr4lTlOSqOBdLyOlRfbfyCvqX.jpg', alt: 'Black collector-edition graphic hoodie' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260529_160004-U4XqlBQfrWtbgeUohIHKAgvEGEdM7H.jpg', alt: 'Illustrated football trading card for Jermaine Raines' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260613_230331-GTpSoyjZkiDGB2UiRmdTHWcAZ51M1Y.jpg', alt: 'Athletic creator portrait in training gear' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260516_220140-dVqGRPWBKvEu6YA4iI5U4zlWLQZYSY.jpg', alt: 'Creator lifting dumbbells during a workout' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260516_060130-RHZJLwaCc2L8ntjgkZ9PkyjbuUFdJn.jpg', alt: 'Boxing athlete training with gloves' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260516_060455-tYByqC3jBHxlX7KL9FdjScBusfTMLZ.jpg', alt: 'Athlete portrait in blue training gear' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/481ec665245bd69a50e2dbdee6be5bb1afacf7a9-a9OCuntRCkuXSBK0EaVQpWxj1EbqG6.jpg', alt: 'Creator in a red evening dress' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260516_060522-IRzVlaYCX6PAoWYUxFS77UNcHfG4mH.jpg', alt: 'Boxing athlete wearing gloves in a ring' },
  ...SOCIAL_HIGHLIGHTS,
] as const;

const PROMO_MESSAGE = 'Hey, it is DjHotty2fyre. Want more ways to share your highlights? Membership brings expanded video posting, member-only reels, and more ways to join the Championbandwagon community. Every post still follows our community guidelines. Come join the fun.';

const PROMOTIONS = [
  {
    id: 'social-one', minutes: 1, tier: 'Social video access · $25',
    title: 'Your highlights belong here',
    description: 'A $25 option for posting videos on the free social page is planned. Social-only video access is not available yet.',
    image: { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261114_180419-o7tyGrepSBHRdSkq8gofboYjUJYzK9.jpg', alt: 'A woman in a white outfit standing in front of a mirror' },
    audio: '/ad-track-1.mp3', planned: true,
  },
  {
    id: 'social-two', minutes: 3, tier: 'Social video access · $25',
    title: 'Get ready to share your story',
    description: 'The planned $25 social option is for sharing video on the free community page. This access tier is not available yet.',
    image: { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261128_022408-uGg7vu2hKxHOy8MGfRMHqvIhXijQlR.jpg', alt: 'A woman in a patterned dress posing indoors' },
    audio: '/ad-track-2.mp3', planned: true,
  },
  {
    id: 'premium-one', minutes: 6, tier: 'Premium membership · $100',
    title: 'More to watch. More to share.',
    description: 'Explore member-only videos and upload your own videos to the premium feed or the free social page.',
    image: { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261108_020148-L88zs5cpRsOGYyDb9lEASxyn6zCdpD.jpg', alt: 'Champion lettering under blue spotlights' },
    audio: '/ad-track-3.mp3', planned: false,
  },
  {
    id: 'premium-two', minutes: 10, tier: 'Premium membership · $100',
    title: 'Join the Championbandwagon',
    description: 'Discover the members area and share videos with the premium community or everyone on the free social page.',
    image: { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Mythlok-Citlalatonac-New_-aD6OT6O2J6vtTXP1YEIPOkv8MgeN2v.png', alt: 'Golden mythological figure beneath a starry sky' },
    audio: '/ad-track-4.mp3', planned: false,
  },
] as const;

type PromotionId = (typeof PROMOTIONS)[number]['id'] | 'spotlight';

export function SocialMembershipAds() {
  const [queue, setQueue] = useState<PromotionId[]>([]);
  const [imageIndex, setImageIndex] = useState(0);
  const setAudio = useCallback((audio: HTMLAudioElement | null) => {
    if (!audio) return;
    audio.volume = 0.81;
    void audio.play().catch(() => {});
  }, []);
  const activeId = queue[0];
  const promotion = PROMOTIONS.find((item) => item.id === activeId);
  const image = promotion?.image ?? AD_IMAGES[imageIndex];

  useEffect(() => {
    const schedules = [...PROMOTIONS.map(({ id, minutes }) => ({ id, minutes })), { id: 'spotlight' as const, minutes: 2 }];
    const timers = schedules.map(({ id, minutes }) => window.setInterval(() => {
      setQueue((current) => current.includes(id) ? current : [...current, id]);
    }, minutes * 60 * 1000));
    return () => timers.forEach((timer) => window.clearInterval(timer));
  }, []);

  useEffect(() => {
    if (activeId !== 'spotlight') return;
    const timer = window.setInterval(() => setImageIndex((current) => (current + 1) % AD_IMAGES.length), 5000);
    return () => window.clearInterval(timer);
  }, [activeId]);

  useEffect(() => {
    if (activeId !== 'spotlight' || !('speechSynthesis' in window)) return;
    const speech = new SpeechSynthesisUtterance(PROMO_MESSAGE);
    const djVoice = window.speechSynthesis.getVoices().find((voice) => voice.name.toLowerCase().includes('djhotty2fyre'));
    if (djVoice) speech.voice = djVoice;
    speech.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [activeId]);

  const closeAd = () => {
    setImageIndex(0);
    setQueue((current) => current.slice(1));
  };

  return (
    <Dialog open={Boolean(activeId)} onOpenChange={(open) => { if (!open) closeAd(); }}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 overflow-y-auto border-amber-300/60 bg-emerald-950 p-0 text-white sm:max-w-xl">
        <div className="relative aspect-[4/3] max-h-[35dvh] w-full shrink-0 overflow-hidden bg-black">
          <Image key={image.src} src={image.src} alt={image.alt} fill sizes="(max-width: 640px) 100vw, 576px" unoptimized className="object-contain" />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-transparent to-black/10" aria-hidden="true" />
          <p className="absolute bottom-3 left-4 rounded-full border border-white/25 bg-black/60 px-3 py-1 text-xs font-semibold text-white">
            {promotion ? 'Community promotion' : `Community spotlight · ${imageIndex + 1} of ${AD_IMAGES.length}`}
          </p>
        </div>
        <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-7">
          <DialogHeader className="text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">{promotion?.tier ?? 'Championbandwagon membership'}</p>
            <DialogTitle className="mt-2 text-2xl font-bold tracking-tight">{promotion?.title ?? 'More ways to share your highlights'}</DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-6 text-emerald-50/85">{promotion?.description ?? 'Enjoy expanded video posting and member-only reels. All posts remain subject to community guidelines.'}</DialogDescription>
          </DialogHeader>
          {!promotion && <p className="sr-only" aria-live="polite">Spotlight {imageIndex + 1} of {AD_IMAGES.length}: {image.alt}</p>}
          {promotion && (
            <div className="mt-4">
              <p className="mb-2 text-sm text-emerald-50">Promotion audio — press play if it does not start automatically.</p>
              <audio key={promotion.id} ref={setAudio} controls preload="none" src={promotion.audio} className="w-full" aria-label="Promotion audio" />
            </div>
          )}
          {promotion?.planned ? (
            <p className="mt-4 text-sm leading-6 text-amber-100">Coming soon. Please wait until social-only access is available before sending $25 to Cash App $Coffeetownburough. When it is available, you can post that you sent it; the owner will need to verify payment and arrange access.</p>
          ) : (
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="https://cash.app/$Coffeetownburough" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-bold text-emerald-950 transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950">Cash App · $100</a>
              <DialogClose asChild><Button variant="outline" className="min-h-11 rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">Close ad</Button></DialogClose>
            </div>
          )}
          {promotion?.planned && <div className="mt-4"><DialogClose asChild><Button variant="outline" className="min-h-11 rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">Close ad</Button></DialogClose></div>}
          {!promotion?.planned && <p className="mt-3 text-xs leading-5 text-emerald-100/70">After sending payment, contact the owner to arrange access. Cash App payments are not verified automatically.</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
