-- Reference data: exams -> subjects -> topics.
-- Fixed lists shipped with the app. The AI picks a topic from this list and
-- never invents one. Rows are inserted by a later migration.
--
-- Ids are readable text (e.g. 'tyt-matematik-problemler'). They are the same
-- in every environment and are never changed once released, because user
-- questions reference them. To fix a typo, change `name`, not `id`.

-- Ids: lowercase ascii words joined by single hyphens.
-- Kept inline per table (no shared domain) so the generated TypeScript types stay plain `string`.

create table public.exams (
  id   text primary key
       constraint exams_id_format check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null
       constraint exams_name_not_blank check (btrim(name) <> '')
);

comment on table public.exams is 'Exams the app supports (yks, lgs, kpss). Reference data, read-only for clients.';

create table public.subjects (
  id         text primary key
             constraint subjects_id_format check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  exam_id    text not null references public.exams (id) on delete restrict,
  name       text not null
             constraint subjects_name_not_blank check (btrim(name) <> ''),
  -- YKS sessions. Null for exams without sessions (lgs, kpss).
  section    text
             constraint subjects_section_valid check (section in ('TYT', 'AYT')),
  -- Curriculum order for lists; ties fall back to name.
  sort_order smallint not null,

  -- 'Matematik' exists in both TYT and AYT, so the session is part of the key.
  -- NULLS NOT DISTINCT: two 'Matematik' rows with a null section still clash.
  -- Its index starts with exam_id, so it also serves the foreign key.
  constraint subjects_exam_section_name_key unique nulls not distinct (exam_id, section, name)
);

comment on table public.subjects is 'Subjects per exam and session (e.g. TYT Matematik). Reference data, read-only for clients.';

create table public.topics (
  id         text primary key
             constraint topics_id_format check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  subject_id text not null references public.subjects (id) on delete restrict,
  name       text not null
             constraint topics_name_not_blank check (btrim(name) <> ''),
  sort_order smallint not null,

  -- Its index starts with subject_id, so it also serves the foreign key.
  constraint topics_subject_name_key unique (subject_id, name)
);

comment on table public.topics is 'Topics per subject. questions.topic_id points here. Reference data, read-only for clients.';

-- Access -------------------------------------------------------------------
-- Two separate gates:
--   1) GRANT decides whether a role may touch the table at all.
--   2) RLS decides which rows that role sees.
-- New tables can still carry leftover privileges (truncate, references,
-- trigger) for API roles, so start from zero and grant only reads.

revoke all on table public.exams, public.subjects, public.topics
  from anon, authenticated, service_role;

grant select on table public.exams, public.subjects, public.topics
  to anon, authenticated, service_role;

alter table public.exams    enable row level security;
alter table public.subjects enable row level security;
alter table public.topics   enable row level security;

-- Everyone may read every row, including signed-out visitors:
-- the sign-up form lists exams before an account exists.
-- No insert/update/delete policies: with RLS on, those are denied by default,
-- and the missing grants deny them a second time.
create policy "Reference data is readable by everyone"
  on public.exams for select
  to anon, authenticated
  using (true);

create policy "Reference data is readable by everyone"
  on public.subjects for select
  to anon, authenticated
  using (true);

create policy "Reference data is readable by everyone"
  on public.topics for select
  to anon, authenticated
  using (true);
