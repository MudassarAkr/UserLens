'use client';

import type { User } from 'firebase/auth';

export async function syncFirebaseSession(user: User) {
  let idToken = await user.getIdToken();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const response = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });

    if (response.status === 202) {
      if (attempt === 0) {
        idToken = await user.getIdToken(true);
        continue;
      }
      throw new Error('Firebase custom claims did not refresh. Sign out and sign in again.');
    }

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error || 'Unable to establish a secure sign-in session.');
    }

    return;
  }

  throw new Error('Unable to refresh your Firebase authentication claims.');
}

export async function clearFirebaseSession() {
  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'clear' }),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || `Unable to clear the server sign-in session (HTTP ${response.status}).`);
  }
}
