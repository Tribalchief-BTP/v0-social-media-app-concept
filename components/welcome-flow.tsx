'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import useSWR from 'swr';
import { IntroOverlays } from '@/components/intro-overlays';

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
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260425_023241-t1IXgrqJGIR0kQ9xb5xV316AgAKKn7.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_img20261028235842_LwDOp6AswO-KokNRCGf7BLsdzVMq7XAxNy3NhnvCD.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_img20261028151048_Sy85Gm9Ub8-rEPVyALGZubJCT3fC5YFbXD0zcFsGb.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_img20261024232555_Xmwaqe8Bfo-b1b6IqAjx8ULvG0WCXrTACbvL9qjyy.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261110_021335-bS2FtOFLF50xqbFShjpiS1Gj5OH4MH.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261109_202938-o4DyXNru0gb1tanQXh8Pw5dSFvhNS1.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_183904-NbXeqJEMFDPtiHQrT7fkrvQgHqiySd.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_182817-d53ZEFTyDCL5tWPUruV2d3KWKN3JZw.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_190218-K0PyaPWBDZav4yCWYMlkYWmsfpovOu.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__him-and-her-togetherside-by-side__69011-BW6TVyDNeqqMGH4ZRLhprFuXTILqeu.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261017_153859-c1ZCtyQ2XkwodzlzW0QZPyRQKSBsnx.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_d927aaf9-3964-4320-8c42-4cb6146a2847-CocIaFnNg1tYkHs0Z2g1KCFV8jqouo.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/be3471fc-a5c9-4557-b251-d8fb2e687631_medium-ClyvPpbjLzty3Sqbw0esnzkPAr7BT2.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261115_005730-LbWmENbPoISdEEf1b8xmAJETMgsy4y.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Mythlok-Citlalatonac-New_-qHlCySCDGgxf70k8ttBGUtDxa0jhFF.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261108_020148-17nXh0xptiBH93QmfyRe3mHdHFZsum.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_d6d4aa8f-e37f-4a5b-b96d-60d850748d71-LE56TNpvD7vKAXMSVMb4BWoKQrQXHi.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261111_180459-5KD9tqAsWLjlnf2awHq88dDKlFxNA3.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261020_160401-h2gqSADUmQgD9x4I3weeqjEHZlS8hD.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261011_004050-1vmwGutgQLhaUzz7IZjE4jN860enYc.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261108_015917-IqKc4UIG6FbEfBiPMQG9efGUsrsTyb.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261115_013745-FWOB2P25KqFlBlCCNSLM7gikb4AAhA.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261116_230427-vw4pKSgXU7SgJBIhxRHN2wPURk3FKd.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_faa7d255-898b-494f-a98b-1528243783e4-F7yxLFbHjYM7YVcthuThkMzfHQrQiB.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261024_221100-NDzlvNc9NtqQo55syZxbIujtrWSXBI.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260906_055718-wrvoiSyMO63HOx4kIcHx9cU5c7ebQP.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/djkmumw_82f18026_bf6f_46ce_b8ad_834df2c4c334.jpg-375w%20%281%29-TXxyeB9SJ6fIx4BANIGj1JeZwHLnsY.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/djkn7yl-9009f961-f578-4120-bc07-179feb2cfa09%20%281%29-sKZBZbRvN2hjES4PdGHYAScie9TSAY.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/img-20251017-232330-AgC6LJa3nRe918qTIiV3U4bl8DrtK8.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260727_140410-8QZlVxEkW3Ni29LUWH9hLZcgUrnE5p.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260805_003723-MdoJCsk1h0GMoREFOMD8W5QwB5NPbk.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GhxzkLAbUAAuQxX-0X0hG87Qc5FfJdbZoZbSGwmrCVbWUV.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260617_195819-eWxzcplqnDn83BjG0p4XffgFPdA3ig.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260725_085723-EvfjKyTTmcRm5yWIUVxqjYAbGPzEQL.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20250226_012954_1745895317-1sN4U4fmlrt6WgwZrREKSmwBE7K3uv.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/HKov1V2a8AAyUZg-ihuKHupE4eRoMywJZ3Pm0JxyEGmBaR.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GQu2vNGbkAA_1um-NVKqL8ghF4Kg9mPaLYwwyqd2UpIAK5.jpg',
];

const AUDIO_URL = '/intro-boosted.mp3';
const INTRO_ANNOUNCEMENT = 'Hi, this is DJ Hotty Two Fyre. Connect with others on our free social media. There is no fee to post your thoughts or share images. To upload videos to social media, send twenty-five dollars through Cash App to cash tag dollar sign Coffeetownburough. For adults over twenty-one, our premium video streaming membership is a one-time payment of one hundred dollars to the same Cash App cash tag, dollar sign Coffeetownburough. Premium lets you upload videos and pictures on both social media and streaming. After sending payment, contact the site owner to arrange access.';
const BILL_IMAGE_URL = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20251025_043548-eKTLbmBfO3tDeHsA9prNy77APXVQJS.jpg';

async function fetchOwnerSession(url: string): Promise<{ isOwner: boolean }> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not check owner access.');
  return response.json();
}

async function fetchMembershipSession(url: string): Promise<{ isMember: boolean }> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not check member access.');
  return response.json();
}

function PaymentInstructions() {
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const message = new SpeechSynthesisUtterance(
      'Green Friday Jeraniushow ofda. Championbandwagon full platform access is a one-time one hundred dollar payment. Send payment with Cash App to dollar sign Coffeetownburough. Cash App does not provide a verified payment confirmation, so access is not unlocked automatically. Contact the site owner to arrange access.',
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
        <div className="mt-auto flex flex-wrap items-center justify-center gap-3">
          <Link href="/social" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/70 bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700">Social Media page</Link>
          <Link href="/owner/login" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/60 bg-white px-5 py-2.5 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700">Owner PIN login</Link>
        </div>
      </section>
    </main>
  );
}

