import Image from 'next/image';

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
          <figure key={image.src} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="relative aspect-[4/5] overflow-hidden bg-zinc-100">
              <Image src={image.src} alt={image.alt} fill unoptimized sizes="(max-width: 640px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </div>
            <figcaption className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium text-zinc-600 sm:px-4">
              <span>Spotlight photo</span>
              <span aria-label={`Photo ${index + 1} of ${SOCIAL_HIGHLIGHTS.length}`} className="tabular-nums">{String(index + 1).padStart(2, '0')}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
