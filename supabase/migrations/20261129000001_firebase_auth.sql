drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

alter table public.profiles
  drop constraint if exists profiles_id_fkey;
alter table public.owner_profiles
  drop constraint if exists owner_profiles_user_id_fkey;
alter table public.tester_profiles
  drop constraint if exists tester_profiles_user_id_fkey;

drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Owners can read their own owner profile" on public.owner_profiles;
drop policy if exists "Testers can read their own tester profile" on public.tester_profiles;

alter table public.profiles
  alter column id type text using id::text;
alter table public.owner_profiles
  alter column user_id type text using user_id::text;
alter table public.tester_profiles
  alter column user_id type text using user_id::text;

alter table public.owner_profiles
  add constraint owner_profiles_user_id_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;
alter table public.tester_profiles
  add constraint tester_profiles_user_id_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade;

create or replace function public.create_user_profile(
  p_full_name text,
  p_role public.app_role
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id text := auth.jwt() ->> 'sub';
  existing_role public.app_role;
begin
  if auth.role() <> 'authenticated' or current_user_id is null then
    raise exception 'A valid authenticated Firebase identity is required';
  end if;

  if nullif(trim(p_full_name), '') is null then
    raise exception 'A full name is required';
  end if;

  insert into public.profiles (id, full_name, role)
  values (current_user_id, trim(p_full_name), p_role)
  on conflict (id) do nothing;

  select role into existing_role
  from public.profiles
  where id = current_user_id;

  if existing_role is distinct from p_role then
    raise exception 'The role for this account has already been selected';
  end if;
end;
$$;

create or replace function public.complete_owner_onboarding(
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
  current_user_id text := auth.jwt() ->> 'sub';
begin
  if auth.role() <> 'authenticated' or current_user_id is null then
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

create or replace function public.complete_tester_onboarding(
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
  current_user_id text := auth.jwt() ->> 'sub';
begin
  if auth.role() <> 'authenticated' or current_user_id is null then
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

create policy "Users can read their own profile"
on public.profiles for select
to authenticated
using ((select auth.jwt() ->> 'sub') = id);

create policy "Owners can read their own owner profile"
on public.owner_profiles for select
to authenticated
using ((select auth.jwt() ->> 'sub') = user_id);

create policy "Testers can read their own tester profile"
on public.tester_profiles for select
to authenticated
using ((select auth.jwt() ->> 'sub') = user_id);

revoke all on function public.create_user_profile(text, public.app_role)
from public, anon;
revoke all on function public.complete_owner_onboarding(
  text, text, text, public.owner_type, text, text, text
) from public, anon;
revoke all on function public.complete_tester_onboarding(
  text, text, text, public.tester_experience, text[], text[], text[], text
) from public, anon;

grant execute on function public.create_user_profile(text, public.app_role)
to authenticated;
grant execute on function public.complete_owner_onboarding(
  text, text, text, public.owner_type, text, text, text
) to authenticated;
grant execute on function public.complete_tester_onboarding(
  text, text, text, public.tester_experience, text[], text[], text[], text
) to authenticated;