export function WelcomeFlow() {
  const { data: ownerSession, isLoading: isCheckingOwnerSession } = useSWR('/api/owner/session', fetchOwnerSession, {
    revalidateOnFocus: false,
  });
  const { data: membershipSession, isLoading: isCheckingMembershipSession } = useSWR('/api/membership/access', fetchMembershipSession, {
    revalidateOnFocus: false,
  });
  const [stage, setStage] = useState<'intro' | 'payment'>('intro');
  const [imageIndex, setImageIndex] = useState(0);
  const [titleFaded, setTitleFaded] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const introUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const canShowIntro = !isCheckingOwnerSession && !isCheckingMembershipSession && !ownerSession?.isOwner && !membershipSession?.isMember;

  const playAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    void audio.play().then(() => setAudioBlocked(false)).catch(() => setAudioBlocked(true));
  }, []);

  const speakIntro = useCallback(() => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const message = new SpeechSynthesisUtterance(INTRO_ANNOUNCEMENT);
    const voices = window.speechSynthesis.getVoices();
    message.voice = voices.find((voice) => voice.name.toLowerCase().includes('djhotty2fyre')) ?? voices.find((voice) => voice.lang.toLowerCase().startsWith('en')) ?? null;
    message.volume = 1;
    message.onstart = () => {
      if (audioRef.current) audioRef.current.volume = 0.15;
    };
    message.onend = message.onerror = () => {
      if (audioRef.current) audioRef.current.volume = 1;
    };
    introUtteranceRef.current = message;
    window.speechSynthesis.speak(message);
  }, []);

  const finishIntro = useCallback(() => {
    setStage('payment');
    audioRef.current?.pause();
  }, []);

  useEffect(() => {
    if (stage !== 'intro' || !canShowIntro) return;
    const audio = audioRef.current;
    if (audio) {
      audio.volume = 1;
      playAudio();
    }
    const titleTimeout = window.setTimeout(() => {
      document.getElementById('welcome-title')?.classList.add('opacity-0');
    }, 5000);
    const announcementTimeout = window.setTimeout(() => {
      setTitleFaded(true);
      speakIntro();
    }, 6000);
    const slideInterval = window.setInterval(() => {
      setImageIndex((current) => (current + 1) % INTRO_IMAGES.length);
    }, 5000);
    return () => {
      window.clearTimeout(titleTimeout);
      window.clearTimeout(announcementTimeout);
      window.clearInterval(slideInterval);
      audio?.pause();
      if ('speechSynthesis' in window && introUtteranceRef.current) {
        window.speechSynthesis.cancel();
        introUtteranceRef.current = null;
      }
    };
  }, [canShowIntro, playAudio, speakIntro, stage]);

  if (isCheckingOwnerSession || isCheckingMembershipSession) {
    return <div className="fixed inset-0 z-[60] bg-black" aria-hidden="true" />;
  }

  if (ownerSession?.isOwner || membershipSession?.isMember) return null;

  if (stage === 'payment') {
    return <PaymentInstructions />;
  }

  return (
    <main className="fixed inset-0 z-[60] h-[100dvh] w-full overflow-hidden bg-black" aria-label="Championbandwagon title sequence">
      <Image src={INTRO_IMAGES[imageIndex]} alt="Championbandwagon community photo" fill priority unoptimized sizes="100vw" className="object-contain" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/55" aria-hidden="true" />
      <IntroOverlays />
      <div id="welcome-title" className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center transition-opacity duration-1000">
        <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight text-white drop-shadow-[0_3px_20px_rgba(0,0,0,0.9)] sm:text-5xl md:text-7xl">Welcome to Championbandwagon social media</h1>
      </div>
      <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5 sm:left-5 sm:top-5">
        <Link href="/membership" className="rounded-full border border-amber-300/70 bg-black/65 px-3 py-2 text-xs font-semibold text-amber-100 shadow-lg backdrop-blur-sm transition hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200">Membership login · pincode</Link>
        <Link href="/owner/login" className="rounded-full border border-white/40 bg-black/55 px-3 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-sm transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Owner PIN login</Link>
      </div>
      <Link href="/social" className="absolute right-3 top-3 z-10 rounded-full border border-white/50 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:top-5">Social Media page</Link>
      {(titleFaded || audioBlocked) && (
        <section className="absolute inset-x-3 bottom-3 z-10 mx-auto max-w-2xl rounded-xl bg-black/85 p-4 text-white shadow-lg sm:bottom-5 sm:p-5" aria-label="Intro announcement">
          {titleFaded && (
            <p className="text-sm leading-6">
              Connect on our free social media: post thoughts and share images at no cost. Social media video uploads are $25 via Cash App <strong>$Coffeetownburough</strong>. For adults over 21, premium streaming is a one-time $100 payment to the same Cash App and allows video and picture uploads on both social media and streaming. Contact the site owner after payment to arrange access.
            </p>
          )}
          <button type="button" onClick={() => { playAudio(); if (titleFaded) speakIntro(); }} className="mt-3 min-h-11 rounded-lg border border-white/70 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            {audioBlocked ? 'Play intro audio' : 'Replay announcement'}
          </button>
        </section>
      )}
      <audio ref={audioRef} src={AUDIO_URL} preload="auto" onEnded={finishIntro} />
    </main>
  );
}
