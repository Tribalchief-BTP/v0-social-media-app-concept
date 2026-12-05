'use client';

import { useRef, useState } from 'react';
import { LoaderCircle, Upload, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { CommunityPost } from '@/components/community-feed';

type UploadStatus = 'uploading' | 'processing' | 'complete' | 'error';

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPostSuccess: (post: CommunityPost) => void;
}

const statusMessages: Record<UploadStatus, string> = {
  uploading: 'Your post is uploading. You can keep browsing while it finishes.',
  processing: 'Your post is processing. It will appear in the feed shortly.',
  complete: 'Your post is shared and ready to view.',
  error: 'Something went wrong while uploading your post. Please try again.',
};

function announceUploadStatus(status: UploadStatus) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const utterance = new SpeechSynthesisUtterance(statusMessages[status]);
  const voices = window.speechSynthesis.getVoices();
  const djHottyVoice = voices.find((voice) => voice.name.toLowerCase().replace(/[\s_-]/g, '') === 'djhotty2fyre');
  const englishVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith('en'));
  const selectedVoice = djHottyVoice ?? englishVoice;

  if (selectedVoice) utterance.voice = selectedVoice;
  utterance.volume = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function UploadModal({ open, onOpenChange, onPostSuccess }: UploadModalProps) {
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedBytes, setUploadedBytes] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus | null>(null);
  const [isStatusDismissed, setIsStatusDismissed] = useState(false);
  const maxUploadVideoBytes = 700 * 1024 * 1024;
  const maxUploadImageBytes = 4 * 1024 * 1024;
  const uploadChunkConcurrency = 3;

  const resetForm = () => {
    setMediaFile(null);
    if (mediaInputRef.current) mediaInputRef.current.value = '';
    setCaption('');
    setDisplayName('');
    setError(null);
    setUploadedBytes(0);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!mediaFile) {
      setError('Choose a photo or MP4 video to upload.');
      return;
    }
    if (mediaFile.type.startsWith('image/') && mediaFile.size > maxUploadImageBytes) {
      setError('Choose a photo that is 4 MB or smaller.');
      return;
    }
    if (!mediaFile.type.startsWith('image/') && mediaFile.type !== 'video/mp4') {
      setError('Choose a JPG, PNG, WebP, or MP4 file.');
      return;
    }
    if (mediaFile.type === 'video/mp4' && mediaFile.size > maxUploadVideoBytes) {
      setError('Choose an MP4 video that is 700 MB or smaller.');
      return;
    }

    setIsUploading(true);
    setUploadedBytes(0);
    setIsStatusDismissed(false);
    setUploadStatus('uploading');
    announceUploadStatus('uploading');

    try {
      if (mediaFile.type.startsWith('image/')) {
        const formData = new FormData();
        formData.set('image', mediaFile);
        formData.set('displayName', displayName.trim());
        formData.set('caption', caption.trim());
        const response = await fetch('/api/posts/images', { method: 'POST', body: formData });
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.post) {
          throw new Error(result?.error ?? `Photo upload failed with HTTP ${response.status}. Please try again.`);
        }
        setUploadStatus('complete');
        announceUploadStatus('complete');
        onPostSuccess(result.post as CommunityPost);
        resetForm();
        onOpenChange(false);
        return;
      }

      const startResponse = await fetch('/api/posts/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalSize: mediaFile.size,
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
          const chunk = mediaFile.slice(start, Math.min(start + upload.chunkSize, mediaFile.size));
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

      setUploadStatus('processing');
      announceUploadStatus('processing');
      const completeResponse = await fetch(`/api/posts/uploads/${upload.uploadId}/complete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${upload.uploadToken}` },
      });
      const result = await completeResponse.json().catch(() => null);
      if (!completeResponse.ok || !result) {
        throw new Error(result?.error ?? `Video publishing failed with HTTP ${completeResponse.status}. Please retry.`);
      }

      setUploadStatus('complete');
      announceUploadStatus('complete');
      onPostSuccess(result.post as CommunityPost);
      resetForm();
      onOpenChange(false);
    } catch {
      const message = 'Something went wrong while uploading your post. Please try again.';
      setError(message);
      setUploadStatus('error');
      setIsStatusDismissed(false);
      announceUploadStatus('error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  const progress = mediaFile ? Math.min(100, Math.round((uploadedBytes / mediaFile.size) * 100)) : 0;
  const statusLabel = uploadStatus ? statusMessages[uploadStatus] : '';

  return (
    <>
      <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto border-zinc-200 bg-white text-zinc-950 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Create a post</DialogTitle>
            <DialogDescription className="text-sm text-zinc-600">Share a photo or video with your community.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <p id="video-upload-help" className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm leading-6 text-emerald-950">Choose a JPG, PNG, WebP photo or MP4 video, add a name and caption, then share it with the members. Video uploads can continue while you browse. Keep this page open until upload finishes.</p>
              <label htmlFor="media-file" className="text-sm font-medium">Photo or video</label>
              <input
                id="media-file"
                ref={mediaInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4,.jpg,.jpeg,.png,.webp,.mp4"
                aria-describedby="video-upload-help"
                disabled={isUploading}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0] ?? null;
                  const maxSize = file?.type.startsWith('image/') ? maxUploadImageBytes : maxUploadVideoBytes;
                  if (file && file.size > maxSize) {
                    event.currentTarget.value = '';
                    setMediaFile(null);
                    setError(file.type.startsWith('image/') ? 'Choose a photo that is 4 MB or smaller.' : 'Choose an MP4 video that is 700 MB or smaller.');
                    return;
                  }
                  setMediaFile(file);
                  setError(null);
                }}
                className="block w-full cursor-pointer rounded-xl border border-zinc-300 bg-white text-sm text-zinc-700 file:mr-4 file:border-0 file:bg-emerald-50 file:px-4 file:py-3 file:font-semibold file:text-emerald-900 hover:file:bg-emerald-100 disabled:opacity-50"
              />
              {mediaFile && <p className="text-xs text-zinc-600">Selected: {mediaFile.name} · {(mediaFile.size / (1024 * 1024)).toFixed(1)} MB of {mediaFile.type.startsWith('image/') ? '4 MB' : '700 MB'}</p>}
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label htmlFor="post-name" className="mb-1.5 block text-sm font-medium">Display name <span className="font-normal text-zinc-500">(optional)</span></label>
                <input id="post-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={40} placeholder="Visitor's post" className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
              </div>
              <div>
                <label htmlFor="post-caption" className="mb-1.5 block text-sm font-medium">Caption <span className="font-normal text-zinc-500">(optional)</span></label>
                <textarea id="post-caption" value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={2200} rows={3} placeholder="Add a caption to your post" className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
                <p className="mt-1 text-right text-xs text-zinc-500">{caption.length}/2200</p>
              </div>
            </div>

            {uploadStatus && (
              <div role="status" aria-live="polite" className={`rounded-xl border px-3.5 py-3 text-sm ${uploadStatus === 'error' ? 'border-red-200 bg-red-50 text-red-800' : uploadStatus === 'complete' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-emerald-100 bg-emerald-50 text-emerald-900'}`}>
                <div className="flex items-center gap-2">
                  {(uploadStatus === 'uploading' || uploadStatus === 'processing') && <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />}
                  <span>{statusLabel}</span>
                </div>
                {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
                  <div className="mt-2 flex items-center gap-2">
                    <progress className="h-2 w-full accent-emerald-700" value={progress} max={100} aria-label="Post upload progress" />
                    <span className="min-w-10 text-right text-xs tabular-nums">{progress}%</span>
                  </div>
                )}
              </div>
            )}
            {error && uploadStatus !== 'error' && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{error}</div>}
            <div className="flex gap-3 pt-1">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1 rounded-full border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 hover:text-zinc-950">{isUploading ? 'Hide upload' : 'Cancel'}</Button>
              <Button type="submit" disabled={!mediaFile || isUploading} className="flex-1 rounded-full bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50">
                {isUploading ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Uploading...</> : <><Upload className="mr-2 h-4 w-4" aria-hidden="true" />Upload &amp; share</>}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {!open && uploadStatus && !isStatusDismissed && (
        <div role="status" aria-live="polite" className={`fixed inset-x-4 bottom-4 z-40 mx-auto max-w-lg rounded-2xl border p-4 shadow-xl ${uploadStatus === 'error' ? 'border-red-200 bg-white text-red-800' : 'border-emerald-200 bg-white text-emerald-950'}`}>
          <div className="flex items-start gap-3">
            {(uploadStatus === 'uploading' || uploadStatus === 'processing') && <LoaderCircle className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-emerald-700" aria-hidden="true" />}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{statusLabel}</p>
              {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
                <div className="mt-2 flex items-center gap-2">
                  <progress className="h-2 w-full accent-emerald-700" value={progress} max={100} aria-label="Post upload progress" />
                  <span className="min-w-10 text-right text-xs tabular-nums">{progress}%</span>
                </div>
              )}
            </div>
            <button type="button" onClick={() => setIsStatusDismissed(true)} aria-label="Dismiss upload status" className="rounded-full p-1 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
