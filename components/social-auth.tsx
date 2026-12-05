'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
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
  const [verificationNotice, setVerificationNotice] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [showEmail, setShowEmail] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  async function handleResendVerification() {
    setVerificationNotice('');
    setIsResendingVerification(true);

    try {
      const result = await authClient.sendVerificationEmail({
        email: confirmationEmail,
        callbackURL: '/social/profile',
      });
      setVerificationNotice(
        result.error
          ? 'We could not send a new link. Please try again in a moment.'
          : 'A fresh verification link is on its way. Check your inbox and spam folder.',
      );
    } catch {
      setVerificationNotice('We could not send a new link. Please try again in a moment.');
    } finally {
      setIsResendingVerification(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (mode === 'sign-up') {
        const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password, callbackURL: '/social/profile' });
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
      <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-white via-white to-amber-50/70 p-6 shadow-[0_16px_45px_-30px_rgba(161,98,7,0.3)] ring-1 ring-slate-200/70 sm:p-8" aria-labelledby="verification-title">
        <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800" aria-hidden="true">
          <span className="text-xl font-bold">@</span>
        </div>
        <h2 id="verification-title" className="text-xl font-semibold tracking-tight">Check your inbox</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          We sent a verification link to <strong className="break-all text-zinc-900">{confirmationEmail}</strong>. Verify your email before signing in or sharing a post. Check your spam folder if you do not see it.
        </p>
        {verificationNotice && <p role="status" aria-live="polite" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">{verificationNotice}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button type="button" disabled={isResendingVerification} onClick={() => void handleResendVerification()} className="rounded-full bg-emerald-700 text-white hover:bg-emerald-800">
            {isResendingVerification ? 'Sending link…' : 'Resend verification email'}
          </Button>
          <Button type="button" variant="outline" className="rounded-full" onClick={() => { setConfirmationEmail(''); setVerificationNotice(''); setMode('sign-in'); }}>
            Back to sign in
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-white via-white to-amber-50/70 p-6 shadow-[0_16px_45px_-30px_rgba(161,98,7,0.3)] ring-1 ring-slate-200/70 sm:p-8" aria-labelledby="account-title">
      <div className="flex flex-wrap gap-2 rounded-full bg-zinc-100 p-1" role="group" aria-label="Choose an account action">
        <button type="button" aria-pressed={mode === 'sign-up'} onClick={() => { setMode('sign-up'); setError(''); }} className={`min-h-10 flex-1 rounded-full px-4 text-sm font-semibold transition ${mode === 'sign-up' ? 'bg-gradient-to-r from-amber-100 to-yellow-50 text-amber-950 shadow-sm ring-1 ring-amber-200' : 'text-zinc-600 hover:text-zinc-900'}`}>
          Sign up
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
          <div className="relative">
            <Input id="social-account-email" name="email" type={showEmail ? 'email' : 'password'} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required placeholder="you@example.com" className="pr-12" />
            <button type="button" onClick={() => setShowEmail((visible) => !visible)} aria-label={showEmail ? 'Hide email address' : 'Show email address'} aria-pressed={!showEmail} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-zinc-500 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
              {showEmail ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="social-account-password">Password</Label>
          <div className="relative">
            <Input id="social-account-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={mode === 'sign-up' ? 10 : undefined} maxLength={128} required placeholder={mode === 'sign-up' ? 'At least 10 characters' : 'Your password'} aria-describedby={mode === 'sign-up' ? 'social-password-help' : undefined} className="pr-12" />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-zinc-500 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
              {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </div>
          {mode === 'sign-up' && <p id="social-password-help" className="text-xs text-zinc-500">Use at least 10 characters.</p>}
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">{error}</p>}
        <Button type="submit" disabled={isSubmitting || !email.trim() || !password || (mode === 'sign-up' && !name.trim())} className="min-h-11 rounded-full bg-gradient-to-r from-yellow-400 to-amber-400 font-bold text-amber-950 shadow-sm ring-1 ring-amber-500/30 hover:from-yellow-300 hover:to-amber-300">
          {isSubmitting ? 'Please wait…' : mode === 'sign-up' ? 'Create profile' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-5 text-center text-xs leading-5 text-zinc-500">By joining, you agree to keep your profile and posts respectful and authentic.</p>
      <Link href="/social" className="mt-5 inline-flex text-sm font-semibold text-emerald-800 underline-offset-4 hover:underline">Back to the social page</Link>
    </section>
  );
}
