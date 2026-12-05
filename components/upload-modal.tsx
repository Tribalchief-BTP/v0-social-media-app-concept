'use client';

import { useEffect, useRef, useState } from 'react';
import { upload } from '@vercel/blob/client';
import { ImagePlus, LoaderCircle, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { CommunityPost } from '@/components/community-feed';

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploadSuccess: (post: CommunityPost) => void;
}

const acceptedTypes = 'image/jpeg,image/png,image/gif,image/webp,image/avif,image/heic,video/mp4,video/webm,video/quicktime';

export function UploadModal({ open, onOpenChange, onUploadSuccess }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const selectFile = (selectedFile?: File) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith('image/') && !selectedFile.type.startsWith('video/')) {
      setError('Choose an image or video file.');
      return;
    }
    setFile(selectedFile);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      setError('Choose a photo or video to share.');
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const blob = await upload(file.name, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
      });
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: displayName.trim() || 'Bandwagon member',
          caption: caption.trim(),
          storageUrl: blob.url,
          contentType: file.type.startsWith('video/') ? 'video' : 'image',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Could not publish your post.');
      onUploadSuccess(result.post as CommunityPost);
      setFile(null);
      setCaption('');
      setDisplayName('');
      if (inputRef.current) inputRef.current.value = '';
      onOpenChange(false);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    if (isUploading) return;
    setFile(null);
    setCaption('');
    setDisplayName('');
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-zinc-200 bg-white text-zinc-950 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Create a post</DialogTitle>
          <p className="text-sm text-zinc-600">Share a moment with the public community.</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              ref={inputRef}
              id="post-media"
              type="file"
              accept={acceptedTypes}
              onChange={(event) => selectFile(event.target.files?.[0])}
              className="sr-only"
            />
            <label
              htmlFor="post-media"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                selectFile(event.dataTransfer.files?.[0]);
              }}
              className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-5 py-6 text-center transition hover:border-emerald-600 hover:bg-emerald-50/40 focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-700"
            >
              <ImagePlus className="mb-2 h-6 w-6 text-emerald-700" aria-hidden="true" />
              <span className="text-sm font-semibold">{file ? 'Choose a different photo or video' : 'Select or drop a photo or video'}</span>
              <span className="mt-1 text-xs text-zinc-500">JPG, PNG, GIF, WebP, MP4, WebM, or MOV</span>
            </label>
          </div>

          {preview && file && (
            <div className="relative overflow-hidden rounded-2xl bg-zinc-100">
              <button type="button" onClick={() => setFile(null)} aria-label="Remove selected media" className="absolute right-2 top-2 z-10 rounded-full bg-black/65 p-2 text-white hover:bg-black">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              {file.type.startsWith('video/') ? (
                <video src={preview} controls playsInline className="max-h-64 w-full object-contain" />
              ) : (
                <img src={preview} alt="Selected post preview" className="max-h-64 w-full object-contain" />
              )}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label htmlFor="post-name" className="mb-1.5 block text-sm font-medium">Display name <span className="font-normal text-zinc-500">(optional)</span></label>
              <input id="post-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={40} placeholder="Bandwagon member" className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
            </div>
            <div>
              <label htmlFor="post-caption" className="mb-1.5 block text-sm font-medium">Caption</label>
              <textarea id="post-caption" value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={2200} rows={4} placeholder="What would you like to share?" className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
              <p className="mt-1 text-right text-xs text-zinc-500">{caption.length}/2200</p>
            </div>
          </div>

          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{error}</p>}
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" onClick={handleClose} disabled={isUploading} className="flex-1 rounded-full border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 hover:text-zinc-950">Cancel</Button>
            <Button type="submit" disabled={!file || isUploading} className="flex-1 rounded-full bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50">
              {isUploading ? <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Publishing...</> : 'Share post'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
