'use client';

import { onIdTokenChanged } from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import { getFirebaseAuth } from '@/lib/firebase/client';
import { clearFirebaseSession, syncFirebaseSession } from '@/lib/firebase/session';

const SessionErrorContext = createContext<string | null>(null);

export function useAuthSessionError() {
  return useContext(SessionErrorContext);
}

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void Promise.resolve()
      .then(() => {
        if (active) {
          let hasInitialAuthState = false;
          unsubscribe = onIdTokenChanged(getFirebaseAuth(), async (user) => {
            try {
              const isInitialAuthState = !hasInitialAuthState;
              hasInitialAuthState = true;

              if (user) {
                await syncFirebaseSession(user);
              } else if (!isInitialAuthState) {
                await clearFirebaseSession();
              }
              if (active) setSessionError(null);
            } catch (error) {
              if (active) {
                setSessionError(error instanceof Error ? error.message : 'Unable to sync your session.');
              }
            }
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setSessionError(error instanceof Error ? error.message : 'Firebase is not configured.');
        }
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return (
    <SessionErrorContext.Provider value={sessionError}>
      {sessionError && (
        <div role="alert" className="fixed bottom-4 left-4 right-4 z-[100] mx-auto max-w-xl rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 shadow-lg">
          {sessionError}
        </div>
      )}
      {children}
    </SessionErrorContext.Provider>
  );
}
