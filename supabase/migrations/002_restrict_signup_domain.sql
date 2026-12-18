-- Only @brainster.co email addresses may sign up (or switch their account to another email).
-- Run in Supabase → SQL Editor after 001_profiles_and_roles.sql.

create or replace function public.enforce_signup_email_domain()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) not like '%@brainster.co' then
    raise exception 'Only @brainster.co email addresses can sign up'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_signup_email_domain on auth.users;

create trigger enforce_signup_email_domain
  before insert or update of email on auth.users
  for each row execute function public.enforce_signup_email_domain();
