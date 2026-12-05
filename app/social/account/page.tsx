import type { Metadata } from 'next';
import { SocialAuth } from '@/components/social-auth';

export const metadata: Metadata = {
  title: 'Create a social profile — Championbandwagon',
  description: 'Create a Championbandwagon profile with email verification to post, react, and comment in the community.',
};

export default function SocialAccountPage() {
  return (
    <main className="fixed inset-0 overflow-y-auto bg-[#f6f7f5] px-4 py-8 text-zinc-950 sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-xl">
        <header className="mb-7">
          <a href="/social" className="text-sm font-bold text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">Championbandwagon · Social</a>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Member profiles</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">A real profile. Your community.</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">Set up your own account and verify your email. No sample or automated member accounts are used.</p>
        </header>
        <SocialAuth />
      </div>
    </main>
  );
}
