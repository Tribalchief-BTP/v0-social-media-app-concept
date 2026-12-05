'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
}

interface MusicPlayerProps {
  isVisible: boolean;
  onClose: () => void;
  playlist?: MusicTrack[];
}

const REELS_PLAYLIST: MusicTrack[] = [
  { id: '1', title: 'I Love The Dough', artist: 'Notorious B.I.G. Ft. Jay-Z', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/The_Notorious_B.I.G._-_I_love_the_dough_Ft._Jay-Z_Angela_Winbush_%28mp3.pm%29-idutFvQHzX5K9HLbuc5mqcY21IJkRO.mp3' },
  { id: '2', title: 'Track 2', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000002425-I0dOl2Tv9vTe9pDLxjRIKtHAXuFr54.mp3' },
  { id: '3', title: 'Recorder Mix', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/XRecorder_Edited_22042024_044431-JZhnoaHxMPPDlSbBfdmDJxdGImKjPh.mp3' },
  { id: '4', title: 'Fly Like Cloud 10', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Fly%20like%20cloud%2010-rr9KYn1egAqekZk3GOaY1tvQdsz3W0.mp3' },
  { id: '5', title: 'The Most Beautiful Girl', artist: 'Raheem The Dream', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Raheem_the_Dream_-_The_Most_Beautiful_Girl_In_The_World_%28mp3.pm%29%20%281%29-n7Obt6REmCsqhA07dGuhIvuksuYr0h.mp3' },
  { id: '6', title: 'Track 6', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000001760-4hiDo8Er0qST5PWMoEeQy0tSoMr29D.mp3' },
  { id: '7', title: 'Track 7', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1000000750-Nn0Il0yUFElvec17fTBoNHCrfOvCxA.mp3' },
  { id: '8', title: 'My Body', artist: 'LSG', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_-_lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_%28zf.fm%29-aegYZ02M6bU3Brl2SJk2ZwRgSXZMyW.mp3' },
  { id: '9', title: "I'm Not Going To Marry", artist: 'Unknown', url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/I%27m%20not%20going%20to%20marry_83-Dp5esZjrpbi6ahQGoMlwrairYYv2RQ.mp3" },
  { id: '10', title: 'VIP Big Delph', artist: 'The Chop Doctors', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/thechopdoctors_vipbigdelph-gZ6nFki318y4JlU5rXiZ3sT4ypg8KR.mp3' },
  { id: '11', title: 'Recorder Mix 2', artist: 'Unknown', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/XRecorder_Edited_09092024_033253_093227-japJHChFAvSWu3pGw0MrCcxEwokZI7.mp3' },
  { id: '12', title: 'Looks Like a Job For...', artist: 'Big Daddy Kane', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/01-Big_Daddy_Kane_-_Looks_Like_A_Job_For..._%28mp3.pm%29-2eO0B7gtIvHcQ1M8NsjqcOsrBrURxz.mp3' },
  { id: '13', title: 'Jabba the Hutt Laugh', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8d82b5_Jabba_The_Hutt_Laugh_Sound_Effect-SwPSyH4KbBnY5aVg0Wju1bUC8fSzz6.mp3' },
  { id: '14', title: 'Pacman Extra Life', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8d82b5_Pacman_Extra_Live_Sound_Effect-NmMJWffGOk6CeTZaW4SpgUGFUXb0Vs.mp3' },
  { id: '15', title: 'Fahhhhhhhhhhhhhh', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/fahhhhhhhhhhhhhh-6ZAaMUXP5paFzzyoB1mh32BqPgJOw5.mp3' },
  { id: '16', title: 'Watermelon Sugar', artist: 'Harry Styles', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Harry_Styles_-_Watermelon_Sugar_%28mp3.pm%29-E0H3QFwpQFEPDaQ0MhHZcE5ujr8CSl.mp3' },
  { id: '17', title: 'Travis Scott Type Beat', artist: 'Instrumental Hip Hop Beat', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Instrumental_Hip_Hop_Beats_Gang_Trap_House_Mafia_Hip_Hop_Type_Beat_-_Travis_Scott_Type_Beat_Chil_%28mp3.pm%29-sasfVxYnXso8QI7vVUDNG66edo6cKD.mp3' },
  { id: '18', title: 'A$AP Rocky Type Beat', artist: 'Instrumental Rap / Trap Beat', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Instrumental_Rap_Hip_Hop_Trap_House_Mafia_Hip_Hop_Type_Beat_-_ASAP_Rocky_Type_Beat_%28mp3.pm%29-4n8wDG8SBmnN0RcpuYAl9IySkiGiiC.mp3' },
  { id: '19', title: 'MUTT REMIX (feat. Freddie Gibbs)', artist: 'Leon Thomas', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Leon_Thomas_-_MUTT_REMIX_Feat._Freddie_Gibbs_%28mp3.pm%29-AeAsXYqtOivNAfvSYANxwfs1grFKKx.mp3' },
  { id: '20', title: 'Doin’ It', artist: 'LL Cool J', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Li_cool_j_-_Doin_it_%28mp3.pm%29-DYC2bT6qepr6JuF0pmylFLvEOepM8d.mp3' },
  { id: '21', title: 'Back Seat of My Jeep', artist: 'LL Cool J', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/LL_Cool_J_-_Back_Seat_Of_My_Jeep_Hip-Hop_1993_%28mp3.pm%29-vmMf7Q0ddX4tpFWNvTDlTlBMHK5aZV.mp3' },
  { id: '22', title: 'Pretty Wings', artist: 'Maxwell', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Maxwel_-_Pretty_Wings_%28mp3.pm%29-anDk6wN8dw7kBLrhAYtZLBPr6vRBan.mp3' },
  { id: '23', title: 'Another Day in Paradise', artist: 'Phil Collins', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Phil-Collins-Another-Day-In-Paradise-mr4DmkTCpDF4YHs0dz9WvjrSh7eRuW.mp3' },
  { id: '24', title: 'Hip Hop Beat 484204', artist: 'playstarz_music', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/playstarz_music-hip-hop-beat-beats-music-484204-r5XiNMC4egGysuEeqbAxxq8wpcOIcL.mp3' },
  { id: '25', title: 'Pink Cashmere', artist: 'Prince', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Prince_-_Pink_Cashmere_%28mp3.pm%29-1QgO3bAgNeN957Nmz22ZDX168aYmVJ.mp3' },
  { id: '26', title: 'Right Back Here in My Arms', artist: 'Prince', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Prince_-_Right_Back_Here_In_My_Arms_%28mp3.pm%29-lzRhg222vIjvtU28uJUxMECHNX8OqC.mp3' },
  { id: '27', title: 'Rock Star', artist: 'R. Kelly feat. Ludacris & Kid Rock', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/R._Kelly_feat._Ludacris_Kid_Rock_-_Rock_Star_%28mp3.pm%29-NCe4zgTJBe8rhUeIrKeHQT2EoHSpOR.mp3' },
  { id: '28', title: 'Sex Planet', artist: 'R. Kelly', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/R.KELLY_-_Sex_planet_%28mp3.pm%29-wIYGaSBI8ggVlAx91cSj1LrU6Q6qk9.mp3' },
  { id: '29', title: '15', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/15-----u7jm5g7g-7TVn43xr5TPy21RszzYLlqCDp24XT0.wav' },
  { id: '30', title: '64554dc7-cfef-436c-b4fe-c7a4cf4f4cf3', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/64554dc7-cfef-436c-b4fe-c7a4cf4f4cf3-4VdilxDmBn9SVE7ttd3yku8cKo1bDA.wav' },
  { id: '31', title: 'Jabba the Hutt Laugh', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8d82b5_Jabba_The_Hutt_Laugh_Sound_Effect-dhtA1O7RtOlWyRxhUpEFhd7RgTioF1.mp3' },
  { id: '32', title: 'A Man Shouts Great', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/a-man-shouts-great--l7z6h3ys-rwOBWhbcniodRPAUtgD02iCqp9hKIG.wav' },
  { id: '33', title: 'People Talking at Dinner', artist: 'alicenightgirl1212', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/alicenightgirl1212-people-talking-at-dinner-433516-AT6ZMhQRdgmauabeg1w6MBPKBkEjUt.mp3' },
  { id: '34', title: 'How Deep Is Your Love', artist: 'Bee Gees', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/bee-gees-how-deep-is-your-love_%28MP3.co%29%20%282%29-Fy33sYet6KiDLOvPrBAc3PqrLMFy0T.mp3' },
  { id: '35', title: 'Club 2', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Club%202-NwjHIg1ggEzElOIbAU2jKEFiFVdQWG.mp3' },
  { id: '36', title: 'Club 6', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Club%206-ZQ0VZ3JDt8IoZR4Xj5ZlOZnkCrzUkd.mp3' },
  { id: '37', title: 'Sound Effect 1', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/create-the-sound-of-a-ivqixuox-XGis6H6nVGcNCvci6HjBwxkxDaEgPo.wav' },
  { id: '38', title: 'Sound Effect 2', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/create-the-sound-of-a-voc7diiu-bMWLlgef8lXn12KMcyhC6ng1P31iQm.wav' },
  { id: '39', title: 'Playboy', artist: 'Fireboy DML', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Fireboy_DML_-_Playboy_%28mp3.pm%29-qk7w603WxYUpP2KMX502w5ydIUbPRb.mp3' },
  { id: '40', title: 'My Body', artist: 'LSG', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_-_lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_%28zf.fm%29-b40RsgTC3ro1ahy2SwSgCHVxEQcCee.mp3' },
  { id: '41', title: 'Soso Remix', artist: 'Omah Lay', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Omah_Lay_-_Soso_Remix_%28mp3.pm%29-hUyFi8JE7UoR1Hu2GaXHkL17pU50UL.mp3' },
  { id: '42', title: 'The A-Team Theme', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/the-a-team-2010-theme-from-the-a-team1-KT7zxmXjh4Aq6cYX2G9FpnQJy053Be.mp3' },
  { id: '43', title: 'VIP Big Delph', artist: 'The Chop Doctors', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/thechopdoctors_vipbigdelph-Mihko0mC3VVwyboKgurX2AxxlzrhzN.mp3' },
  { id: '44', title: 'Trim Titties 1 Noise 44', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Trim_Titties_1_noise_44-WTcgAXOIdcHD505X4nOc743Rse8x56.mp3' },
  { id: '45', title: "It Ain't Easy", artist: '2Pac', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2pac%20it%20ain%27t%20%20easy-ej0EgKGs4Ju0s7F8wHZF6H9aAqvB3Q.mp3' },
  { id: '46', title: 'Voice 002', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Voice%20002%20%281%29-sYRbAFJjEjSTl5lhtNpavfoUV6raNY.mp3' },
  { id: '47', title: 'Benz or Beamer', artist: 'Outkast', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Outkast_-_Benz_or_Beamer_%28mp3.pm%29-NkHg4ctyTg4je6daRjVt8pVNf6JZVq.mp3' },
  { id: '48', title: 'Hit Sound Effect', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/premswaroopkasukurthi-hit-sound-effect-12445-z2Csvbh4Wa50zNBcBiyDlkpd2gd49u.mp3' },
];

export const FREE_PAGE_PLAYLIST: MusicTrack[] = [
  { id: 'free-3', title: 'Jabba the Hutt Laugh', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8d82b5_Jabba_The_Hutt_Laugh_Sound_Effect-dhtA1O7RtOlWyRxhUpEFhd7RgTioF1.mp3' },
  { id: 'free-5', title: 'People Talking at Dinner', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/alicenightgirl1212-people-talking-at-dinner-433516-AT6ZMhQRdgmauabeg1w6MBPKBkEjUt.mp3' },
  { id: 'free-6', title: 'How Deep Is Your Love', artist: 'Bee Gees', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/bee-gees-how-deep-is-your-love_%28MP3.co%29%20%282%29-Fy33sYet6KiDLOvPrBAc3PqrLMFy0T.mp3' },
  { id: 'free-7', title: 'Club 2', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Club%202-NwjHIg1ggEzElOIbAU2jKEFiFVdQWG.mp3' },
  { id: 'free-8', title: 'Club 6', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Club%206-ZQ0VZ3JDt8IoZR4Xj5ZlOZnkCrzUkd.mp3' },
  { id: 'free-11', title: 'Playboy', artist: 'Fireboy DML', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Fireboy_DML_-_Playboy_%28mp3.pm%29-qk7w603WxYUpP2KMX502w5ydIUbPRb.mp3' },
  { id: 'free-12', title: 'My Body', artist: 'LSG', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_-_lsg_-_my_body_gerald_levert__keith_sweat___johnny_gill1_%28zf.fm%29-b40RsgTC3ro1ahy2SwSgCHVxEQcCee.mp3' },
  { id: 'free-13', title: 'Soso Remix', artist: 'Omah Lay', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Omah_Lay_-_Soso_Remix_%28mp3.pm%29-hUyFi8JE7UoR1Hu2GaXHkL17pU50UL.mp3' },
  { id: 'free-14', title: 'The A-Team Theme', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/the-a-team-2010-theme-from-the-a-team1-KT7zxmXjh4Aq6cYX2G9FpnQJy053Be.mp3' },
  { id: 'free-15', title: 'VIP Big Delph', artist: 'The Chop Doctors', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/thechopdoctors_vipbigdelph-Mihko0mC3VVwyboKgurX2AxxlzrhzN.mp3' },
  { id: 'free-16', title: 'Trim Titties 1 Noise 44', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Trim_Titties_1_noise_44-WTcgAXOIdcHD505X4nOc743Rse8x56.mp3' },
  { id: 'free-17', title: "It Ain't Easy", artist: '2Pac', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2pac%20it%20ain%27t%20%20easy-ej0EgKGs4Ju0s7F8wHZF6H9aAqvB3Q.mp3' },
  { id: 'free-18', title: 'Voice 002', artist: 'Audio upload', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Voice%20002%20%281%29-sYRbAFJjEjSTl5lhtNpavfoUV6raNY.mp3' },
  { id: 'free-19', title: 'Benz or Beamer', artist: 'Outkast', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Outkast_-_Benz_or_Beamer_%28mp3.pm%29-NkHg4ctyTg4je6daRjVt8pVNf6JZVq.mp3' },
  { id: 'free-20', title: 'Hit Sound Effect', artist: 'Sound Effect', url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/premswaroopkasukurthi-hit-sound-effect-12445-z2Csvbh4Wa50zNBcBiyDlkpd2gd49u.mp3' },
];

export function MusicPlayer({ isVisible, onClose, playlist = REELS_PLAYLIST }: MusicPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerMode, setPlayerMode] = useState<'full' | 'small' | 'tiny'>('full');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Drag state
  const dragState = useRef({ dragging: false, pointerId: -1, startX: 0, startY: 0 });
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const posRef = useRef({ x: 0, y: 0 });

  const currentTrack = playlist[currentTrackIndex];

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.8;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnded = () => {
      const next = (currentTrackIndex + 1) % playlist.length;
      setCurrentTrackIndex(next);
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
    };
  }, [currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.load();
      audioRef.current.play().catch(() => {});
    }
  }, [currentTrackIndex]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest('button, input')) return;
    event.preventDefault();
    dragState.current.dragging = true;
    dragState.current.pointerId = event.pointerId;
    dragState.current.startX = event.clientX - posRef.current.x;
    dragState.current.startY = event.clientY - posRef.current.y;
  };

  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (!dragState.current.dragging || event.pointerId !== dragState.current.pointerId) return;
      event.preventDefault();
      const nextPosition = {
        x: event.clientX - dragState.current.startX,
        y: event.clientY - dragState.current.startY,
      };
      posRef.current = nextPosition;
      setPos(nextPosition);
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== dragState.current.pointerId) return;
      dragState.current.dragging = false;
      dragState.current.pointerId = -1;
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) { audioRef.current.pause(); } else { audioRef.current.play().catch(() => {}); }
    setIsPlaying(!isPlaying);
  };

  const playTrack = (index: number) => { setCurrentTrackIndex(index); setIsPlaying(true); };
  const nextTrack = () => setCurrentTrackIndex((i) => (i + 1) % playlist.length);
  const prevTrack = () => setCurrentTrackIndex((i) => (i === 0 ? playlist.length - 1 : i - 1));

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value);
    if (audioRef.current) { audioRef.current.currentTime = t; setCurrentTime(t); }
  };

  const fmt = (t: number) => {
    if (!isFinite(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!isVisible) return null;

  // ---- TINY MODE ----
  if (playerMode === 'tiny') {
    return (
      <>
        <audio ref={audioRef} src={currentTrack.url} preload="auto" />
        <div
          className="fixed bottom-4 right-4 z-50 w-52 select-none"
          style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
        >
          <div
            className="flex min-h-14 items-center gap-2 rounded-2xl border border-white/20 bg-black/95 px-3 py-2 text-white shadow-2xl backdrop-blur-xl cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={onPointerDown}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600">
              <svg className="size-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
              </svg>
            </div>
            <p className="min-w-0 flex-1 truncate text-xs font-semibold">{currentTrack.title}</p>
            <button
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
              className="shrink-0 rounded-full bg-blue-600 p-2 text-white"
            >
              {isPlaying ? (
                <svg className="size-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
              ) : (
                <svg className="size-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              )}
            </button>
            <button
              onClick={() => setPlayerMode('small')}
              aria-label="Expand to small player"
              className="shrink-0 rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14m-7-7h14" />
              </svg>
            </button>
          </div>
        </div>
      </>
    );
  }

  // ---- SMALL MODE ----
  if (playerMode === 'small') {
    return (
      <div
        className="fixed z-50 select-none"
        style={{ bottom: '16px', right: '16px', transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      >
        <audio ref={audioRef} src={currentTrack.url} preload="auto" />

        {/* Drag handle bar */}
        <div
          className="flex h-7 justify-center items-center cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={onPointerDown}
        >
          <div className="w-10 h-1.5 rounded-full bg-white/40" />
        </div>

        <div className="bg-black/90 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden w-72">
          <div
            className="px-4 pt-2 pb-2 cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={onPointerDown}
          >
            <div className="flex items-center gap-3">
              {/* Animated music icon */}
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{currentTrack.title}</p>
                <p className="text-white/50 text-xs truncate">{currentTrack.artist}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={prevTrack} className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
                </button>
                <button onClick={togglePlay} className="bg-blue-600 hover:bg-blue-500 text-white rounded-full p-1.5 transition-colors">
                  {isPlaying
                    ? <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
                    : <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  }
                </button>
                <button onClick={nextTrack} className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M16 18h2V6h-2zm-11-7 8.5-6v12z"/></svg>
                </button>
                <button onClick={() => setPlayerMode('tiny')} aria-label="Shrink to tiny mode" title="Tiny mode" className="text-white/50 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
                  </svg>
                </button>
                <button onClick={() => setPlayerMode('full')} aria-label="Expand to full player" title="Full player" className="text-white/50 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14m-7-7h14" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          {/* Slim progress bar */}
          <div className="px-4 pb-3">
            <input
              type="range" min="0" max={duration || 0} value={currentTime} onChange={handleSeek}
              className="w-full h-1 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right,#3b82f6 ${progress}%,rgba(255,255,255,0.15) ${progress}%)` }}
            />
            <div className="flex justify-between text-white/40 text-xs mt-1">
              <span>{fmt(currentTime)}</span>
              <span>{fmt(duration)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- FULL MODE ----
  return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-white/10 z-50 rounded-t-3xl max-h-[82vh] overflow-y-auto"
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
    >
      <audio ref={audioRef} src={currentTrack.url} preload="auto" />

      {/* Drag handle */}
      <div
        className="flex h-10 justify-center items-center cursor-grab touch-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
      >
        <div className="w-12 h-1.5 bg-white/25 rounded-full" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-6 pb-4">
        <h3 className="text-white text-lg font-bold">Music Player</h3>
        <div className="flex gap-1">
          <button onClick={() => setPlayerMode('small')} aria-label="Shrink to small player" className="text-white/50 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors" title="Small player">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4"/>
            </svg>
          </button>
          <button onClick={onClose} className="text-white/50 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 pb-8">
        {/* Now Playing Card */}
        <div className="bg-gradient-to-br from-blue-600/20 to-blue-900/20 border border-blue-500/20 rounded-2xl p-5 mb-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-blue-600/30 rounded-xl flex items-center justify-center flex-shrink-0">
              {isPlaying ? (
                <div className="flex items-end gap-0.5 h-6">
                  {[0, 150, 300].map((delay) => (
                    <div key={delay} className="w-1 bg-blue-400 rounded-full animate-pulse" style={{ height: `${50 + delay / 10}%`, animationDelay: `${delay}ms` }} />
                  ))}
                </div>
              ) : (
                <svg className="w-7 h-7 text-white/60" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-white text-base font-bold truncate">{currentTrack.title}</h4>
              <p className="text-white/60 text-sm truncate">{currentTrack.artist}</p>
            </div>
          </div>

          {/* Progress */}
          <input
            type="range" min="0" max={duration || 0} value={currentTime} onChange={handleSeek}
            className="w-full h-2 rounded-full appearance-none cursor-pointer mb-1"
            style={{ background: `linear-gradient(to right,#3b82f6 ${progress}%,rgba(255,255,255,0.15) ${progress}%)` }}
          />
          <div className="flex justify-between text-white/50 text-xs mb-4">
            <span>{fmt(currentTime)}</span>
            <span>{fmt(duration)}</span>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-6">
            <button onClick={prevTrack} className="text-white/70 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
            </button>
            <button onClick={togglePlay} className="bg-blue-600 hover:bg-blue-500 text-white rounded-full p-4 transition-colors shadow-lg shadow-blue-600/30">
              {isPlaying
                ? <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
                : <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              }
            </button>
            <button onClick={nextTrack} className="text-white/70 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-colors">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M16 18h2V6h-2zm-11-7 8.5-6v12z"/></svg>
            </button>
          </div>
        </div>

        {/* Playlist */}
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-3">Playlist</h4>
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
          {playlist.map((track, index) => (
            <button
              key={track.id}
              onClick={() => playTrack(index)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-left ${
                index === currentTrackIndex ? 'bg-blue-600/25 border border-blue-500/40' : 'hover:bg-white/5'
              }`}
            >
              <div className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-medium bg-white/10 text-white/50">
                {index === currentTrackIndex && isPlaying ? (
                  <div className="flex items-end gap-px h-4">
                    {[0, 120, 240].map((d) => (
                      <div key={d} className="w-0.5 bg-blue-400 rounded-full animate-pulse" style={{ height: '70%', animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                ) : index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${index === currentTrackIndex ? 'text-white' : 'text-white/75'}`}>{track.title}</p>
                <p className="text-xs text-white/40 truncate">{track.artist}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

