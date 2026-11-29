import { redirect } from 'next/navigation';
import { getFirebaseAdminAuth } from '@/lib/firebase/admin';
import { getFirebaseSessionCookie, createClient } from './server';

export async function requireUserProfile() {
  const firebaseIdToken = await getFirebaseSessionCookie();
  if (!firebaseIdToken) {
    redirect('/login');
  }

  let user;
  try {
    user = await getFirebaseAdminAuth().verifyIdToken(firebaseIdToken, true);
  } catch {
    redirect('/login');
  }

  if (!user.email_verified) {
    redirect('/verify-email');
  }

  const supabase = await createClient(firebaseIdToken);
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, role, country, bio, onboarding_completed, created_at, updated_at')
    .eq('id', user.uid)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Unable to load the user profile: ${profileError.message}`);
  }

  if (!profile) {
    redirect('/choose-role');
  }

  return { user, profile };
}

export async function requireFirebaseUser() {
  const firebaseIdToken = await getFirebaseSessionCookie();
  if (!firebaseIdToken) {
    redirect('/login');
  }

  let user;
  try {
    user = await getFirebaseAdminAuth().verifyIdToken(firebaseIdToken, true);
  } catch {
    redirect('/login');
  }

  if (!user.email_verified) {
    redirect('/verify-email');
  }
  return user;
}
