import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { hasMembershipSession, MEMBERSHIP_SESSION_COOKIE } from '@/lib/membership-session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Membership Payment | Championbandwagon',
  description: 'Championbandwagon membership payment details and community highlights.',
};

const gallery = [
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261109_205639-0KlMk82duVczS86w2dAo4suJgbprlw.jpg',
    alt: 'A man in a hooded jacket and a woman stand together on a city street with a decorated keepsake.',
    className: 'col-span-2 row-span-2 min-h-[220px] sm:min-h-[280px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261110_004603-PFhkw0MuBBimmsIsVYhqG8MvekVKrg.jpg',
    alt: 'A crowned pair in black and gold outfits pose with a championship belt in a glass high-rise.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_183904-zUHkInu9JIXNVliD48fWsSffNz1PGw.jpg',
    alt: 'A couple in a city setting, with the woman in a gold top and the man in a hooded jacket.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261110_011038-Wgq82TwtmWEnpN0VXNzDuDeS2MyTX9.jpg',
    alt: 'A man and woman in dark outfits pose against a dramatic city skyline with a decorated disc.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_182817-Bqsim35CppzXKeXzHMkKvlbOrbGTaA.jpg',
    alt: 'A man in a hooded jacket holds a decorative disc on a city sidewalk.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261119_021240-W3cSGAGMLwxPad6HCYx1MNTqYDSMKp.jpg',
    alt: 'A crowned woman and a man in black and gold walk together on a city street.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__upload-reference__74885-ZTB1Gi3VsFp9bjIfzTD2m9EK1aOq7R.jpeg',
    alt: 'An ornate championship belt displayed in a glass case.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__img20260427193718__54868-QLkn5s1JIhOyKfWfynI2yYrKuSLOsk.jpg',
    alt: 'A world championship belt displayed in a glass cabinet.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
  {
    src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_img20261028151048_Sy85Gm9Ub8-BCRZS7Fn3fD3auEdDR0AqNytEj6s9T.jpg',
    alt: 'A vertical social video screenshot featuring a green-and-gold championship belt.',
    className: 'min-h-[105px] sm:min-h-[135px]',
  },
];

export default async function MembershipPaymentPage() {
  const cookieStore = await cookies();
  if (!hasMembershipSession(cookieStore.get(MEMBERSHIP_SESSION_COOKIE)?.value)) {
    redirect('/membership');
  }

  return (
    <main className="min-h-[100dvh] bg-[#071b14] text-white">
      <header className="border-b border-amber-300/20 bg-[#0b2c20]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-amber-300 sm:text-xs">Championbandwagon</p>
            <h1 className="mt-1 text-lg font-black tracking-tight sm:text-2xl">Membership payment</h1>
          </div>
          <Link href="/" className="inline-flex min-h-10 items-center rounded-full bg-amber-300 px-4 text-xs font-bold text-[#152218] transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 sm:text-sm">Open member videos</Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
        <section aria-labelledby="membership-gallery-title">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">A look at the community</p>
              <h2 id="membership-gallery-title" className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">Built around the bandwagon</h2>
            </div>
            <span className="hidden rounded-full border border-amber-300/30 px-3 py-1 text-xs font-semibold text-amber-100 sm:inline-flex">Members area</span>
          </div>

          <div className="grid auto-rows-[90px] grid-cols-2 gap-2 sm:auto-rows-[125px] sm:gap-3 md:grid-cols-4">
            {gallery.map((image, index) => (
              <div key={image.src} className={`relative overflow-hidden rounded-xl border border-amber-200/25 bg-[#123829] shadow-lg ${image.className}`}>
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  priority={index < 4}
                  sizes={index === 0 ? '(max-width: 640px) 100vw, 50vw' : '(max-width: 640px) 50vw, 25vw'}
                  unoptimized
                  className="object-cover transition duration-500 hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>

        <section className="mt-7 grid gap-5 rounded-2xl border border-amber-300/35 bg-gradient-to-br from-[#123d2b] to-[#0d2a1f] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.3)] sm:mt-9 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8" aria-labelledby="payment-title">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">One-time contribution</p>
            <h2 id="payment-title" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">$100.00 supports the show</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/75">A one-time $100 payment supports Green Friday Jeraniushow and provides access to the Championbandwagon platform.</p>
          </div>
          <a
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 px-5 py-3 text-center text-sm font-black text-[#152218] shadow-lg transition hover:from-amber-200 hover:to-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#123d2b] sm:min-w-64"
            href="https://cash.app/$Coffeetownburough"
            target="_blank"
            rel="noreferrer"
          >
            Pay with Cash App · $Coffeetownburough
          </a>
        </section>
        <p className="mt-4 text-center text-xs leading-5 text-emerald-100/60">Cash App does not provide this site a verified payment confirmation, so access is not unlocked automatically. Contact the site owner after sending payment to arrange access.</p>
      </div>
    </main>
  );
}
