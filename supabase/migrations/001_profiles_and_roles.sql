-- Roles and profiles for the manager / employee app.
-- Run this once in Supabase → SQL Editor (or with `supabase db push`).

-- 1. Role type -------------------------------------------------------------
create type public.app_role as enum ('manager', 'employee');

-- 2. Profiles: one row per auth user, holding the role -----------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  full_name  text,
  role       public.app_role not null default 'employee',
  created_at timestamptz not null default now()
);

-- Only one manager may exist at a time.
create unique index profiles_single_manager
  on public.profiles (role)
  where role = 'manager';

-- 3. Every newly registered user gets a profile with the employee role ------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name', 'employee');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Helper used by policies. SECURITY DEFINER avoids RLS recursion ---------
create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'manager'
  );
$$;

revoke execute on function public.is_manager() from anon;

-- 5. Row Level Security ------------------------------------------------------
alter table public.profiles enable row level security;

-- Everyone signed in can read their own profile.
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

-- The manager can read every profile.
create policy "Manager can read all profiles"
  on public.profiles for select
  to authenticated
  using ((select public.is_manager()));

-- Users can update their own profile row (which columns: see grants below).
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- 6. Column privileges ------------------------------------------------------
-- Rows are only created by the trigger above. Through the API, users may change
-- only their name — never id, email or role. Roles are changed by an
-- administrator in the Supabase dashboard / SQL editor.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

-- 7. Give users who signed up before this script ran a profile too ----------
insert into public.profiles (id, email, full_name, role)
select id, email, raw_user_meta_data ->> 'full_name', 'employee'
from auth.users
on conflict (id) do nothing;

-- 8. Creating the manager (run later, after that person has signed up) -------
-- update public.profiles set role = 'manager' where email = 'manager@example.com';
