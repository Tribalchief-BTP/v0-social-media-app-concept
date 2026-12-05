'use client';

import { useRef, useState } from 'react';
import { Clapperboard, LoaderCircle, Sparkles, Upload } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { CommunityPost } from '@/components/community-feed';

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPostSuccess: (post: CommunityPost) => void;
}

export function UploadModal({ open, onOpenChange, onPostSuccess }: UploadModalProps) {
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<'upload' | 'generate'>('upload');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [billingUrl, setBillingUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedBytes, setUploadedBytes] = useState(0);
  const isBusy = isGenerating || isUploading;
  const maxUploadVideoBytes = 700 * 1024 * 1024;
  const uploadChunkConcurrency = 3;

  const resetForm = () => {
    setMode('upload');
    setVideoFile(null);
    if (videoInputRef.current) videoInputRef.current.value = '';
    setPrompt('');
    setCaption('');
    setDisplayName('');
    setError(null);
    setBillingUrl(null);
    setUploadedBytes(0);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setBillingUrl(null);

    if (mode === 'upload') {
      if (!videoFile) {
        setError('Choose an MP4 video to upload.');
        return;
      }

      setIsUploading(true);
      setUploadedBytes(0);
      try {
        const startResponse = await fetch('/api/posts/uploads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            totalSize: videoFile.size,
            displayName: displayName.trim(),
            caption: caption.trim(),
          }),
        });
        const upload = await startResponse.json().catch(() => null);
        if (!startResponse.ok || !upload) {
          throw new Error(upload?.error ?? `Upload setup failed with HTTP ${startResponse.status}. Please try again.`);
        }

        let completedBytes = 0;
        for (let firstIndex = 0; firstIndex < upload.chunkCount; firstIndex += uploadChunkConcurrency) {
          const chunkIndexes = Array.from(
            { length: Math.min(uploadChunkConcurrency, upload.chunkCount - firstIndex) },
            (_, offset) => firstIndex + offset,
          );
          await Promise.all(chunkIndexes.map(async (chunkIndex: number) => {
            const start = chunkIndex * upload.chunkSize;
            const chunk = videoFile.slice(start, Math.min(start + upload.chunkSize, videoFile.size));
            const chunkResponse = await fetch(`/api/posts/uploads/${upload.uploadId}/chunks/${chunkIndex}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/octet-stream',
                Authorization: `Bearer ${upload.uploadToken}`,
              },
              body: chunk,
            });
            const chunkResult = await chunkResponse.json().catch(() => null);
            if (!chunkResponse.ok || !chunkResult) {
              throw new Error(chunkResult?.error ?? `Uploading video part ${chunkIndex + 1} failed with HTTP ${chunkResponse.status}. Please retry.`);
            }
            completedBytes += chunk.size;
            setUploadedBytes(completedBytes);
          }));
        }

        const completeResponse = await fetch(`/api/posts/uploads/${upload.uploadId}/complete`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${upload.uploadToken}` },
        });
        const result = await completeResponse.json().catch(() => null);
        if (!completeResponse.ok || !result) {
          throw new Error(result?.error ?? `Video publishing failed with HTTP ${completeResponse.status}. Please retry.`);
        }

        onPostSuccess(result.post as CommunityPost);
        resetForm();
        onOpenChange(false);
      } catch (uploadError) {
        setError(uploadError instanceof Error ? uploadError.message : 'Video upload failed. Please try again.');
      } finally {
        setIsUploading(false);
      }
      return;
    }

    if (prompt.trim().length < 8) {
      setError('Describe the video you want Grok to create.');
      return;
    }

    setIsGenerating(true);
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
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-zinc-200 bg-white text-zinc-950 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Create a video post</DialogTitle>
          <DialogDescription className="text-sm text-zinc-600">Upload an MP4 up to 700 MB without AI generation, or optionally generate one with Grok when billing is enabled.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <fieldset className="grid grid-cols-2 gap-2" disabled={isBusy}>
            <legend className="sr-only">Choose how to create your video post</legend>
            <label className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm transition ${mode === 'upload' ? 'border-emerald-700 bg-emerald-50 text-emerald-950' : 'border-zinc-200 bg-white text-zinc-700'}`}>
              <input type="radio" name="post-mode" value="upload" checked={mode === 'upload'} onChange={() => { setMode('upload'); setError(null); setBillingUrl(null); }} className="accent-emerald-700" />
              <span><span className="block font-semibold">Upload MP4</span><span className="block text-xs text-zinc-600">No AI billing</span></span>
            </label>
            <label className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm transition ${mode === 'generate' ? 'border-emerald-700 bg-emerald-50 text-emerald-950' : 'border-zinc-200 bg-white text-zinc-700'}`}>
              <input type="radio" name="post-mode" value="generate" checked={mode === 'generate'} onChange={() => { setMode('generate'); setError(null); setBillingUrl(null); }} className="accent-emerald-700" />
              <span><span className="block font-semibold">Generate with Grok</span><span className="block text-xs text-zinc-600">Requires billing</span></span>
            </label>
          </fieldset>

          {mode === 'upload' ? (
            <div className="flex flex-col gap-2">
              <p id="video-upload-help" className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm leading-6 text-emerald-950">Upload an MP4 up to 700 MB. It is sent in small chunks and stored in MongoDB; this path does not use AI generation. You can close this window while it uploads; keep the page open and the upload will continue.</p>
              <label htmlFor="video-file" className="text-sm font-medium">Video file (MP4)</label>
              <input
                id="video-file"
                ref={videoInputRef}
                type="file"
                accept="video/mp4,.mp4"
                aria-describedby="video-upload-help"
                disabled={isBusy}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0] ?? null;
                  if (file && file.size > maxUploadVideoBytes) {
                    event.currentTarget.value = '';
                    setVideoFile(null);
                    setError('Choose an MP4 video that is 700 MB or smaller.');
                    return;
                  }
                  setVideoFile(file);
                  setError(null);
                }}
                className="block w-full cursor-pointer rounded-xl border border-zinc-300 bg-white text-sm text-zinc-700 file:mr-4 file:border-0 file:bg-emerald-50 file:px-4 file:py-3 file:font-semibold file:text-emerald-900 hover:file:bg-emerald-100 disabled:opacity-50"
              />
              {videoFile && <p className="text-xs text-zinc-600">Selected: {videoFile.name} · {(videoFile.size / (1024 * 1024)).toFixed(1)} MB of 700 MB</p>}
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
                  <Clapperboard className="h-4 w-4" aria-hidden="true" /> Paid AI generation
                </div>
                <p className="mt-1.5 text-xs leading-5 text-amber-950/80">Grok creates a vertical 6-second clip. Generation may take a few minutes and requires active Vercel AI Gateway billing. Use Upload MP4 for the no-cost path.</p>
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
                  required={mode === 'generate'}
                  placeholder="A dramatic close-up of a championship trophy as the stadium erupts in celebration..."
                  className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
                />
                <p className="mt-1 text-right text-xs text-zinc-500">{prompt.length}/700</p>
              </div>
            </>
          )}

          <div className="flex flex-col gap-3">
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

          {isBusy && <p role="status" aria-live="polite" className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />{isUploading ? `Uploading ${(uploadedBytes / (1024 * 1024)).toFixed(1)} / ${((videoFile?.size ?? 0) / (1024 * 1024)).toFixed(1)} MB to MongoDB...` : 'Generating and publishing your video. Keep this window open.'}</p>}
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"><p>{error}</p>{billingUrl && <a href={billingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold underline underline-offset-2">Open AI Gateway billing settings</a>}</div>}
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1 rounded-full border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 hover:text-zinc-950">{isBusy ? 'Hide upload' : 'Cancel'}</Button>
            <Button type="submit" disabled={(mode === 'upload' ? !videoFile : prompt.trim().length < 8) || isBusy} className="flex-1 rounded-full bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50">
              {isUploading ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Uploading...</> : isGenerating ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Generating...</> : mode === 'upload' ? <><Upload className="mr-2 h-4 w-4" aria-hidden="true" />Upload &amp; post</> : <><Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />Generate &amp; post</>}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
