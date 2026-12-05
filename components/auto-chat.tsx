"use client"

import { useState, useEffect, useRef, useCallback } from "react"

const JERMAINE_IMG = "/images/img-20251104-062350.jpg"
const ADRIANA_IMG = "/images/img-20251216-080039.jpg"

interface ChatMessage {
  id: number
  speaker: "jermaine" | "adriana"
  text: string
}

const CONVERSATION: { speaker: "jermaine" | "adriana"; text: string }[] = [
  { speaker: "jermaine", text: "Yo Adriana, you seen how social media been changing the game lately? Every platform trying to outdo each other." },
  { speaker: "adriana", text: "For real Jermaine! TikTok basically rewrote the rules. Short-form video is everything now. Instagram had to scramble with Reels just to keep up." },
  { speaker: "jermaine", text: "Facts. And as a pro athlete making 4.3 million a year, social media is how I connect with fans. The Mega Super Baseball Free Boosters team got me doing content every week." },
  { speaker: "adriana", text: "That's smart though. Athletes who build their brand on social media end up with way bigger endorsement deals. You posting from the mansion with the pool? That content writes itself!" },
  { speaker: "jermaine", text: "You already know! Got the Bugatti and the Mercedes in the driveway, the pool lit up at night. People eat that lifestyle content up on Instagram and Twitter." },
  { speaker: "adriana", text: "Twitter... or should I say X now? That rebrand was wild. Elon really changed the whole vibe of that platform. Some people love it, some people hate it." },
  { speaker: "jermaine", text: "I still call it Twitter honestly. But yeah the algorithm changed too. Used to be chronological, now it's all about engagement. My baseball highlights get way more reach than before though." },
  { speaker: "adriana", text: "That's the thing about social media apps - the algorithm decides who sees what. YouTube Shorts, TikTok, Reels... they all want to keep you scrolling forever." },
  { speaker: "jermaine", text: "And Threads came out trying to compete too. Meta launched it and got like 100 million signups in a week. But keeping people engaged is the hard part." },
  { speaker: "adriana", text: "Exactly! Downloads don't mean daily users. Remember Clubhouse? That audio app was huge during the pandemic and then just disappeared basically." },
  { speaker: "jermaine", text: "That's true. BeReal tried something different too - one photo a day, no filters. Cool concept but people want that curated lifestyle content." },
  { speaker: "adriana", text: "Speaking of curated, Pinterest is lowkey underrated. People sleep on it but it drives massive traffic for fashion and home decor. These mansions we live in? Pinterest dream boards brought to life!" },
  { speaker: "jermaine", text: "Ha! That's facts. You know what app I think is underrated? LinkedIn. People think it's just for job hunting but the networking on there is next level." },
  { speaker: "adriana", text: "LinkedIn is actually fire for building your personal brand. CEOs and athletes posting there get taken way more seriously than on other platforms." },
  { speaker: "jermaine", text: "And Snapchat still holding strong with the younger crowd. The Stories feature they invented basically got copied by everyone - Instagram, Facebook, even LinkedIn tried it." },
  { speaker: "adriana", text: "Snapchat's AR filters are still the best in the game too. And their Spotlight feature paying creators directly was a smart move. Social media is all about creator economy now." },
  { speaker: "jermaine", text: "The creator economy is worth billions. Between YouTube ad revenue, TikTok Creator Fund, Instagram bonuses - content creators are making real money now." },
  { speaker: "adriana", text: "Some creators making more than athletes! No offense Jermaine, but some YouTubers pulling in 50 million a year just from content and brand deals." },
  { speaker: "jermaine", text: "No cap! MrBeast out here building an empire. But that's why athletes gotta be on social media too. It's not just entertainment, it's a business." },
  { speaker: "adriana", text: "The future of social media is gonna be wild too. AI-generated content, virtual reality social spaces, the metaverse... it's all evolving so fast." },
]

export default function AutoChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const [autoPlay, setAutoPlay] = useState(true)

  const speak = useCallback((text: string, speaker: "jermaine" | "adriana") => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = speaker === "jermaine" ? 0.8 : 1.3
    utterance.volume = 1

    const voices = window.speechSynthesis.getVoices()
    if (speaker === "jermaine") {
      const maleVoice = voices.find(v => v.name.includes("Male") || v.name.includes("David") || v.name.includes("James"))
      if (maleVoice) utterance.voice = maleVoice
    } else {
      const femaleVoice = voices.find(v => v.name.includes("Female") || v.name.includes("Zira") || v.name.includes("Samantha"))
      if (femaleVoice) utterance.voice = femaleVoice
    }

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices()
    }
  }, [])

  useEffect(() => {
    if (!autoPlay || currentIndex >= CONVERSATION.length) return

    const timer = setTimeout(() => {
      const msg = CONVERSATION[currentIndex]
      const newMessage: ChatMessage = {
        id: currentIndex,
        speaker: msg.speaker,
        text: msg.text,
      }
      setMessages(prev => [...prev, newMessage])
      speak(msg.text, msg.speaker)
      setCurrentIndex(prev => prev + 1)
    }, currentIndex === 0 ? 1500 : 5000)

    return () => clearTimeout(timer)
  }, [currentIndex, autoPlay, speak])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
          <span className="text-sm font-semibold text-foreground tracking-wide uppercase">Live Conversation</span>
        </div>
        <button
          onClick={() => {
            setAutoPlay(!autoPlay)
            if (!autoPlay && currentIndex < CONVERSATION.length) {
              window.speechSynthesis?.cancel()
            }
          }}
          className="px-3 py-1 rounded-md text-xs font-bold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          {autoPlay ? "Pause" : "Resume"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 items-start ${msg.speaker === "adriana" ? "flex-row-reverse" : ""}`}
          >
            <img
              src={msg.speaker === "jermaine" ? JERMAINE_IMG : ADRIANA_IMG}
              alt={msg.speaker === "jermaine" ? "Jermaine Raines" : "Adriana Olivarez"}
              className="w-10 h-10 rounded-full object-cover border-2 border-primary flex-shrink-0"
            />
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                msg.speaker === "jermaine"
                  ? "bg-primary/20 text-foreground rounded-bl-sm"
                  : "bg-accent/20 text-foreground rounded-br-sm"
              }`}
            >
              <p className="text-xs font-bold mb-1 uppercase tracking-wider" style={{ color: msg.speaker === "jermaine" ? "hsl(142, 70%, 45%)" : "hsl(45, 90%, 55%)" }}>
                {msg.speaker === "jermaine" ? "Jermaine Raines" : "Adriana Olivarez"}
              </p>
              <p className="text-sm leading-relaxed">{msg.text}</p>
            </div>
          </div>
        ))}
        {isSpeaking && (
          <div className="flex items-center gap-2 px-4 py-2">
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
            <span className="text-xs text-muted-foreground">Speaking...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="px-4 py-3 border-t border-border text-center">
        <p className="text-xs text-muted-foreground">
          {currentIndex >= CONVERSATION.length 
            ? "Conversation ended" 
            : `Message ${currentIndex + 1} of ${CONVERSATION.length}`
          }
        </p>
      </div>
    </div>
  )
}
