import { redirect } from 'next/navigation';
import { createClient } from './server';

export async function requireUserProfile() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(`Unable to verify the current user: ${userError.message}`);
  }

  if (!user) {
    redirect('/login');
  }

  if (!user.email_confirmed_at) {
    redirect('/verify-email');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, role, country, bio, onboarding_completed, created_at, updated_at')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load the user profile: ${profileError.message}`);
  }

  if (!profile) {
    throw new Error('No application profile exists for the signed-in user.');
  }

  return { user, profile };
}
