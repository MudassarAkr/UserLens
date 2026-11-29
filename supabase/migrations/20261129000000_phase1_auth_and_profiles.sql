create type public.app_role as enum ('owner', 'tester');
create type public.owner_type as enum ('individual', 'startup', 'company');
create type public.tester_experience as enum ('beginner', 'intermediate', 'experienced');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.app_role not null,
  country text,
  bio text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.owner_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  project_name text not null,
  project_description text not null,
  owner_type public.owner_type not null,
  website_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tester_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  experience_level public.tester_experience not null,
  skills text[] not null default '{}',
  devices text[] not null default '{}',
  platforms text[] not null default '{}',
  portfolio_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tester_skills_allowed check (
    skills <@ array['manual testing', 'usability testing', 'functional testing', 'exploratory testing', 'compatibility testing']::text[]
  ),
  constraint tester_devices_allowed check (
    devices <@ array['desktop', 'android', 'ios']::text[]
  ),
  constraint tester_platforms_allowed check (
    platforms <@ array['web', 'android', 'ios']::text[]
  )
);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger owner_profiles_set_updated_at
before update on public.owner_profiles
for each row execute function public.set_updated_at();

create trigger tester_profiles_set_updated_at
before update on public.tester_profiles
for each row execute function public.set_updated_at();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := new.raw_user_meta_data ->> 'role';
  requested_name text := nullif(trim(new.raw_user_meta_data ->> 'full_name'), '');
begin
  if requested_role not in ('owner', 'tester') then
    raise exception 'A valid owner or tester role is required';
  end if;

  if requested_name is null then
    raise exception 'A full name is required';
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, requested_name, requested_role::public.app_role);

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create function public.complete_owner_onboarding(
  p_full_name text,
  p_project_name text,
  p_project_description text,
  p_owner_type public.owner_type,
  p_country text default null,
  p_bio text default null,
  p_website_url text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Authentication is required';
  end if;

  if not exists (
    select 1 from public.profiles
    where id = current_user_id and role = 'owner'
  ) then
    raise exception 'Owner role is required';
  end if;

  if nullif(trim(p_full_name), '') is null
     or nullif(trim(p_project_name), '') is null
     or nullif(trim(p_project_description), '') is null then
    raise exception 'Name, project name, and project description are required';
  end if;

  update public.profiles
  set full_name = trim(p_full_name),
      country = nullif(trim(coalesce(p_country, '')), ''),
      bio = nullif(trim(coalesce(p_bio, '')), ''),
      onboarding_completed = true
  where id = current_user_id;

  insert into public.owner_profiles (
    user_id, project_name, project_description, owner_type, website_url
  )
  values (
    current_user_id, trim(p_project_name), trim(p_project_description),
    p_owner_type, nullif(trim(coalesce(p_website_url, '')), '')
  )
  on conflict (user_id) do update
  set project_name = excluded.project_name,
      project_description = excluded.project_description,
      owner_type = excluded.owner_type,
      website_url = excluded.website_url;
end;
$$;

create function public.complete_tester_onboarding(
  p_full_name text,
  p_country text,
  p_bio text,
  p_experience_level public.tester_experience,
  p_skills text[],
  p_devices text[],
  p_platforms text[],
  p_portfolio_url text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Authentication is required';
  end if;

  if not exists (
    select 1 from public.profiles
    where id = current_user_id and role = 'tester'
  ) then
    raise exception 'Tester role is required';
  end if;

  if nullif(trim(p_full_name), '') is null
     or nullif(trim(p_country), '') is null
     or nullif(trim(p_bio), '') is null
     or coalesce(cardinality(p_skills), 0) = 0
     or coalesce(cardinality(p_devices), 0) = 0
     or coalesce(cardinality(p_platforms), 0) = 0 then
    raise exception 'All required tester profile fields must be provided';
  end if;

  update public.profiles
  set full_name = trim(p_full_name),
      country = trim(p_country),
      bio = trim(p_bio),
      onboarding_completed = true
  where id = current_user_id;

  insert into public.tester_profiles (
    user_id, experience_level, skills, devices, platforms, portfolio_url
  )
  values (
    current_user_id, p_experience_level, p_skills, p_devices, p_platforms,
    nullif(trim(coalesce(p_portfolio_url, '')), '')
  )
  on conflict (user_id) do update
  set experience_level = excluded.experience_level,
      skills = excluded.skills,
      devices = excluded.devices,
      platforms = excluded.platforms,
      portfolio_url = excluded.portfolio_url;
end;
$$;

alter table public.profiles enable row level security;
alter table public.owner_profiles enable row level security;
alter table public.tester_profiles enable row level security;

create policy "Users can read their own profile"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

create policy "Owners can read their own owner profile"
on public.owner_profiles for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Testers can read their own tester profile"
on public.tester_profiles for select
to authenticated
using ((select auth.uid()) = user_id);

grant select on public.profiles, public.owner_profiles, public.tester_profiles to authenticated;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.complete_owner_onboarding(
  text, text, text, public.owner_type, text, text, text
) from public, anon;
revoke all on function public.complete_tester_onboarding(
  text, text, text, public.tester_experience, text[], text[], text[], text
) from public, anon;

grant execute on function public.complete_owner_onboarding(
  text, text, text, public.owner_type, text, text, text
) to authenticated;
grant execute on function public.complete_tester_onboarding(
  text, text, text, public.tester_experience, text[], text[], text[], text
) to authenticated;
