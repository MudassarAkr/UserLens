'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getFirebaseAuth, createGoogleProvider } from '@/lib/firebase/client';
import { clearFirebaseSession, syncFirebaseSession } from '@/lib/firebase/session';
import { createClient } from '@/lib/supabase/client';
import type { AppRole } from '@/lib/supabase/database.types';

const passwordSchema = z
  .string()
  .min(12, 'Use at least 12 characters.')
  .regex(/[a-z]/, 'Include a lowercase letter.')
  .regex(/[A-Z]/, 'Include an uppercase letter.')
  .regex(/[0-9]/, 'Include a number.');

const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: passwordSchema,
  role: z.enum(['owner', 'tester']),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

const emailSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

type SignupValues = z.infer<typeof signupSchema>;
type LoginValues = z.infer<typeof loginSchema>;
type EmailValues = z.infer<typeof emailSchema>;

const inputClass =
  'w-full rounded-xl border border-[#dedee7] bg-white px-4 py-3 text-sm text-[#202129] outline-none transition focus:border-[#4B086D] focus:ring-2 focus:ring-[#4B086D]/15';
const buttonClass =
  'w-full rounded-full bg-[#211f26] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#39353f] disabled:cursor-not-allowed disabled:opacity-60';

function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f5f7ff] via-[#f2effb] to-[#fbf8f2] px-5 py-16">
      <section className="w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-7 shadow-[0_24px_70px_rgba(47,44,74,0.12)] sm:p-9">
        <Link
          href="/"
          className="mb-9 inline-block bg-gradient-to-r from-[#4B086D] to-[#829bff] bg-clip-text text-xl font-bold text-transparent"
        >
          UserLens
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-[#202129]">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-[#70717b]">{description}</p>
        <div className="mt-7">{children}</div>
      </section>
    </main>
  );
}

function FieldError({ children }: { children?: string }) {
  return children ? <p className="mt-1.5 text-xs text-red-600">{children}</p> : null;
}

function FormAlert({ children, success = false }: { children: string; success?: boolean }) {
  return (
    <p
      role={success ? 'status' : 'alert'}
      className={`rounded-xl px-4 py-3 text-sm ${
        success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
      }`}
    >
      {children}
    </p>
  );
}

