import { redirect } from 'next/navigation';
import { OnboardingForm } from '@/components/auth/OnboardingForms';
import { requireUserProfile } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  const { profile } = await requireUserProfile();

  if (profile.onboarding_completed) {
    redirect('/dashboard');
  }

  return <OnboardingForm role={profile.role} fullName={profile.full_name} />;
}
