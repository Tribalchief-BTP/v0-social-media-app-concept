'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';

export function MembershipPinForm() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/membership/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setError(result?.error ?? 'Could not sign in. Please try again.');
        return;
      }

      setPin('');
      router.replace('/membership/payment');
      router.refresh();
    } catch {
      setError('Could not sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="membership-pin" className="text-sm font-semibold text-emerald-50">Membership pincode</label>
        <div className="relative">
          <input
            id="membership-pin"
            name="pin"
            type={isVisible ? 'text' : 'password'}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={pin}
            onChange={(event) => setPin(event.target.value)}
            required
            minLength={20}
            maxLength={128}
            className="min-h-12 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 pr-12 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-500 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            aria-describedby={error ? 'membership-pin-error' : undefined}
          />
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            aria-label={isVisible ? 'Hide membership pincode' : 'Show membership pincode'}
            aria-pressed={isVisible}
            className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center rounded-r-xl text-amber-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300"
          >
            {isVisible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
      {error && <p id="membership-pin-error" role="alert" className="rounded-xl border border-rose-300/30 bg-rose-950/30 px-3.5 py-3 text-sm text-rose-100">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting || pin.length < 20}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 px-5 py-3 text-sm font-black text-[#152218] shadow-lg shadow-amber-950/20 transition hover:from-amber-200 hover:to-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#103a2a] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking pincode</> : 'Continue to members area'}
      </button>
    </form>
  );
}
