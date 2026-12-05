'use client';

import { useEffect, useState } from 'react';

const OVERLAYS = [
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_b1f11b6b-83d9-45d1-9316-bada594f379f-jMgAc00g7V0V64rIyTtWK5SQRYa6Lu.gif',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_f694837d-1cea-4bf0-bc1d-65ea1ec65adb-3LzcLbjXW6vvHViifTA85QjCveYiEt.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_9d998dd6-5ae6-4397-a8a1-c65367a6f84d.gif-sM1WHUDySy08Dlz1LrNfkodWEUcJ4c.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/giphy-143.gif-CW2Vjch5xTLXHaMYAdC5bw6MBSWMHW.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_c029499d-bc62-422f-bd2d-5d7305a42bb5.gif-aoM4Ri2ZRWhwilM9Od0BbglecuMJxk.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_fb53e439-7fb4-494f-a554-3c530934fe36-VxnG9wSl2LHcT0jPEC6bx2p78SYEnh.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_6d995c4c-d851-4dd8-914e-b73e67066813-1AfPdOXdNBLgIRUgrBHz8zRpyMoQnJ.gif',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/a6247031b3a944e8a91b064d62989453-yss88p4aUeRR24MFxtvdbvNrJoCSMT.gif',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/02a62955803d4318b6960bbdc36999c9-BRSGyCBGLlhckQCgIQCEAcepjjEMQ4.gif',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9f0619dbf17542ce8a76eb4327c4d4ff-Hed9KnEe7hf60BvAC6DyP77mKNZca7.gif',
];

export function IntroOverlays() {
  const [overlay, setOverlay] = useState<number | null>(null);

  useEffect(() => {
    let lastIndex = -1;
    let hideTimeout: number | undefined;
    const interval = window.setInterval(() => {
      const choice = Math.floor(Math.random() * (OVERLAYS.length - 1));
      lastIndex = lastIndex === -1 ? Math.floor(Math.random() * OVERLAYS.length) : choice >= lastIndex ? choice + 1 : choice;
      setOverlay(lastIndex);
      hideTimeout = window.setTimeout(() => setOverlay(null), 5000);
    }, 10000);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(hideTimeout);
    };
  }, []);

  if (overlay === null) return null;

  return (
    <div className="intro-popup pointer-events-none absolute inset-x-0 top-[18%] z-[1] flex justify-center" aria-hidden="true" data-intro-overlay>
      {/* These decorative images include animated GIFs and WebP files. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={OVERLAYS[overlay]} alt="" className="max-h-[30dvh] max-w-[55vw] rounded-lg object-contain opacity-90 shadow-2xl" />
    </div>
  );
}