function GoogleAuthButton({
  action,
  loading,
  disabled,
  onClick,
}: {
  action: 'Sign in' | 'Sign up';
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-center gap-3 rounded-full border border-[#dedee7] bg-white px-5 py-3 text-sm font-semibold text-[#383740] transition hover:bg-[#faf9fc] disabled:cursor-not-allowed disabled:opacity-60"
      onClick={onClick}
      disabled={disabled}
      aria-busy={loading}
    >
      {!loading && (
        <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.66 5.95c4.47-4.13 7.11-10.22 7.11-17.6Z" />
          <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.66-5.95c-2.13 1.43-4.86 2.28-8.24 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
        </svg>
      )}
      {loading ? 'Connecting to Google…' : `${action} with Google`}
    </button>
  );
}

async function getProfile(userId: string) {
  const { data, error } = await createClient()
    .from('profiles')
    .select('id, full_name, role, country, bio, onboarding_completed, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load your profile: ${error.message}`);
  }
  return data;
}

async function createProfile(userId: string, fullName: string, role: AppRole) {
  const user = getFirebaseAuth().currentUser;
  if (!user || user.uid !== userId) {
    throw new Error('Your Firebase sign-in session is no longer active. Please sign in again.');
  }
  await syncFirebaseSession(user);
  const { error } = await createClient().rpc('create_user_profile', {
    p_full_name: fullName,
    p_role: role,
  });
  if (error) {
    throw new Error(`Unable to create your profile: ${error.message}`);
  }
  return userId;
}

async function routeSignedInUser(
  userId: string,
  router: ReturnType<typeof useRouter>,
) {
  const profile = await getProfile(userId);
  router.replace(profile ? '/dashboard' : '/choose-role');
  router.refresh();
}

async function signOutAndClearSession() {
  await signOut(getFirebaseAuth());
  await clearFirebaseSession();
}

export function SignupForm({ defaultRole }: { defaultRole: AppRole }) {
  const router = useRouter();
  const [formError, setFormError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { role: defaultRole },
  });

  const onSubmit = handleSubmit(async ({ fullName, email, password, role }) => {
    setFormError('');
    try {
      const auth = getFirebaseAuth();
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: fullName });
      await syncFirebaseSession(user);
      await createProfile(user.uid, fullName, role);
      await sendEmailVerification(user, {
        url: `${window.location.origin}/verify-email`,
        handleCodeInApp: false,
      });
      await signOutAndClearSession();
      setEmailSent(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create your account.');
    }
  });

  async function signUpWithGoogle() {
    setFormError('');
    setGoogleLoading(true);
    try {
      const { user } = await signInWithPopup(getFirebaseAuth(), createGoogleProvider());
      await syncFirebaseSession(user);
      const profile = await getProfile(user.uid);
      if (!profile) {
        await createProfile(user.uid, user.displayName || user.email || 'User', getValues('role'));
      }
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to continue with Google.');
    } finally {
      setGoogleLoading(false);
    }
  }

  if (emailSent) {
    return (
      <AuthShell
        title="Check your email"
        description="We sent you a Firebase verification link. Verify your email before signing in."
      >
        <p className="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          Once verified, return here and sign in to complete your profile.
        </p>
        <Link href="/login" className="mt-6 inline-block text-sm font-semibold text-[#4B086D]">
          Return to sign in
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" description="Join UserLens as an app owner or tester.">
      <div className="space-y-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-[#383740]">I want to</legend>
          <div className="grid grid-cols-2 gap-3">
            {(['owner', 'tester'] as const).map((role) => (
              <label
                key={role}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#dedee7] px-3 py-3 text-sm capitalize text-[#383740] has-[:checked]:border-[#4B086D] has-[:checked]:bg-[#f8f3fb]"
              >
                <input type="radio" value={role} {...register('role')} />
                {role === 'owner' ? 'List an app' : 'Test apps'}
              </label>
            ))}
          </div>
          <FieldError>{errors.role?.message}</FieldError>
        </fieldset>
        <GoogleAuthButton
          action="Sign up"
          loading={googleLoading}
          disabled={googleLoading || isSubmitting}
          onClick={signUpWithGoogle}
        />
        <div className="flex items-center gap-3 text-xs text-[#8a8991]">
          <span className="h-px flex-1 bg-[#e6e4ea]" />
          or sign up with email
          <span className="h-px flex-1 bg-[#e6e4ea]" />
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-[#383740]">
            Full name
            <input autoComplete="name" className={`${inputClass} mt-1.5`} {...register('fullName')} />
            <FieldError>{errors.fullName?.message}</FieldError>
          </label>
          <label className="block text-sm font-medium text-[#383740]">
            Email
            <input type="email" autoComplete="email" className={`${inputClass} mt-1.5`} {...register('email')} />
            <FieldError>{errors.email?.message}</FieldError>
          </label>
          <label className="block text-sm font-medium text-[#383740]">
            Password
            <input
              type="password"
              autoComplete="new-password"
              className={`${inputClass} mt-1.5`}
              {...register('password')}
            />
            <FieldError>{errors.password?.message}</FieldError>
            <span className="mt-1 block text-xs font-normal text-[#777781]">
              At least 12 characters, with uppercase, lowercase, and a number.
            </span>
          </label>
          <button type="submit" className={buttonClass} disabled={isSubmitting || googleLoading}>
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-[#70717b]">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-[#4B086D]">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    let active = true;
    try {
      const auth = getFirebaseAuth();
      void auth.authStateReady().then(async () => {
        const user = auth.currentUser;
        if (!active || !user?.emailVerified) {
          return;
        }

        try {
          await syncFirebaseSession(user);
          if (active) {
            await routeSignedInUser(user.uid, router);
          }
        } catch (error) {
          if (active) {
            setFormError(error instanceof Error ? error.message : 'Unable to restore your sign-in session.');
          }
        }
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Firebase is not configured.');
    }

    return () => {
      active = false;
    };
  }, [router]);

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError('');
    setStatusMessage('');
    try {
      const auth = getFirebaseAuth();
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      if (!user.emailVerified) {
        await sendEmailVerification(user, {
          url: `${window.location.origin}/verify-email`,
          handleCodeInApp: false,
        });
        await signOutAndClearSession();
        setStatusMessage('Please verify your email. We sent you a new verification link.');
        return;
      }
      await syncFirebaseSession(user);
      await routeSignedInUser(user.uid, router);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in.');
    }
  });

  async function signInWithGoogle() {
    setFormError('');
    setGoogleLoading(true);
    try {
      const { user } = await signInWithPopup(getFirebaseAuth(), createGoogleProvider());
      if (!user.emailVerified) {
        throw new Error('Your Google email must be verified before continuing.');
      }
      await syncFirebaseSession(user);
      await routeSignedInUser(user.uid, router);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in with Google.');
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <AuthShell title="Welcome back" description="Sign in to continue to your UserLens dashboard.">
      <div className="space-y-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        {statusMessage && <FormAlert success>{statusMessage}</FormAlert>}
        <GoogleAuthButton
          action="Sign in"
          loading={googleLoading}
          disabled={googleLoading || isSubmitting}
          onClick={signInWithGoogle}
        />
        <div className="flex items-center gap-3 text-xs text-[#8a8991]">
          <span className="h-px flex-1 bg-[#e6e4ea]" />
          or sign in with email
          <span className="h-px flex-1 bg-[#e6e4ea]" />
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-[#383740]">
            Email
            <input type="email" autoComplete="email" className={`${inputClass} mt-1.5`} {...register('email')} />
            <FieldError>{errors.email?.message}</FieldError>
          </label>
          <label className="block text-sm font-medium text-[#383740]">
            Password
            <input
              type="password"
              autoComplete="current-password"
              className={`${inputClass} mt-1.5`}
              {...register('password')}
            />
            <FieldError>{errors.password?.message}</FieldError>
          </label>
          <div className="text-right">
            <Link href="/forgot-password" className="text-sm font-medium text-[#4B086D]">
              Forgot password?
            </Link>
          </div>
          <button type="submit" className={buttonClass} disabled={isSubmitting || googleLoading}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-[#70717b]">
        New to UserLens?{' '}
        <Link href="/signup" className="font-semibold text-[#4B086D]">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailValues>({ resolver: zodResolver(emailSchema) });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError('');
    try {
      await sendPasswordResetEmail(getFirebaseAuth(), email, {
        url: `${window.location.origin}/login?passwordReset=1`,
        handleCodeInApp: false,
      });
      setEmailSent(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to request a password reset.');
    }
  });

  return (
    <AuthShell title="Reset your password" description="We’ll send a Firebase password reset link to your email.">
      {emailSent ? (
        <FormAlert success>If an account exists for that email, a reset link is on its way.</FormAlert>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {formError && <FormAlert>{formError}</FormAlert>}
          <label className="block text-sm font-medium text-[#383740]">
            Email
            <input type="email" autoComplete="email" className={`${inputClass} mt-1.5`} {...register('email')} />
            <FieldError>{errors.email?.message}</FieldError>
          </label>
          <button type="submit" className={buttonClass} disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold text-[#4B086D]">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function VerifyEmailNotice() {
  return (
    <AuthShell
      title="Verify your email"
      description="Open the verification link sent by Firebase. Once verified, return here and sign in."
    >
      <Link href="/login" className="block text-center text-sm font-semibold text-[#4B086D]">
        Continue to sign in
      </Link>
    </AuthShell>
  );
}

export function ChooseRoleForm({ fullName }: { fullName: string }) {
  const router = useRouter();
  const [role, setRole] = useState<AppRole>('tester');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitRole(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    setIsSubmitting(true);
    try {
      const user = getFirebaseAuth().currentUser;
      if (!user || !user.emailVerified) {
        throw new Error('Sign in with a verified account to choose your role.');
      }
      await createProfile(user.uid, fullName, role);
      router.replace('/onboarding');
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create your profile.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell title="Choose your role" description="Select how you’ll use UserLens. This choice can’t be changed later.">
      <form onSubmit={submitRole} className="space-y-4">
        {formError && <FormAlert>{formError}</FormAlert>}
        <label className="block text-sm font-medium text-[#383740]">
          I want to
          <select
            className={`${inputClass} mt-1.5`}
            value={role}
            onChange={(event) => setRole(event.target.value as AppRole)}
          >
            <option value="tester">Test apps</option>
            <option value="owner">List an app</option>
          </select>
        </label>
        <button type="submit" className={buttonClass} disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Continue'}
        </button>
      </form>
    </AuthShell>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [formError, setFormError] = useState('');

  async function handleSignOut() {
    setFormError('');
    try {
      await signOutAndClearSession();
      router.replace('/');
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign out.');
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSignOut}
        className="rounded-full border border-[#d9d7e0] px-5 py-2 text-sm font-semibold text-[#383740] hover:bg-white"
      >
        Sign out
      </button>
      {formError && <p role="alert" className="mt-2 text-sm text-red-700">{formError}</p>}
    </div>
  );
}
