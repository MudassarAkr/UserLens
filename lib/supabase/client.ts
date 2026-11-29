'use client';

import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';
import { getFirebaseAuth } from '@/lib/firebase/client';
import type { Database } from './database.types';
import { getSupabaseConfig } from './config';

let browserClient: SupabaseClient<Database> | undefined;

export function createClient() {
  if (browserClient) {
    return browserClient;
  }

  const { url, publishableKey } = getSupabaseConfig();
  browserClient = createSupabaseClient<Database>(url, publishableKey, {
    accessToken: async () => getFirebaseAuth().currentUser?.getIdToken() ?? null,
  });
  return browserClient;
}
