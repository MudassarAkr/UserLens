import { SignupForm } from '@/components/auth/AuthForms';
import type { AppRole } from '@/lib/supabase/database.types';

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const defaultRole: AppRole = role === 'tester' ? 'tester' : 'owner';

  return <SignupForm defaultRole={defaultRole} />;
}
