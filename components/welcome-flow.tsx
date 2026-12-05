'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

const INTRO_IMAGES = [
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260915_021456-xyBxl2bOUYnvvgzCzbb1d7bcbCjCd0.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260920_131225-KB2JJRaXex8MAblEWWnnEUhOrC8uGx.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260919_212226-BRQ0duJgCyig0GSVxejSIm0aqYcGEV.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260924_025731-qMkDEwPn36MWb8AauyqDdR0RZI6b9z.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_btp-championship-belt-big_iGdG7ed3uK-QtwRg62bm09XzGjHn51JgUs5aMoZtq.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260926_023622-nnHtwaBLp2ZdQCU6gMk6NE5mns8sSB.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260919_230321-qLQpG7qAmd52t1vyfpRlWzzVRtVyUT.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261024_235416-K3JkFtN71FjbrHTyX46576nY5OIXTI.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260919_230552-JSDYy2vbr8T18wKahw64gwnLuAix6R.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_magnificimg20260906061325_1l6Sfvxr4r-44GIpO99AeRQl6rypEAatVFWeGl8eV.jpeg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261101_133527-GMT5zafRRuN7SrEQwTKXI9FX2jwMtH.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261101_133541-ZqbYcgQyTiAgB7jhZHtdnJWSZeDMIc.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__these-2-together-side-by-side-watching-planet-eart__82226-yBcajiRTuNDNGwdwixIDt5XhKs2U9I.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot_20261011-203233-KWLeISCKeFFgWRUsz2HxtsdTI76LJg.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot_20261011-203226-cCIov8mpSDC7QM3EBGH8zZETz5kgc9.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261016_212159-gvj4WrPxFr804k91UmpQHZDxv6zZ5C.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__img20260427193718__54868-NiXpkZSsUNTjoCXDb4i4qhylh4SzSR.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__upload-reference__74885-6kErDWWWlBaoFLEivgdLdUHLjA9v1P.jpeg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261016_212659-7B94nE7dlKtfzBsr2zh4pvPDZmEAnU.jpg',
];

const AUDIO_URL = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/the_floaters_-_float_on_-_j-vtg0Dnxx3zeUNkxi7uGWO2VT8lEEba.mp3';
const BILL_IMAGE_URL = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20251025_043548-eKTLbmBfO3tDeHsA9prNy77APXVQJS.jpg';

function PaymentInstructions() {
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const message = new SpeechSynthesisUtterance(
      'Green Friday Jeraniushow ofda. Championbandwagon full platform access is a one-time one hundred dollar payment. Send payment with Cash App to Coffeetownburough. Cash App does not provide a verified payment confirmation, so access is not unlocked automatically. Contact the site owner to arrange access.',
    );
    message.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    message.voice = voices.find((voice) => voice.name.toLowerCase().includes('djhotty2fyre')) ?? null;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(message);

    return () => window.speechSynthesis.cancel();
  }, []);

  return (
    <main className="fixed inset-0 z-[60] flex min-h-[100dvh] flex-col overflow-y-auto bg-emerald-700 text-emerald-950">
      <header className="w-full bg-white px-4 py-4 text-center shadow-sm sm:px-8 sm:py-5">
        <p className="text-lg font-black leading-tight tracking-tight text-emerald-800 sm:text-2xl">Green💚Friday Jeraniushow🏠ofda🌟✨⭐S</p>
      </header>
      <section className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-5 sm:px-7 sm:py-7" aria-labelledby="payment-title">
        <div className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
          <Image src={BILL_IMAGE_URL} alt="Illustration of a one hundred dollar bill" width={992} height={480} unoptimized className="h-auto max-h-52 w-full object-contain sm:max-h-64" />
        </div>
        <div className="mt-5 rounded-2xl bg-white p-5 shadow-xl sm:p-7">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">One-time contribution</p>
          <h1 id="payment-title" className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">$100.00 supports the show</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-700 sm:text-base">A one-time $100 payment supports Green Friday Jeraniushow and provides access to the Championbandwagon platform.</p>
          <a className="mt-5 flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-center text-lg font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2" href="https://cash.app/$Coffeetownburough" target="_blank" rel="noreferrer">Pay $100.00 with Cash App · $Coffeetownburough</a>
          <p className="mt-4 text-sm leading-6 text-zinc-600">Cash App does not provide this site a verified payment confirmation, so access is not unlocked automatically. Contact the site owner after sending payment to arrange access.</p>
        </div>
        <Link href="/owner/login" className="mt-auto inline-flex min-h-11 items-center justify-center self-center rounded-lg border border-white/60 bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700">Owner PIN login</Link>
      </section>
    </main>
  );
}

export function WelcomeFlow() {
  const [stage, setStage] = useState<'intro' | 'payment'>('intro');
  const [imageIndex, setImageIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const finishIntro = useCallback(() => {
    setStage('payment');
    audioRef.current?.pause();
  }, []);

  useEffect(() => {
    if (stage !== 'intro') return;
    const audio = audioRef.current;
    if (audio) {
      audio.volume = 1;
      void audio.play().catch(() => undefined);
    }
    const titleTimeout = window.setTimeout(() => {
      document.getElementById('welcome-title')?.classList.add('opacity-0');
    }, 5000);
    const slideInterval = window.setInterval(() => {
      setImageIndex((current) => {
        if (current >= INTRO_IMAGES.length - 1) {
          window.clearInterval(slideInterval);
          window.setTimeout(finishIntro, 5000);
          return current;
        }
        return current + 1;
      });
    }, 5000);
    return () => {
      window.clearTimeout(titleTimeout);
      window.clearInterval(slideInterval);
    };
  }, [finishIntro, stage]);

  if (stage === 'payment') {
    return <PaymentInstructions />;
  }

  return (
    <main className="fixed inset-0 z-[60] h-[100dvh] w-full overflow-hidden bg-black" aria-label="Championbandwagon title sequence">
      <Image src={INTRO_IMAGES[imageIndex]} alt="Championbandwagon community photo" fill priority unoptimized sizes="100vw" className="object-contain" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/55" aria-hidden="true" />
      <div id="welcome-title" className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center transition-opacity duration-1000">
        <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight text-white drop-shadow-[0_3px_20px_rgba(0,0,0,0.9)] sm:text-5xl md:text-7xl">Welcome to Championbandwagon social media</h1>
      </div>
      <button onClick={finishIntro} className="absolute right-3 top-3 z-10 rounded-full border border-white/50 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:top-5" aria-label="Skip intro and view payment instructions">Skip intro</button>
      <audio ref={audioRef} src={AUDIO_URL} preload="auto" loop />
    </main>
  );
}
