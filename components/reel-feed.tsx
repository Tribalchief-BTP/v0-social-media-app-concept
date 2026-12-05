'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';

interface Post {
  id: string;
  storage_url: string;
  content_type: 'image' | 'video';
  uploaded_at: string;
}

const SAMPLE_POSTS: Post[] = [
  { id: '1',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231607-jHzJb8C8SppjkHwgvjNOdfni6CstTy.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '2',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_232314-OVYOMjLsB4uSoScsvsXInANALTg3gR.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '3',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_232214-tsK3DammC586pJ1Fyfou39SyCTDh8p.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '4',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_114038-NFROhmIspyRrb2nikgQmmOER6LWAfz.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '5',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_220328-fvR5jw3Rr0Wk4z9XFJBECtTe2IBE7r.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '6',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_220411-rPtF7p79cVqYFdsyyn7Xb12cAynHHG.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '7',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_181034-U2V7HFPZOmcPI1g2htC1V8Nzg0w6NH.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '8',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_181303-I40I8ANbC3dJtP3aV5it9bAVYfIwuV.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '9',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_154237-0dQBhRAxueY8DUJ6C3ohYchq89NSFt.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '10', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_113814-QzUxEBYsDe1IEcEhIqrLbw6YwUyPOs.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '11', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_092914-jDZTBWveGXwvNxGDI7gzOjqqYbQfsM.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '12', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231524-BQ5R0p1uvMismPkM7TITryfdfQIh1G.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '13', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_092855-PxBD6Yy1Bi4vCWrXxES21Cwz9yWACv.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '14', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_113941-G36q0vqKMonXGhrewJFX3g48BKc1LE.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '15', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231954-9oKj9l6NAvzYBuXexvob2tb7q3Abw4.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '16', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_154319-fgU2hRnk9A6HgS2wssfyIbt1k1FWqg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '17', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_181428-CLLZAdPpiHKR4Wj7ZO2Zpo7RT3RLOq.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '18', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231721-8Ioi2GoqK8fMg41c6zyqO52XdJeAAB.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '19', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260405_162713-VeKrNkeygiWtbNtVOyIfGyONHNtdTr.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '20', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260318_011317-lKZIKzkEKE6cQrSwo7YAPsXWroVl5C.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '21', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_120634-jEEUngrDTrwrU6IfGexQsKhpXpam33.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '22', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260318_011306-QTLYjLvD13GEUGSVSNs4ZH2EgidS12.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '23', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260327_151114-JaHjc5jk2wOU5O78QCy1NpIl604DWt.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '24', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260327_151438-VP7mTAlHJLNfnukb066ux6k5I12WWG.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '25', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/51LuYMkf2UkrmyTt-eyg1tWV8HugYK2KjtQHrIB1D8qhPVQ.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '26', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/k26PIQl_9LOb6Tgt%20%281%29-IFSyIcmQIBnHwD3kbkKmXAcHuFfqY0.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '27', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GcHxMqHXcAA0Mhh-k1mGiivtVULgx2bSBWB2kUhV8VcJvV.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '28', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_120604-6RQtMfg8LUoi5MbPtE2E4Qao6E5hfY.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '29', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_200501-PPee4R4eZe3EuEfUbyavHPK71ERxNT.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '30', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/muLoIHWeA_aexAPV-oy3uFGXmsgy9plZKcrFETiVoO8rsAH.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '31', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260318_011157-7xtmMZQVirkkeZFpHdHcBPHWMR5oIh.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '32', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_025351-Uk57MtpgSejTe0eDLZRNhj2pvjxk61.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '33', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_025249-P5CQWHs4mOqBEn0iQ5B7jsb4JlU3Df.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '34', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GcHxMqGXsAEGy9t-ZgYFFa61cMFXPfkEHDUQYW1uKu6BUg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '35', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_200521-sTiidVhyHUXP0QGKRvFxNga8B7FUIB.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '36', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_025320-Xx4tnjrR17iejOInTuLQLVNSM58n2E.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '37', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_120332-g5iZugjxsSzRDjnbcCWnCH2obFr7Lj.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '38', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9444717_29092262_by_xdaface_dhfvik3-414w-xVSQulAeNAUHGTDMxXxhrJqWkkmCI2.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '39', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_142341-oQiMaopXqs2nviqTmFQMPbns6ZGZQG.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '40', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031040-sj4QqsNEMcDnjIWHZScHlE15jCrzOo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '41', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik_her-topless-no-shirt-or-bra-naked-online-onlyfans-playing-inside-her-pussy._0001%20%282%29-Co9j0Gm9ugtYSYOMUjONicyM7qYii4.jpeg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '42', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031234-typhBMiJs8NM9BZUmHXBzGXHCokKQF.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '43', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031530-JuIuOMiJ4w2BWV931gcMYY2myMKmo4.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '44', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030726-lCGd0J89CpodDvBUKQbWjwINeDN4Sl.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '45', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031623-uJBxq5V9EalcZqmUAHChUCDnbruhlv.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '46', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_000422-iLxpQO8mQ9NDylN3lBqeh3aVzhBdhw.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '47', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030856-19rLnSGPNaBPjh0Rq8D0UaDbTGqPKs.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '48', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_205541-gOJ6MatIH4cZWfLdSKT1CLfdZPGIQW.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '49', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030838-y0cduVzsKeNG9W9UefAqZ01j9CuGeq.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '50', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik_her-topless-no-bra-wearing-green-thongs-smiling-by-the-door-at-this-light-skin-black-and-native-man-in-these-pictures._0001%20%281%29-vO0rYQx1HFqd7lpPhF4EddJs38CyLD.jpeg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '51', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_205753-wiRd7XnUpsR37xrgbVp17gvRrP5w0s.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '52', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_000133-xmgPpi5HwxPChol6owgEle3EYcYjaP.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '53', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_230910-LF3Ia6jZV55vJc7qpdEWZ2REVthR4Q.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '54', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_160241-Z0yJw32250NsKq5Ea05HlWYwYTkive.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '55', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_011734-OiQX2AnVBwIHWhh9yhZBFAYutzTlpN.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '56', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik_her-topless-no-shirt-or-bra-naked-online-onlyfans-playing-inside-her-pussy._0001%20%281%29-WKXo77Z5YfYePepXQPIHaXRDCvYQLT.jpeg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '57', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_230959-ekyDRe7IsV2s9yHTWEyb598DG8PJnk.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '58', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030513-RTJBk28pP1eG5f0mGu7yrpQqbVQTXO.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  // Batch from 3 messages ago (submitted before last batch)
  { id: '59', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260430_191753-b0l02i7ROjL3lSKTmYrc3xrUkKqGPT.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '60', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/sophie-rain-age-5-bAhk8zC8Uk5u5mMpsLGH7fXniinWLH.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '61', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_202337-MvxeuI2RIuVcdWNHZIXgbjXrqUTpHF.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '62', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/a6b9e060f830fa932fda07606f62e08d-Wv8qL5ZZmfln4TAdu602Ewn3xAB7ED.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '63', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Gq7dESJXEAAeq-Y-uW9R9LcGBQBIiEpkUlWd5iG1hDOpf2.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '64', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/F-_G6cgWEAA2woP-zCL9PzbhUBveyYIy2VriQ1IkzKXmjh.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '65', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GIqvOZEWQAAGBv7-pW090CsGjo384Hj5v0qBgYpQ9TqyxR.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '66', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/untitled_by_sophierain100_dkuq6wm-414w-74PaTfMQwu6h4Neze05pS5cD7qZBTj.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '67', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_235335-QvtdRWA4SVEPZeGCFbYHusiejwVFIo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '68', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_233523-Ppmh73NKRfC16EvqKoxupbfQSBakNi.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '69', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260504_052223-2mW3RYOLDhgaIZ8N431xTIHejAJa8B.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '70', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dkv0lcy-432169d5-dc7a-44f1-b329-d7aa28677150-E7LhHjiDpPqK2WBX0I93PLO141QQgy.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '71', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260502_173501-Q3NMioAC0jVZs6rT53aYUOnGb7ZROa.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '72', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260504_053151-CznW27Nww2V2MwAfi24IHaRcX3ToJi.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '73', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/untitled_by_sophierain100_dkuq6wm-414w-VeDv65ZBrmH0Lfa8Zj4dMLpHZ2nGtS.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '74', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dk5y5v6-d2fe9252-6e8e-46f7-8008-f8fc603925b3-56jkMhWrRzD1Bz47lA0DBdCauzRoH7.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '75', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260429_221314-o8h5NS9Y91yISeeIjr4a165nv7TUCX.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  // Batch from 2 messages ago
  { id: '76', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_235533-O13visxIkYkpOPKJ5EmG1ZEB1q8jAm.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '77', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_170832-45MdtYv0YSIYBbO4mjY6pHx4NESx2o.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '78', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_200536-NCCiZUJEzzSTf0Nzcni4Sx8eUZ91xi.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '79', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260429_223218-cekMEvwFL2mxJbVjqsMCczBBcnxmK4.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '80', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260429_223218-zj08UJ5XlUU8urvb5IvjXVXYg4BG7Z.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '81', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260430_184848-FbAxRaAeMEZ9NFhjKk2cLgTreFeSUN.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '82', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_202337-wKuOYlmVu8aEq3ZFDMBzbLWdhIYqyo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '83', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_001355-x7Tyd5FUHCxkKVfiJkmK1mTlAXpZRM.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '84', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_001252-Ywt0RqQGTzw1O1vUHn7PL9810PQg6j.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '85', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260430_184925-CZYtdxgD9CQn9kKfPOL3hjTtGXnLRi.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '86', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_150314-WnRbZLoCsl3DzjeBeCbMPzmlH5qch5.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '87', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260429_222922-aV8qspGd2cttB85v5lJ3Uj9AxkRci9.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '88', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_235335-AmA5yz3h9e52dNu5VVHCtakNJ7AtOQ.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '89', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_235930-w4dEj6l2Wpi4bfzav8FLg1VkfBT3rF.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '90', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_201011-niYOvepTTg5IoL92q6O0IwL2YF3wUg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '91', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_170858-d081pRW3HPWGxrJAuJqqEUXtUXDgub.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '92', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_170944-eV9nwmBIL9jlhAPWSOxV77eoK6NzlH.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '93', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260430_192731-B8ISlokqDUFka0lz56YR2zj9Vhum3b.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '94', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_171122-xgqCOxU6KG9hjkTruSEtVZyo9quN1v.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '95', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_171041-Pr5Cc6Waas9E1HWPiRWSqZc46NBk2e.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  // Latest batch (this message)
  { id: '96',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260423_013030-xEGUhrPkCZfMJMxHF4csnKsf7CJ3p9.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '97',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260423_012910-xxnGt29TsWOkVsQS2fLQux9Kyxwuzf.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '98',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260418_171636-ouAjCgZYgfGt3xewBbQr3SE1dRINiN.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '99',  storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260417_180608-RyOKqolSv3vNqE3hLnS5t2QRyJXJTk.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '100', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260417_194215-8tAuaJBMGf1smj4wkoprkhy0xua3Rg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '101', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260421_045032-rk89WSI3FESi0nu3ciQLo16YzJShH0.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '102', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260421_051415-lsS8k41xDRtTjjrLif4YUhqZKIweDD.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '103', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260423_012750-x5xdNynP7ySLJnX2Ufk4PT41LPGy5P.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '104', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260418_231046-LSBJDPwyDSwjU6Iy9H9fCO6DQcEaVg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '105', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260421_043120-LihYvpDybcfKo6wJ1QL2HWZIuUxnMS.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '106', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260421_050941-lV5yCcn2K1tfJz6GkbQ7c5Gc9pouZl.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '107', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260421_043043-dHX6jpWU1LftJRRxKUYJch9a46O4aL.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '108', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260423_015135-0hLFh6oUXz3H0pbT3O4Lcrbk3Y4e2t.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '109', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260421_045140-tcrwfX1k8HC2B14Mcrztdv8KrnyvbV.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '110', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260417_180726-a0pFkoF1xeM1pMvLhSGaGZFxLspe6c.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '111', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260421_051118-RzdcEcD41PHFl7TAKaHEghGlB87ssm.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '112', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260423_012547-5N3LHboDSWVyzB6Jy9AlvMrOrme1iL.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '113', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260418_171856-DZBUbiTjelRPXRHFLqOXFJhc2fzmEC.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  // New batch
  { id: '114', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260525_121443-xg8vg00Zquqz8Sdw6O8al6q1qtzY0T.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '115', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_062005-MaoVG5eyvFQT6fpCIG1lFOq4eqt5My.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '116', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_063236-TYDQdutkv65nFuRsHXZphxJ03v6ipo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '117', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_062704-ZkaRYl31xizgc497xxVI5XKG93zOpG.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '118', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260520_044818-9oUEUCWbwBT2DOcjvxa7X2sxXm5EQN.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '119', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260521_103659-ogpshfMvkHttXw8SgAWRnivYfE06Q8.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '120', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260521_091308-JGQ6aAAGVQTFj9BD9mmZUOxe4OCbS6.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '121', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260520_192829-rVCmCcaejYGI4uRFogJjtGU9GkOkAa.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '122', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260521_105836-sHb0EZmKLfTlwaeYgG3sqFkeHCh77s.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '123', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_092838-QFffLjPIHMc0ULYjv9fQnx1pQnCj2s.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '124', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_062143-32lIvkVELnqVBKLWRsHflUNmp5BAAC.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '125', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260521_103519-U0KLWoaxcoqTzcZ7UO0DrXKheJ2BPo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '126', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260525_070934-YhvmW9MLK4ejzGshAQkz4z2Iof9H2J.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '127', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_063019-5mtrbuK5r4gmzI7PPWXS6cBY8mt5yP.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '128', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260520_080041-bSVLjQrHFReoXADtVNEXfmr9IO73O5.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '129', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260521_105745-YjgVN0jB92w7FPLkWsG5HFXlsEdU8R.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '130', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260521_091351-XB8Ugm0mBecmI5SRfs6TF8GIZGd0xS.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '131', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260528_152453-qr3CTLnYoSiw2AJmiWIpG5qn4chCSh.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '132', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260521_125802-aG1AiWXUPMs9EjQmFCYSwshPxpUQau.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '133', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_080400-YZFSb6FmTTtIPdMSOW30bImTR7ZEM8.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '134', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_a2e92cf4-bba5-4fa0-b4ed-09deb7b1a1fb-UxhcPyQYwiRqyzdxxHXqeDEWNGpkcD.webp', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '135', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0fbf0777-4502-4424-b5ac-d411f6322756-mJzHi0PvwPwJ9tL38rnduUFI6K797q.webp', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '136', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik__the-style-is-candid-image-photography-with-natural__96786_1744364354-G3zkjeElbkaS4QfKvh1YRabGhqKYAR.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '137', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_dd9183b3-d55f-415d-9dd2-f53dd723eec4-WEz1U5NBanCpP0Qn800Sjd2xfai6Hm.webp', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '138', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_d6d4aa8f-e37f-4a5b-b96d-60d850748d71-qcL2BNrrIVtP91LkG90gr2Dn0V0720.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '139', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_bfp__by_jermaineraines_dmpwzw6-fullview-K1JKwUlLL71DmsbSEpnPFCNNRmiZMz.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '140', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/aeef4e2f683afe3459f799a91e8574f9-7GS68M5rBc9f0zqkSZXVqV4r8fZU3e.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '141', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik__the-style-is-candid-image-photography-with-natural__96785_1744364353-vBe6qWrG51qcasAfLLWEeBin8SAHTT.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '142', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_jermaine__by_jermaineraines_dmi6o08-375w-YBrwr5alNnu6G8cHDiwJwNV1Lu5wtf.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '143', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_body__by_jermaineraines_dmmqg0o-375w-HcaoWRgIpKen8uT7sL4YzNVny0Ccsr.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '144', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260922_014956-cffJ8nbwiHVookBZWXgvVLXdahlUIe.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '145', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/HE1tRkjbQAAgkx5-95jRq6Q9XTP29wdB1m5jBHHXSbiBqf.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '146', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261102_001318-hr6GNl5ZUf39ctORHgyUb6TsaQKWRW.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '147', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GPtZ0x2acAAY1cE-24TVC85F5EAT3mYtSW7onzcNU06Ybz.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '148', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260924_031604-81Pc1vHsCYs8weJGCrr7nrwctSZdFE.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '149', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/untitled_by_girlspark_dk0iphh-414w-m3YQnC0SXgnFKFfFU12rOEeeI9mbUA.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '150', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dk1go9s-25c85078-8ed9-42b5-8073-ea3718c985b6%20%281%29-E9NGkUTuHPOlGMAWjDXrAIkTPyoDbM.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '151', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/unifiedchampion-of-bigo-tangolive-bfp-champion-v0-mcldn0j9hf7f1%20%284%29-EtvfTBI7GDjThC7vWugIBs4GwHdxeC.png', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '152', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260915_193949-CoPVcBzxcMkCmVekDXoEimlvXth2fo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '153', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260825_020848-CViM9sjnfNkCMNtlkoEaC3DXpQSV0o.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '154', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_body__by_jermaineraines_dmi6peb-375w-vl5xKfXGtOqsBbdr1AOKH4V9cUVVGQ.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
];

interface ReelFeedProps {
  onAddPost?: (addFn: (url: string, type: 'image' | 'video') => void) => void;
}

const SLIDESHOW_INTERVAL = 8000;

export function ReelFeed({ onAddPost }: ReelFeedProps) {
  const [posts, setPosts] = useState<Post[]>(SAMPLE_POSTS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slideshowActive, setSlideshowActive] = useState(false);
  const [slideshowProgress, setSlideshowProgress] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const slideshowTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Expose addPost to parent
  useEffect(() => {
    if (onAddPost) {
      onAddPost((url: string, type: 'image' | 'video') => {
        const newPost: Post = {
          id: `user-${Date.now()}`,
          storage_url: url,
          content_type: type,
          uploaded_at: new Date().toISOString(),
        };
        setPosts((prev) => [newPost, ...prev]);
        setCurrentIndex(0);
      });
    }
  }, [onAddPost]);

  // Slideshow logic
  useEffect(() => {
    if (slideshowActive) {
      setSlideshowProgress(0);
      slideshowTimer.current = setInterval(() => {
        setCurrentIndex((i) => (i + 1 >= posts.length ? 0 : i + 1));
        setSlideshowProgress(0);
      }, SLIDESHOW_INTERVAL);
      progressTimer.current = setInterval(() => {
        setSlideshowProgress((p) => Math.min(p + (100 / (SLIDESHOW_INTERVAL / 100)), 100));
      }, 100);
    } else {
      if (slideshowTimer.current) clearInterval(slideshowTimer.current);
      if (progressTimer.current) clearInterval(progressTimer.current);
      setSlideshowProgress(0);
    }
    return () => {
      if (slideshowTimer.current) clearInterval(slideshowTimer.current);
      if (progressTimer.current) clearInterval(progressTimer.current);
    };
  }, [slideshowActive, posts.length]);

  const toggleSlideshow = () => setSlideshowActive((s) => !s);

  const handleSwipe = useCallback((direction: 'up' | 'down') => {
    if (direction === 'up' && currentIndex < posts.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else if (direction === 'down' && currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex, posts.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartY.current - e.changedTouches[0].clientY;
    if (Math.abs(diff) > 40) {
      handleSwipe(diff > 0 ? 'up' : 'down');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); handleSwipe('down'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); handleSwipe('up'); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSwipe]);

  const currentPost = posts[currentIndex];

  return (
    <div
      ref={feedRef}
      className="h-screen w-full overflow-hidden bg-black relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative h-full w-full flex items-center justify-center bg-black">
        {currentPost.content_type === 'image' ? (
          <Image
            src={currentPost.storage_url}
            alt="Reel content"
            fill
            className="object-contain"
            priority
            unoptimized
          />
        ) : (
          <video
            src={currentPost.storage_url}
            className="h-full w-full object-contain"
            autoPlay
            loop
            muted
            playsInline
          />
        )}
      </div>

      {/* Slideshow progress bar */}
      {slideshowActive && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-20">
          <div
            className="h-full bg-white transition-none"
            style={{ width: `${slideshowProgress}%` }}
          />
        </div>
      )}

      {/* Slideshow toggle button */}
      <button
        onClick={toggleSlideshow}
        className={`absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg transition-all ${
          slideshowActive
            ? 'bg-white text-black'
            : 'bg-black/50 text-white border border-white/30 backdrop-blur-sm'
        }`}
        aria-label={slideshowActive ? 'Stop slideshow' : 'Start slideshow'}
      >
        {slideshowActive ? (
          <>
            <span className="inline-block w-2 h-2 rounded-sm bg-black" />
            <span className="inline-block w-2 h-2 rounded-sm bg-black" />
            Stop
          </>
        ) : (
          <>
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            Slideshow
          </>
        )}
      </button>

      {/* Swipe hint */}
      {currentIndex === 0 && !slideshowActive && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-white text-sm opacity-60 animate-bounce text-center pointer-events-none">
          <svg className="w-5 h-5 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
          <p>Swipe up</p>
        </div>
      )}
    </div>
  );
}
