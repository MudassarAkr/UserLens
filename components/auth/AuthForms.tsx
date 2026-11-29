'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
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

const resetPasswordSchema = z.object({
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
});

type SignupValues = z.infer<typeof signupSchema>;
type LoginValues = z.infer<typeof loginSchema>;
type EmailValues = z.infer<typeof emailSchema>;
type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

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

export function SignupForm({ defaultRole }: { defaultRole: AppRole }) {
  const [formError, setFormError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { role: defaultRole },
  });

  const onSubmit = handleSubmit(async ({ fullName, email, password, role }) => {
    setFormError('');
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, role },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`,
        },
      });

      if (error) {
        setFormError(error.message);
        return;
      }

      setEmailSent(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create your account.');
    }
  });

  if (emailSent) {
    return (
      <AuthShell
        title="Check your email"
        description="We sent you a verification link. Confirm your email to continue setting up your account."
      >
        <p className="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          Once your email is verified, you can complete your profile and access your dashboard.
        </p>
        <Link href="/login" className="mt-6 inline-block text-sm font-semibold text-[#4B086D]">
          Return to sign in
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" description="Join UserLens as an app owner or tester.">
      <form onSubmit={onSubmit} className="space-y-4">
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
        <label className="block text-sm font-medium text-[#383740]">
          Full name
          <input autoComplete="name" className={`${inputClass} mt-1.5`} {...register('fullName')} />
          <FieldError>{errors.fullName?.message}</FieldError>
        </label>
        <label className="block text-sm font-medium text-[#383740]">
          Email
          <input
            type="email"
            autoComplete="email"
            className={`${inputClass} mt-1.5`}
            {...register('email')}
          />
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
        <button type="submit" className={buttonClass} disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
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
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError('');
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setFormError(error.message);
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in.');
    }
  });

  return (
    <AuthShell title="Welcome back" description="Sign in to continue to your UserLens dashboard.">
      <form onSubmit={onSubmit} className="space-y-4">
        {formError && <FormAlert>{formError}</FormAlert>}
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
        <button type="submit" className={buttonClass} disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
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
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        setFormError(error.message);
        return;
      }
      setEmailSent(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to request a password reset.');
    }
  });

  return (
    <AuthShell title="Reset your password" description="We’ll send a password reset link to your email.">
      {emailSent ? (
        <FormAlert success> If an account exists for that email, a reset link is on its way.</FormAlert>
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

export function ResetPasswordForm() {
  const router = useRouter();
  const [formError, setFormError] = useState('');
  const [complete, setComplete] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = handleSubmit(async ({ password }) => {
    setFormError('');
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setFormError(error.message);
        return;
      }
      setComplete(true);
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to update your password.');
    }
  });

  return (
    <AuthShell title="Choose a new password" description="Create a secure password for your account.">
      {complete ? (
        <FormAlert success>Your password has been updated.</FormAlert>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {formError && <FormAlert>{formError}</FormAlert>}
          <label className="block text-sm font-medium text-[#383740]">
            New password
            <input
              type="password"
              autoComplete="new-password"
              className={`${inputClass} mt-1.5`}
              {...register('password')}
            />
            <FieldError>{errors.password?.message}</FieldError>
          </label>
          <label className="block text-sm font-medium text-[#383740]">
            Confirm password
            <input
              type="password"
              autoComplete="new-password"
              className={`${inputClass} mt-1.5`}
              {...register('confirmPassword')}
            />
            <FieldError>{errors.confirmPassword?.message}</FieldError>
          </label>
          <button type="submit" className={buttonClass} disabled={isSubmitting}>
            {isSubmitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export function VerifyEmailNotice() {
  return (
    <AuthShell
      title="Verify your email"
      description="Open the verification link we sent you before signing in. The link may expire, so request a new one if needed."
    >
      <Link href="/login" className="block text-center text-sm font-semibold text-[#4B086D]">
        Continue to sign in
      </Link>
    </AuthShell>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const [formError, setFormError] = useState('');

  async function signOut() {
    setFormError('');
    const { error } = await createClient().auth.signOut();
    if (error) {
      setFormError(error.message);
      return;
    }
    router.replace('/');
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={signOut}
        className="rounded-full border border-[#d9d7e0] px-5 py-2 text-sm font-semibold text-[#383740] hover:bg-white"
      >
        Sign out
      </button>
      {formError && <p role="alert" className="mt-2 text-sm text-red-700">{formError}</p>}
    </div>
  );
}
