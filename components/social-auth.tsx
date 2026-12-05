'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth-client';

type AccountMode = 'sign-in' | 'sign-up';

export function SocialAuth() {
  const router = useRouter();
  const [mode, setMode] = useState<AccountMode>('sign-up');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (mode === 'sign-up') {
        const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password });
        if (result.error) {
          setError('We could not create your profile with those details. Try again or sign in to an existing account.');
          return;
        }
        setConfirmationEmail(email.trim());
        return;
      }

      const result = await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError('We could not sign you in. Check your details and verify your email address before trying again.');
        return;
      }
      router.replace('/social/profile');
      router.refresh();
    } catch {
      setError('Your request could not be completed. Please try again in a moment.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmationEmail) {
    return (
      <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="verification-title">
        <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800" aria-hidden="true">
          <span className="text-xl font-bold">@</span>
        </div>
        <h2 id="verification-title" className="text-xl font-semibold tracking-tight">Check your inbox</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          We sent a verification link to <strong className="break-all text-zinc-900">{confirmationEmail}</strong>. Verify your email before signing in or sharing a post.
        </p>
        <Button type="button" variant="outline" className="mt-6 rounded-full" onClick={() => { setConfirmationEmail(''); setMode('sign-in'); }}>
          Back to sign in
        </Button>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="account-title">
      <div className="flex flex-wrap gap-2 rounded-full bg-zinc-100 p-1" role="group" aria-label="Choose an account action">
        <button type="button" aria-pressed={mode === 'sign-up'} onClick={() => { setMode('sign-up'); setError(''); }} className={`min-h-10 flex-1 rounded-full px-4 text-sm font-semibold transition ${mode === 'sign-up' ? 'bg-white text-emerald-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'}`}>
          Create profile
        </button>
        <button type="button" aria-pressed={mode === 'sign-in'} onClick={() => { setMode('sign-in'); setError(''); }} className={`min-h-10 flex-1 rounded-full px-4 text-sm font-semibold transition ${mode === 'sign-in' ? 'bg-white text-emerald-900 shadow-sm' : 'text-zinc-600 hover:text-zinc-900'}`}>
          Sign in
        </button>
      </div>

      <h2 id="account-title" className="mt-6 text-2xl font-semibold tracking-tight">{mode === 'sign-up' ? 'Join the conversation' : 'Welcome back'}</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-600">
        {mode === 'sign-up' ? 'Create your profile with an email address you can verify. Verified members can post, react, and comment.' : 'Sign in with your verified email to continue to your profile.'}
      </p>

      <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 flex flex-col gap-4">
        {mode === 'sign-up' && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="social-account-name">Display name</Label>
            <Input id="social-account-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} minLength={2} required placeholder="Your name" />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="social-account-email">Email address</Label>
          <Input id="social-account-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required placeholder="you@example.com" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="social-account-password">Password</Label>
          <Input id="social-account-password" name="password" type="password" autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={mode === 'sign-up' ? 10 : undefined} maxLength={128} required placeholder={mode === 'sign-up' ? 'At least 10 characters' : 'Your password'} aria-describedby={mode === 'sign-up' ? 'social-password-help' : undefined} />
          {mode === 'sign-up' && <p id="social-password-help" className="text-xs text-zinc-500">Use at least 10 characters.</p>}
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">{error}</p>}
        <Button type="submit" disabled={isSubmitting || !email.trim() || !password || (mode === 'sign-up' && !name.trim())} className="min-h-11 rounded-full bg-emerald-800 text-white hover:bg-emerald-900">
          {isSubmitting ? 'Please wait…' : mode === 'sign-up' ? 'Create profile' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-5 text-center text-xs leading-5 text-zinc-500">By joining, you agree to keep your profile and posts respectful and authentic.</p>
      <Link href="/social" className="mt-5 inline-flex text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline">Back to the social page</Link>
    </section>
  );
}
