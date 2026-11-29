import { NextResponse, type NextRequest } from 'next/server';
import { getFirebaseAdminAuth } from '@/lib/firebase/admin';

export const runtime = 'nodejs';

const sessionCookieName = 'firebase_id_token';

function clearSessionResponse() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookieName, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function POST(request: NextRequest) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  if (body.action === 'clear') {
    return clearSessionResponse();
  }

  const idToken = body.idToken;
  if (typeof idToken !== 'string' || idToken.length > 10_000) {
    return NextResponse.json({ error: 'A valid Firebase ID token is required.' }, { status: 400 });
  }

  try {
    const auth = getFirebaseAdminAuth();
    const decodedToken = await auth.verifyIdToken(idToken, true);

    if (!decodedToken.role) {
      const user = await auth.getUser(decodedToken.uid);
      await auth.setCustomUserClaims(decodedToken.uid, {
        ...user.customClaims,
        role: 'authenticated',
      });

      return NextResponse.json({ refreshToken: true }, { status: 202 });
    }

    if (decodedToken.role !== 'authenticated') {
      return NextResponse.json({ error: 'The Firebase token has an invalid role claim.' }, { status: 403 });
    }

    const expiresInSeconds = decodedToken.exp - Math.floor(Date.now() / 1000);
    if (expiresInSeconds <= 0) {
      return NextResponse.json({ error: 'The Firebase ID token has expired.' }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true });

    response.cookies.set(sessionCookieName, idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: expiresInSeconds,
    });
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('Firebase session creation failed:', error);
    return NextResponse.json({ error: 'Unable to create a secure sign-in session.' }, { status: 401 });
  }
}

export async function DELETE() {
  return clearSessionResponse();
}
