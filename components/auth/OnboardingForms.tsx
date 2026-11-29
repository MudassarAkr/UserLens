'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import type { AppRole } from '@/lib/supabase/database.types';

const fieldClass =
  'w-full rounded-xl border border-[#dedee7] bg-white px-4 py-3 text-sm text-[#202129] outline-none transition focus:border-[#4B086D] focus:ring-2 focus:ring-[#4B086D]/15';
const submitClass =
  'w-full rounded-full bg-[#211f26] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#39353f] disabled:cursor-not-allowed disabled:opacity-60';

const ownerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.'),
  projectName: z.string().trim().min(1, 'Enter your project name.'),
  projectDescription: z.string().trim().min(1, 'Describe your project.'),
  ownerType: z.enum(['individual', 'startup', 'company']),
  country: z.string().trim(),
  bio: z.string().trim(),
  websiteUrl: z.union([z.literal(''), z.string().url('Enter a valid website URL.')]),
});

const testerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.'),
  country: z.string().trim().min(1, 'Enter your country.'),
  bio: z.string().trim().min(1, 'Add a short introduction.'),
  experienceLevel: z.enum(['beginner', 'intermediate', 'experienced']),
  skills: z.array(z.string()).min(1, 'Choose at least one testing skill.'),
  devices: z.array(z.string()).min(1, 'Choose at least one device.'),
  platforms: z.array(z.string()).min(1, 'Choose at least one platform.'),
  portfolioUrl: z.union([z.literal(''), z.string().url('Enter a valid portfolio URL.')]),
});

type OwnerValues = z.infer<typeof ownerSchema>;
type TesterValues = z.infer<typeof testerSchema>;

function OnboardingShell({
  role,
  children,
}: {
  role: AppRole;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f5f7ff] via-[#f2effb] to-[#fbf8f2] px-5 py-16">
      <div className="mx-auto max-w-2xl rounded-3xl border border-white/80 bg-white/90 p-7 shadow-[0_24px_70px_rgba(47,44,74,0.12)] sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#777781]">
          {role === 'owner' ? 'App owner profile' : 'Tester profile'}
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#202129]">
          Let’s finish setting up your account
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#70717b]">
          Add the details needed to get started on UserLens.
        </p>
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}

function FormError({ children }: { children?: string }) {
  return children ? <p className="mt-1.5 text-xs text-red-600">{children}</p> : null;
}

function RequestError({ message }: { message: string }) {
  return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>;
}

function TextInput({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block text-sm font-medium text-[#383740]">
      {label}
      <input className={`${fieldClass} mt-1.5`} {...props} />
      <FormError>{error}</FormError>
    </label>
  );
}

function TextArea({
  label,
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  return (
    <label className="block text-sm font-medium text-[#383740]">
      {label}
      <textarea className={`${fieldClass} mt-1.5 min-h-28 resize-y`} {...props} />
      <FormError>{error}</FormError>
    </label>
  );
}

function CheckboxGroup({
  label,
  options,
  register,
  error,
}: {
  label: string;
  options: readonly string[];
  register: (name: 'skills' | 'devices' | 'platforms') => object;
  error?: string;
}) {
  const fieldName = label.toLowerCase() as 'skills' | 'devices' | 'platforms';
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium capitalize text-[#383740]">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex items-center gap-2 rounded-xl border border-[#dedee7] px-3 py-2.5 text-sm capitalize text-[#383740]"
          >
            <input type="checkbox" value={option} {...register(fieldName)} />
            {option}
          </label>
        ))}
      </div>
      <FormError>{error}</FormError>
    </fieldset>
  );
}

