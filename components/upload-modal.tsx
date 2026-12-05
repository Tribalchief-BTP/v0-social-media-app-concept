'use client';

import { useState } from 'react';
import { Clapperboard, LoaderCircle, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { CommunityPost } from '@/components/community-feed';

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPostSuccess: (post: CommunityPost) => void;
}

export function UploadModal({ open, onOpenChange, onPostSuccess }: UploadModalProps) {
  const [prompt, setPrompt] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [billingUrl, setBillingUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const resetForm = () => {
    setPrompt('');
    setCaption('');
    setDisplayName('');
    setError(null);
    setBillingUrl(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (prompt.trim().length < 8) {
      setError('Describe the video you want Grok to create.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setBillingUrl(null);
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          displayName: displayName.trim() || 'Bandwagon member',
          caption: caption.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setBillingUrl(typeof result.billingUrl === 'string' ? result.billingUrl : null);
        throw new Error(result.error ?? 'Could not generate your video.');
      }
      onPostSuccess(result.post as CommunityPost);
      resetForm();
      onOpenChange(false);
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : 'Video generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    if (isGenerating) return;
    resetForm();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-zinc-200 bg-white text-zinc-950 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Create a video post</DialogTitle>
          <DialogDescription className="text-sm text-zinc-600">Describe a moment and Grok will generate a short video for the community.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <Clapperboard className="h-4 w-4" aria-hidden="true" /> Grok video generation
            </div>
            <p className="mt-1.5 text-xs leading-5 text-emerald-900/75">A vertical 6-second clip is generated and published to your feed. Generation may take a few minutes and requires active Vercel AI Gateway billing.</p>
          </div>

          <div>
            <label htmlFor="video-prompt" className="mb-1.5 block text-sm font-medium">Video description</label>
            <textarea
              id="video-prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              maxLength={700}
              minLength={8}
              rows={4}
              required
              placeholder="A dramatic close-up of a championship trophy as the stadium erupts in celebration..."
              className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
            />
            <p className="mt-1 text-right text-xs text-zinc-500">{prompt.length}/700</p>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="post-name" className="mb-1.5 block text-sm font-medium">Display name <span className="font-normal text-zinc-500">(optional)</span></label>
              <input id="post-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={40} placeholder="Bandwagon member" className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
            </div>
            <div>
              <label htmlFor="post-caption" className="mb-1.5 block text-sm font-medium">Caption <span className="font-normal text-zinc-500">(optional)</span></label>
              <textarea id="post-caption" value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={2200} rows={3} placeholder="Add a caption to your post" className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
              <p className="mt-1 text-right text-xs text-zinc-500">{caption.length}/2200</p>
            </div>
          </div>

          {isGenerating && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Generating and publishing your video. Keep this window open.</p>}
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"><p>{error}</p>{billingUrl && <a href={billingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold underline underline-offset-2">Open AI Gateway billing settings</a>}</div>}
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isGenerating} className="flex-1 rounded-full border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 hover:text-zinc-950">Cancel</Button>
            <Button type="submit" disabled={prompt.trim().length < 8 || isGenerating} className="flex-1 rounded-full bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50">
              {isGenerating ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Generating...</> : <><Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />Generate &amp; post</>}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
