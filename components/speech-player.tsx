'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

interface SpeechPlayerProps {
  isVisible: boolean;
  onClose: () => void;
}

// Sample messages/commentary for the reels
const REEL_MESSAGES = [
  "Welcome to Championbandwagon! Swipe up to see more amazing content.",
  "Looking good! This is fire content right here.",
  "Check out this vibe. Pure energy!",
  "The Championbandwagon keeps rolling. Stay tuned for more.",
  "This is what champions look like. Keep scrolling!",
  "Hot content alert! You know you love it.",
  "Bringing you the best visuals all day, every day.",
  "This is premium content. Enjoy the show!",
  "Championbandwagon - where the party never stops.",
  "Keep that energy going! More coming your way.",
];

export function SpeechPlayer({ isVisible, onClose }: SpeechPlayerProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [currentMessage, setCurrentMessage] = useState('');
  const [customText, setCustomText] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        // Try to find an English voice
        const englishVoice = availableVoices.find(v => v.lang.startsWith('en')) || availableVoices[0];
        setSelectedVoice(englishVoice);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = volume;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      setCurrentMessage(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const speakRandom = () => {
    const randomMessage = REEL_MESSAGES[Math.floor(Math.random() * REEL_MESSAGES.length)];
    speak(randomMessage);
  };

  const speakCustom = () => {
    if (customText.trim()) {
      speak(customText);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
      setIsPlaying(!isPlaying);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-lg border-t border-white/10 p-4 z-50 rounded-t-3xl">
      {/* Hidden audio element for background music */}
      <audio
        ref={audioRef}
        loop
        src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
        preload="auto"
      />

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-2 right-4 text-white/60 hover:text-white"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="max-w-md mx-auto">
        <h3 className="text-white text-lg font-bold mb-4 text-center">Audio Controls</h3>

        {/* Current message display */}
        {currentMessage && (
          <div className="bg-white/10 rounded-lg p-3 mb-4">
            <p className="text-white/80 text-sm italic">{`"${currentMessage}"`}</p>
          </div>
        )}

        {/* Voice selection */}
        <div className="mb-4">
          <label className="text-white/70 text-sm block mb-2">Voice</label>
          <select
            value={selectedVoice?.name || ''}
            onChange={(e) => {
              const voice = voices.find(v => v.name === e.target.value);
              setSelectedVoice(voice || null);
            }}
            className="w-full bg-white/10 text-white rounded-lg p-2 border border-white/20"
          >
            {voices.map((voice) => (
              <option key={voice.name} value={voice.name} className="bg-black">
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>

        {/* Speed control */}
        <div className="mb-4">
          <label className="text-white/70 text-sm block mb-2">Speed: {rate.toFixed(1)}x</label>
          <Slider
            value={[rate]}
            onValueChange={(value) => setRate(value[0])}
            min={0.5}
            max={2}
            step={0.1}
            className="w-full"
          />
        </div>

        {/* Pitch control */}
        <div className="mb-4">
          <label className="text-white/70 text-sm block mb-2">Pitch: {pitch.toFixed(1)}</label>
          <Slider
            value={[pitch]}
            onValueChange={(value) => setPitch(value[0])}
            min={0.5}
            max={2}
            step={0.1}
            className="w-full"
          />
        </div>

        {/* Volume control */}
        <div className="mb-4">
          <label className="text-white/70 text-sm block mb-2">Volume: {Math.round(volume * 100)}%</label>
          <Slider
            value={[volume]}
            onValueChange={(value) => setVolume(value[0])}
            min={0}
            max={1}
            step={0.1}
            className="w-full"
          />
        </div>

        {/* Custom text input */}
        <div className="mb-4">
          <label className="text-white/70 text-sm block mb-2">Custom Message</label>
          <textarea
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Type anything to speak..."
            className="w-full bg-white/10 text-white rounded-lg p-3 border border-white/20 resize-none h-20"
          />
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 justify-center">
          <Button
            onClick={speakRandom}
            disabled={isSpeaking}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
            Random Message
          </Button>

          <Button
            onClick={speakCustom}
            disabled={isSpeaking || !customText.trim()}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Speak Custom
          </Button>

          {isSpeaking && (
            <Button
              onClick={stopSpeaking}
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
              </svg>
              Stop
            </Button>
          )}

          <Button
            onClick={toggleMusic}
            className={`${isPlaying ? 'bg-orange-600 hover:bg-orange-700' : 'bg-purple-600 hover:bg-purple-700'} text-white`}
          >
            {isPlaying ? (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Pause Music
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
                Play Music
              </>
            )}
          </Button>
        </div>

        {/* Speaking indicator */}
        {isSpeaking && (
          <div className="mt-4 flex items-center justify-center gap-1">
            <span className="text-green-400 text-sm">Speaking</span>
            <div className="flex gap-1">
              <div className="w-1 h-4 bg-green-400 rounded animate-pulse" style={{ animationDelay: '0ms' }} />
              <div className="w-1 h-6 bg-green-400 rounded animate-pulse" style={{ animationDelay: '150ms' }} />
              <div className="w-1 h-3 bg-green-400 rounded animate-pulse" style={{ animationDelay: '300ms' }} />
              <div className="w-1 h-5 bg-green-400 rounded animate-pulse" style={{ animationDelay: '450ms' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
