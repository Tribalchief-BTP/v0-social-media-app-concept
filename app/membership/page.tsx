import type { Metadata } from 'next';
import Link from 'next/link';
import { MembershipPinForm } from '@/components/membership-pin-form';

export const metadata: Metadata = {
  title: 'Membership Login | Championbandwagon',
  description: 'Enter your paid membership pincode to access the Championbandwagon members area.'
};

export default function MembershipPage() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#09291e] px-4 py-10 text-white">
      <section className="w-full max-w-md rounded-3xl border border-amber-300/50 bg-[#103a2a] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.4)] sm:p-9" aria-labelledby="membership-title">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300">Championbandwagon members</p>
        <h1 id="membership-title" className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">Membership login</h1>
        <p className="mt-3 text-sm leading-6 text-emerald-100/80">Enter the membership pincode shared with you after payment to open the members area. You can view posts, react, comment, and share your own photos and videos there.</p>
        <MembershipPinForm />
        <Link href="/" className="mt-6 inline-flex min-h-10 items-center text-sm font-semibold text-amber-200 underline decoration-amber-300/50 underline-offset-4 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">Return to the title sequence</Link>
      </section>
    </main>
  );
}
