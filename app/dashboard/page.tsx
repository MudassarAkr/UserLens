import { redirect } from 'next/navigation';
import { requireUserProfile } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardRedirectPage() {
  const { profile } = await requireUserProfile();

  if (!profile.onboarding_completed) {
    redirect('/onboarding');
  }

  redirect(`/${profile.role}/dashboard`);
}
