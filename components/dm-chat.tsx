'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'person';
  timestamp: Date;
}

interface Person {
  id: string;
  name: string;
  imageUrl: string;
  audioUrl: string;
}

interface DMChatProps {
  person: Person | null;
  onClose: () => void;
}

export function DMChat({ person, onClose }: DMChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (audioRef.current && person) {
      audioRef.current.volume = 0.8; // Set volume to 80%
    }
  }, [person]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const playPersonAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(console.error);
    }
  };

  const sendMessage = () => {
    if (!inputText.trim() || !person) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages([...messages, newMessage]);
    setInputText('');

    // Play person's audio when user sends a message
    playPersonAudio();

    // Simulate person responding
    setTimeout(() => {
      const responses = [
        "Hey, what's up?",
        "I hear you!",
        "That's interesting...",
        "Tell me more",
        "I like that",
        "Sounds good to me",
        "Yeah, I feel you",
        "Let's talk about it",
      ];
      
      const response: Message = {
        id: (Date.now() + 1).toString(),
        text: responses[Math.floor(Math.random() * responses.length)],
        sender: 'person',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, response]);
      playPersonAudio();
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!person) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <audio ref={audioRef} src={person.audioUrl} preload="auto" />
      
      <div className="bg-gradient-to-b from-gray-900 to-black w-full max-w-lg h-[600px] rounded-2xl border border-white/10 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-white/10">
          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-white/10">
            <Image
              src={person.imageUrl}
              alt={person.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-semibold">{person.name}</h3>
            <p className="text-white/50 text-xs">Active now</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white p-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-3">
                <svg className="w-8 h-8 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-white/60 text-sm">Start a conversation with {person.name}</p>
              <p className="text-white/40 text-xs mt-1">Their voice will play when you send a message</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/10 text-white'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p className={`text-xs mt-1 ${
                    message.sender === 'user' ? 'text-blue-200' : 'text-white/50'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Message ${person.name}...`}
              className="flex-1 bg-white/10 text-white rounded-full px-4 py-2 border border-white/20 focus:outline-none focus:border-blue-500 placeholder:text-white/40"
            />
            <Button
              onClick={sendMessage}
              disabled={!inputText.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </Button>
          </div>
          <p className="text-white/40 text-xs mt-2 text-center">
            Audio plays at 80% volume when messaging
          </p>
        </div>
      </div>
    </div>
  );
}
