import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { OwnerPinForm } from '@/components/owner-pin-form';
import { hasOwnerSession, OWNER_SESSION_COOKIE } from '@/lib/owner-session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Owner sign in | Championbandwagon',
  description: 'Private owner access for community video moderation.',
};

export default async function OwnerLoginPage() {
  const cookieStore = await cookies();
  if (hasOwnerSession(cookieStore.get(OWNER_SESSION_COOKIE)?.value)) redirect('/');

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-zinc-950 px-4 py-10 text-zinc-950">
      <section className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Championbandwagon</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Owner sign in</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600">Enter your private owner code to review and remove community videos.</p>
        <OwnerPinForm />
      </section>
    </main>
  );
}
