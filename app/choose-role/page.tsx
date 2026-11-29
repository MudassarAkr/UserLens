import { redirect } from 'next/navigation';
import { ChooseRoleForm } from '@/components/auth/AuthForms';
import { requireFirebaseUser } from '@/lib/supabase/auth';
import { createClient, getFirebaseSessionCookie } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function ChooseRolePage() {
  const user = await requireFirebaseUser();
  const firebaseIdToken = await getFirebaseSessionCookie();

  if (!firebaseIdToken) {
    redirect('/login');
  }

  const supabase = await createClient(firebaseIdToken);
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.uid)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to check your profile: ${error.message}`);
  }
  if (profile) {
    redirect('/dashboard');
  }

  return <ChooseRoleForm fullName={user.name || user.email || ''} />;
}
