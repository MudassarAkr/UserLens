import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SignOutButton } from '@/components/auth/AuthForms';
import { requireUserProfile } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function TesterDashboardPage() {
  const { profile } = await requireUserProfile();

  if (profile.role !== 'tester') {
    redirect('/dashboard');
  }
  if (!profile.onboarding_completed) {
    redirect('/onboarding');
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-10 sm:px-10">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="text-xl font-bold text-[#4B086D]">UserLens</Link>
          <SignOutButton />
        </header>
        <section className="mt-16 rounded-3xl bg-white p-8 shadow-sm sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#777781]">Tester dashboard</p>
          <h1 className="mt-3 text-3xl font-semibold text-[#202129]">Welcome, {profile.full_name}</h1>
          <p className="mt-3 max-w-xl text-[#70717b]">
            Your tester profile is ready. Assignment discovery will be available in the next phase.
          </p>
        </section>
      </div>
    </main>
  );
}
