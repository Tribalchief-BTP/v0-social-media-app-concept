'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

export const SOCIAL_HIGHLIGHTS = [
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260707_221241-TDYP9cfPupWpKiIgAJT2caia3fW8V8.jpg', alt: 'Portrait in a bright pink top against a patterned pink backdrop' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260705_213343-IU8NRsTFyzT8MGpC2DPbZZ8gRj17A7.jpg', alt: 'Portrait in a red dress, holding a phone' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260705_213133-AF3eFi83Z4StaGKNlGk3Qxh6srHHE4.jpg', alt: 'Black rabbit-eared silhouette in neon green and pink artwork' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260703_070236-bgdJ2x55k6IRnCnIrVfBjLJz6DOIUB.jpg', alt: 'Dark green armored fantasy figure with a glowing circular halo' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260904_042405-btpr9ZBDpGkijM7ZGJRaiYpUbL0fBK.jpg', alt: 'Mythic figure in green and gold feathered regalia beneath a starry sky' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ee8e3345afbbfe32d4ecedf385d45e9b-X8uSdrBxT2W1fjis4Sbedd4pQrSlEi.jpg', alt: 'Seated portrait wearing a feathered headdress against a dark background' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260703_065200-Kcbwb2FkwZiPRbSCJOgdwelMPz7oK9.jpg', alt: 'Turquoise armored mythic figure standing in a stormy ocean with a glowing globe' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/a0c784fd30709a5620c9b0c7063bd06c-ZZrbt0IQGZWfdnfHbZTgbETtP9SKYd.jpg', alt: 'Green-clad figure beside a forest waterfall' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/aa93ef77714e13f55326d120170d9237-kc0YzSMlnHB9h9aYu9gvI0rlJvWhTe.jpg', alt: 'Close-up portrait with blue and orange feathered headdress and face paint' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260630_021528-5LAIfTRdAsyLNB7Op5A7ruVduCI0UF.jpg', alt: 'Outdoor fashion portrait from behind in a dark top and light jeans' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/34d360f71b7165830ad616a749b57bb2-NrKchJTP0zjidUBq7rXrTVyLbo0dnt.jpg', alt: 'Collage of portraits with a crowned figure in front of a palace' },
  { src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260629_194148-mOp3sTdEN5NfHuxiU1IAezApJLrR7r.jpg', alt: 'Dark luxury sports car displayed indoors' },
] as const;

export function SocialPhotoGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const selectedImage = activeIndex === null ? null : SOCIAL_HIGHLIGHTS[activeIndex];

  function moveImage(direction: number) {
    setActiveIndex((current) => current === null ? null : (current + direction + SOCIAL_HIGHLIGHTS.length) % SOCIAL_HIGHLIGHTS.length);
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8" aria-labelledby="photo-highlights-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Championbandwagon highlights</p>
          <h2 id="photo-highlights-title" className="mt-1 text-2xl font-semibold tracking-tight">Photo gallery</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600">Featured photos and artwork shared for community promotion.</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900">{SOCIAL_HIGHLIGHTS.length} highlights</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {SOCIAL_HIGHLIGHTS.map((image, index) => (
          <figure key={image.src} className="group overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm ring-1 ring-amber-100/60">
            <button type="button" onClick={() => setActiveIndex(index)} aria-label={`View ${image.alt} full screen`} className="relative block aspect-[4/5] w-full overflow-hidden bg-zinc-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-400">
              <Image src={image.src} alt={image.alt} fill unoptimized sizes="(max-width: 640px) 50vw, 33vw" className="object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
            </button>
            <figcaption className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium text-zinc-600 sm:px-4">
              <span>Spotlight photo</span>
              <span aria-label={`Photo ${index + 1} of ${SOCIAL_HIGHLIGHTS.length}`} className="tabular-nums">{String(index + 1).padStart(2, '0')}</span>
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
