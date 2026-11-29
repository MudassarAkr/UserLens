import 'server-only';

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { Database } from './database.types';
import { getSupabaseConfig } from './config';

export async function createClient(firebaseSession: string) {
  const { url, publishableKey } = getSupabaseConfig();

  return createSupabaseClient<Database>(url, publishableKey, {
    accessToken: async () => firebaseSession,
  });
}

export async function getFirebaseSessionCookie() {
  const cookieStore = await cookies();
  return cookieStore.get('firebase_id_token')?.value ?? null;
}