function OwnerOnboardingForm({ fullName }: { fullName: string }) {
  const router = useRouter();
  const [requestError, setRequestError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OwnerValues>({
    resolver: zodResolver(ownerSchema),
    defaultValues: {
      fullName,
      ownerType: 'individual',
      country: '',
      bio: '',
      websiteUrl: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setRequestError('');
    try {
      const { error } = await createClient().rpc('complete_owner_onboarding', {
        p_full_name: values.fullName,
        p_project_name: values.projectName,
        p_project_description: values.projectDescription,
        p_owner_type: values.ownerType,
        p_country: values.country || null,
        p_bio: values.bio || null,
        p_website_url: values.websiteUrl || null,
      });
      if (error) {
        setRequestError(error.message);
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Unable to save your profile.');
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {requestError && <RequestError message={requestError} />}
      <TextInput label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
      <TextInput label="Project name" error={errors.projectName?.message} {...register('projectName')} />
      <TextArea
        label="Project description"
        error={errors.projectDescription?.message}
        {...register('projectDescription')}
      />
      <label className="block text-sm font-medium text-[#383740]">
        Owner type
        <select className={`${fieldClass} mt-1.5`} {...register('ownerType')}>
          <option value="individual">Individual</option>
          <option value="startup">Startup</option>
          <option value="company">Company</option>
        </select>
      </label>
      <TextInput label="Country (optional)" autoComplete="country-name" {...register('country')} />
      <TextArea label="Short bio (optional)" {...register('bio')} />
      <TextInput
        label="Website URL (optional)"
        type="url"
        autoComplete="url"
        error={errors.websiteUrl?.message}
        {...register('websiteUrl')}
      />
      <button type="submit" className={submitClass} disabled={isSubmitting}>
        {isSubmitting ? 'Saving profile…' : 'Complete profile'}
      </button>
    </form>
  );
}

function TesterOnboardingForm({ fullName }: { fullName: string }) {
  const router = useRouter();
  const [requestError, setRequestError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TesterValues>({
    resolver: zodResolver(testerSchema),
    defaultValues: {
      fullName,
      experienceLevel: 'beginner',
      skills: [],
      devices: [],
      platforms: [],
      portfolioUrl: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setRequestError('');
    try {
      const { error } = await createClient().rpc('complete_tester_onboarding', {
        p_full_name: values.fullName,
        p_country: values.country,
        p_bio: values.bio,
        p_experience_level: values.experienceLevel,
        p_skills: values.skills,
        p_devices: values.devices,
        p_platforms: values.platforms,
        p_portfolio_url: values.portfolioUrl || null,
      });
      if (error) {
        setRequestError(error.message);
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Unable to save your profile.');
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {requestError && <RequestError message={requestError} />}
      <TextInput label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
      <TextInput label="Country" autoComplete="country-name" error={errors.country?.message} {...register('country')} />
      <TextArea label="Short bio" error={errors.bio?.message} {...register('bio')} />
      <label className="block text-sm font-medium text-[#383740]">
        Experience level
        <select className={`${fieldClass} mt-1.5`} {...register('experienceLevel')}>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="experienced">Experienced</option>
        </select>
      </label>
      <CheckboxGroup
        label="skills"
        options={['manual testing', 'usability testing', 'functional testing', 'exploratory testing', 'compatibility testing']}
        register={register}
        error={errors.skills?.message}
      />
      <CheckboxGroup
        label="devices"
        options={['desktop', 'android', 'ios']}
        register={register}
        error={errors.devices?.message}
      />
      <CheckboxGroup
        label="platforms"
        options={['web', 'android', 'ios']}
        register={register}
        error={errors.platforms?.message}
      />
      <TextInput
        label="Portfolio URL (optional)"
        type="url"
        error={errors.portfolioUrl?.message}
        {...register('portfolioUrl')}
      />
      <button type="submit" className={submitClass} disabled={isSubmitting}>
        {isSubmitting ? 'Saving profile…' : 'Complete profile'}
      </button>
    </form>
  );
}

export function OnboardingForm({
  role,
  fullName,
}: {
  role: AppRole;
  fullName: string;
}) {
  return (
    <OnboardingShell role={role}>
      {role === 'owner' ? (
        <OwnerOnboardingForm fullName={fullName} />
      ) : (
        <TesterOnboardingForm fullName={fullName} />
      )}
    </OnboardingShell>
  );
}
