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
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_36571880-b3e5-49b4-a9a0-1c9abcf5ac6e-K9m9d80cJGXm8bGGWj1gQN3xJyYfMP.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_fb53e439-7fb4-494f-a554-3c530934fe36-IdVrv0hShr6nTUKAGtJph11l5UWGzw.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/42f329dd213c2990ce0a9d588cf8c330-LfuwamGgDoi2EBPxTCjtA9fDhwmksL.gif',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_8539a580-28ac-48c4-bb5d-f99eae398e3f-NIWRO3jgXA2wvFwIvvsIKWAh0gq2cN.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_f8e78f03-25a0-4177-92ac-19b5b9162779-7hq2NZLPusmeMCnW0U80NU9PAlwQt9.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_23a7c451-4082-412b-a7ad-f7d71c651f2c-OO7p0WWrOGibf850tprCQcsJNIMeoX.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1cbea5f8-42c3-41bd-b203-fe1202bd1600-Y6TwfaRroOHfLMLss1goVCXHEAKqhL.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0e1f7010-82c3-432e-9fe9-78281d6478a7.gif-6DcyKqC30EU8qcScwnwqWSSBuegMqd.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_79a327f7-13c8-43ff-ba36-df31d56470e5-rG6kKyilCFcJH8yqktr83NLymOR1jh.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_faebab37-e30e-47ce-a319-c0299fc2c074-whgV6jnsxJ3A1AvQ2ga5Qh9PkjdhDo.jpg',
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
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true" data-intro-overlay>
      {/* These decorative images include animated GIFs and WebP files. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={OVERLAYS[overlay]} alt="" className="intro-popup h-full w-full object-cover opacity-80" />
    </div>
  );
}
