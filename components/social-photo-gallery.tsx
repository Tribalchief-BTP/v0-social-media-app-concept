'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

export const SOCIAL_HIGHLIGHTS = [
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261121_182527-1q48vKMMyxnKuDdsVl1IIoNBAaq8ki.jpg', alt: 'Woman posing on a pink exercise ball in a bright dining room' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261119_183152-o872VAnGV9KFCzW8kJGyizweogrPSZ.jpg', alt: 'Illustrated Vice City sunset scene inspired by a video game' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261120_192114-Z6anEIRO3FirJFW0xFzZ8iMAJbOyEA.jpg', alt: 'Dark teal fantasy game concept artwork with a moonlit circular stone portal' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261119_043541-YCmxoV2ObKwagLeMrw7W9GkwpEkoy0.jpg', alt: 'Woman in a pink outfit beside a matching pink vehicle' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261119_043440-uPST5EdKpfPBTJ1hu45ZsbaEnQCQmY.jpg', alt: 'Monochrome mythic Aztec-inspired illustration with a stone calendar and figures' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261106_141511-bvfnb6CPzt75y7zsHdjMLezuP8GacK.jpg', alt: 'Portrait in a black top and white shirt seated in a bedroom' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261116_231053-E3JkKqeRglL1gXP91bPnbzOhVDwPH0.jpg', alt: 'Woman in an orange two-piece outfit seated on a bed' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261117_195945-VqM3oMOPPztkTHLzNAoxqnoJbsERTa.jpg', alt: 'Woman exercising on a pink stability ball' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261116_231314-jCQOoOjISmtu8APqsGpNhMAxuki7a8.jpg', alt: 'Wrestling champion holding a championship belt in the ring' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_174508-z1RSl0TIkILNeGXTrOQHNnkTqskatc.jpg', alt: 'Close-up portrait of a blonde woman indoors' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261104_010236-9NH7H1UH9yoIUtnIYOwiKHU9URX4rU.jpg', alt: 'News-style graphic featuring Keisha Lance Bottoms with a headline about an election' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261104_020145-I2XP110jTefjrEtjwOZHdWMYcASE2F.jpg', alt: 'News-style graphic featuring Deb Haaland with an election headline' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261104_164537-yBeIT0i3YAB9bOKxevjBWY5OKnVlgE.jpg', alt: 'Dark purple Tribal Chief promotional banner for Jermaine Raines' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261105_015632-MtDPW7IJTAY2eublzbifLG6dMvAgig.jpg', alt: 'Playboy-style fashion magazine cover featuring a model in a black outfit' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261105_023751-qlPm1JbZ67ushZSqqEpk73yitVbi0N.jpg', alt: 'Green Lantern-inspired superhero artwork with glowing green energy' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261026_233547-yaaXtO6THkLDt4wECX2zPbEzZSVVGq.jpg', alt: 'Woman in a light blue workout outfit at a gym' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261101_165608-ZtfNitslKWKimDE1TtCJWZUplDH3dR.jpg', alt: 'Athlete stretching in a blue outfit in a gym mirror' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261031_184234-uqrjSDY5JygmPWgSnPH1RtcgjUdrSP.jpg', alt: 'Close-up portrait with white flower accents' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/XRecorder_20261101_05-qLRVoKyBhG0wXWhkkJQg3g2dvdnloX.jpg', alt: 'Mobile image search results displayed in a three-column photo grid' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261030_162908-0rx1EVtamS4dYsmh1WViTCCfE3ZGsl.jpg', alt: 'Close-up portrait of a smiling blonde woman with red nails' },
] as const;

export function SocialPhotoGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const selectedImage = activeIndex === null ? null : SOCIAL_HIGHLIGHTS[activeIndex];

  function moveImage(direction: number) {
    setActiveIndex((current) => current === null ? null : (current + direction + SOCIAL_HIGHLIGHTS.length) % SOCIAL_HIGHLIGHTS.length);
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 sm:px-8" aria-labelledby="photo-highlights-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-amber-300/50 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 p-5 text-white shadow-lg shadow-amber-950/10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Championbandwagon highlights</p>
          <h2 id="photo-highlights-title" className="mt-1 text-2xl font-semibold tracking-tight">Photo gallery</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-300">Featured photos and artwork shared for community promotion.</p>
        </div>
        <span className="rounded-full border border-amber-300/40 bg-zinc-700 px-3 py-1.5 text-xs font-semibold text-amber-100">{SOCIAL_HIGHLIGHTS.length} highlights</span>
      </div>
      <div className="mx-auto grid max-w-xl grid-cols-1 gap-5">
        {SOCIAL_HIGHLIGHTS.map((image, index) => (
          <figure key={image.src} className="group overflow-hidden rounded-2xl border border-amber-300/60 bg-zinc-900 shadow-lg shadow-zinc-950/20 ring-1 ring-zinc-400/30">
            <button type="button" onClick={() => setActiveIndex(index)} aria-label={`View ${image.alt} full screen`} className="relative block aspect-[9/16] w-full overflow-hidden bg-zinc-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-400">
              <Image src={image.src} alt={image.alt} fill unoptimized sizes="(max-width: 640px) 100vw, 560px" className="object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
            </button>
            <figcaption className="flex items-start justify-between gap-3 border-t border-zinc-700 px-3 py-3 sm:px-4">
              <span className="bg-gradient-to-r from-yellow-100 via-amber-300 to-yellow-100 bg-clip-text text-sm font-semibold leading-6 text-transparent">
                {image.alt}
              </span>
              <span aria-label={`Photo ${index + 1} of ${SOCIAL_HIGHLIGHTS.length}`} className="shrink-0 pt-0.5 text-xs font-medium tabular-nums text-amber-100/80">{String(index + 1).padStart(2, '0')}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <Dialog open={activeIndex !== null} onOpenChange={(open) => { if (!open) setActiveIndex(null); }}>
        <DialogContent className="fixed inset-0 left-0 top-0 z-50 flex h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 flex-col items-center justify-center gap-0 overflow-hidden rounded-none border-0 bg-black/95 p-3 text-white sm:rounded-none">
          <DialogTitle className="sr-only">{selectedImage?.alt ?? 'Photo viewer'}</DialogTitle>
          {selectedImage && (
            <>
              <div className="absolute right-4 top-4 z-10 flex items-center gap-3 rounded-full border border-amber-200/60 bg-black/70 px-3 py-2 text-xs text-white">
                <span>{(activeIndex ?? 0) + 1} / {SOCIAL_HIGHLIGHTS.length}</span>
                <button type="button" onClick={() => setActiveIndex(null)} aria-label="Close photo viewer" className="rounded-full p-1 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"><X className="size-5" /></button>
              </div>
              <button type="button" onClick={() => moveImage(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/30 bg-black/65 p-3 text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:left-6"><ChevronLeft className="size-6" /></button>
              <Image src={selectedImage.src} alt={selectedImage.alt} fill unoptimized sizes="100vw" className="!static max-h-[calc(100dvh-2rem)] w-auto max-w-[calc(100vw-2rem)] object-contain" />
              <button type="button" onClick={() => moveImage(1)} aria-label="Next photo" className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/30 bg-black/65 p-3 text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:right-6"><ChevronRight className="size-6" /></button>
              <p className="absolute bottom-4 left-1/2 max-w-[80vw] -translate-x-1/2 rounded-full border border-amber-200/50 bg-black/75 px-4 py-2 text-center text-sm text-white">{selectedImage.alt}</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
