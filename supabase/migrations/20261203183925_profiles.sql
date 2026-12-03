-- Profiles: one row per user, created automatically at sign-up.
--
-- Why a trigger and not an insert from the app: email confirmation is on,
-- so right after sign-up there is no session yet and the app cannot insert
-- as that user. The trigger runs inside the same transaction as the new
-- auth.users row, so a user can never exist without a profile.

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  exam_id      text not null references public.exams (id) on delete restrict,
  display_name text
               constraint profiles_display_name_length
               check (display_name is null or char_length(btrim(display_name)) between 1 and 50),
  created_at   timestamptz not null default now()
);

comment on table public.profiles is 'App profile per auth user. Created by the on_auth_user_created trigger.';

-- Postgres does not index foreign keys on its own.
create index profiles_exam_id_idx on public.profiles (exam_id);

-- Access -------------------------------------------------------------------
-- Start from zero, then grant only what the app needs:
--   * read own row
--   * change exam_id and display_name (column-level grant: id and created_at
--     stay read-only even if a policy would allow the row)
-- No insert (the trigger does it) and no delete (deleting the auth user
-- cascades here).

revoke all on table public.profiles from anon, authenticated, service_role;

grant select on table public.profiles to authenticated, service_role;
grant update (exam_id, display_name) on table public.profiles to authenticated;

alter table public.profiles enable row level security;

-- (select auth.uid()) is evaluated once per query instead of once per row.
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- USING picks which rows may be updated; WITH CHECK validates the new row.
-- An UPDATE also needs the SELECT policy above to find the row.
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Sign-up trigger ------------------------------------------------------------
-- Lives in a schema the Data API does not expose, so it cannot be called
-- over HTTP. SECURITY DEFINER is needed because the auth service
-- (supabase_auth_admin) has no rights on public.profiles; the function runs
-- as its owner (postgres) instead.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''  -- every name below is schema-qualified
as $$
declare
  requested_exam text := new.raw_user_meta_data ->> 'exam_id';
  requested_name text := nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '');
begin
  -- raw_user_meta_data comes from the sign-up form, so it is user input:
  -- use it as a preference only, validate it, and never fail the sign-up.
  if requested_exam is null
     or not exists (select 1 from public.exams where id = requested_exam) then
    requested_exam := 'yks';
  end if;

  insert into public.profiles (id, exam_id, display_name)
  values (new.id, requested_exam, left(requested_name, 50));

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Advisor cleanup --------------------------------------------------------------
-- public.rls_auto_enable() belongs to the dashboard's "enable RLS on new
-- tables" setting. Postgres lets everyone execute new functions by default,
-- so the advisor flags it as callable by anon/authenticated. Event triggers
-- do not check EXECUTE when they fire, so automatic RLS keeps working.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
