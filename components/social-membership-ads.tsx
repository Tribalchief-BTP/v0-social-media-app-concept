'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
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

export function SocialMembershipAds() {
  const [open, setOpen] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => {
      setImageIndex(0);
      setOpen(true);
    }, 2 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => {
      setImageIndex((current) => (current + 1) % AD_IMAGES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [open]);

  useEffect(() => {
    if (!open || !('speechSynthesis' in window)) return;
    const speech = new SpeechSynthesisUtterance(PROMO_MESSAGE);
    const djVoice = window.speechSynthesis.getVoices().find((voice) => voice.name.toLowerCase().includes('djhotty2fyre'));
    if (djVoice) speech.voice = djVoice;
    speech.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto border-amber-300/60 bg-emerald-950 p-0 text-white sm:max-w-xl">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
          <Image
            key={AD_IMAGES[imageIndex].src}
            src={AD_IMAGES[imageIndex].src}
            alt={AD_IMAGES[imageIndex].alt}
            fill
            sizes="(max-width: 640px) 100vw, 576px"
            unoptimized
            className="object-contain"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-transparent to-black/10" aria-hidden="true" />
          <p className="absolute bottom-3 left-4 rounded-full border border-white/25 bg-black/60 px-3 py-1 text-xs font-semibold text-white">
            Community spotlight · {imageIndex + 1} of {AD_IMAGES.length}
          </p>
        </div>
        <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-7">
          <DialogHeader className="text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Championbandwagon membership</p>
            <DialogTitle className="mt-2 text-2xl font-bold tracking-tight">More ways to share your highlights</DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-6 text-emerald-50/85">
              Enjoy expanded video posting and member-only reels. All posts remain subject to community guidelines.
            </DialogDescription>
          </DialogHeader>
          <p className="sr-only" aria-live="polite">Spotlight {imageIndex + 1} of {AD_IMAGES.length}: {AD_IMAGES[imageIndex].alt}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="https://cash.app/$Coffeetownburough" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full bg-amber-300 px-5 text-sm font-bold text-emerald-950 transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950">Explore membership · $100</a>
            <DialogClose asChild>
              <Button variant="outline" className="min-h-11 rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white">Close ad</Button>
            </DialogClose>
          </div>
          <p className="mt-3 text-xs leading-5 text-emerald-100/70">This community spotlight appears every 2 minutes. Ads rotate every 5 seconds while open. Voice playback uses your device&apos;s available speech voice.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
