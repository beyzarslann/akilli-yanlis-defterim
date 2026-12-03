-- Questions: the notebook itself. One row per question a user got wrong.
--
-- Spaced repetition columns (review_count, next_review_at, status) are written
-- by the app using lib/review.ts; the database only guards that the values
-- are consistent, it does not schedule anything.

create table public.questions (
  -- The client may generate the id (crypto.randomUUID) so it can upload the
  -- image to {user_id}/{id}.jpg before inserting the row.
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null default auth.uid()
                       references auth.users (id) on delete cascade,
  topic_id             text not null references public.topics (id) on delete restrict,

  -- Path inside the private 'questions' storage bucket.
  image_path           text not null,
  note                 text
                       constraint questions_note_valid
                       check (note is null or (btrim(note) <> '' and char_length(note) <= 2000)),
  mistake_type         text not null
                       constraint questions_mistake_type_valid
                       check (mistake_type in ('konu_eksikligi', 'islem_hatasi', 'dikkatsizlik', 'sure_yetmedi')),

  -- { steps: [{title, body}], answer, likely_mistake }. Its inner shape is
  -- validated with Zod in lib/ai/; here we only require a JSON object.
  ai_solution          jsonb
                       constraint questions_ai_solution_is_object
                       check (ai_solution is null or jsonb_typeof(ai_solution) = 'object'),
  ai_confidence        numeric(3, 2)
                       constraint questions_ai_confidence_range
                       check (ai_confidence between 0 and 1),
  -- Set when the user taps "Çözüm yanlış".
  solution_reported_at timestamptz,

  status               text not null default 'learning'
                       constraint questions_status_valid
                       check (status in ('learning', 'learned')),
  -- Correct answers in a row: 0..4 map to the 1/3/7/14/30 day intervals,
  -- 5 means the 30-day review was passed. A wrong answer resets it to 0.
  review_count         smallint not null default 0
                       constraint questions_review_count_range
                       check (review_count between 0 and 5),
  -- Day of the next review in Turkey time. No default on purpose: the first
  -- value comes from lib/review.ts.
  next_review_at       date,
  created_at           timestamptz not null default now(),

  -- Image lives at {user_id}/{id}.jpg, so a row can only point at its own file.
  constraint questions_image_path_matches_row
    check (image_path = user_id::text || '/' || id::text || '.jpg'),
  -- A question being learned always has a review day; a learned one never does.
  constraint questions_review_date_matches_status
    check ((status = 'learning') = (next_review_at is not null))
);

comment on table public.questions is 'Questions a user got wrong, with AI solution and spaced repetition state.';

-- Indexes ----------------------------------------------------------------------
-- Every query is scoped to one user (RLS adds user_id = auth.uid()), so
-- user_id leads each index.

-- Notebook: a user's questions grouped by topic. Also serves the user_id FK.
create index questions_user_id_topic_id_idx on public.questions (user_id, topic_id);

-- Review screen: "what is due today?". Partial, because learned questions
-- have no review day and never appear there.
create index questions_user_id_next_review_at_idx on public.questions (user_id, next_review_at)
  where status = 'learning';

-- Postgres does not index foreign keys on its own; this one keeps
-- "can this topic be deleted?" checks fast.
create index questions_topic_id_idx on public.questions (topic_id);

-- Access -------------------------------------------------------------------
-- Start from zero. Column-level grants decide which fields the app may set:
--   insert: user_id, status, review_count, solution_reported_at and
--           created_at come from defaults, so a new question always starts
--           as 'learning' with zero correct answers.
--   update: see the list below.

revoke all on table public.questions from anon, authenticated, service_role;

grant select, delete on table public.questions to authenticated;
grant select on table public.questions to service_role;

grant insert (id, topic_id, image_path, note, mistake_type, ai_solution, ai_confidence, next_review_at)
  on table public.questions to authenticated;

-- Columns the app may change after a question is saved:
--   topic_id, mistake_type, note         -> user fixes the details
--   status, review_count, next_review_at -> review screen and "Öğrendim"
--   ai_solution, ai_confidence           -> new AI solution after "Çözüm yanlış"
--   solution_reported_at                 -> "Çözüm yanlış" button
-- id, user_id, image_path and created_at are left out: they never change.
grant update (
  topic_id, mistake_type, note,
  status, review_count, next_review_at,
  ai_solution, ai_confidence,
  solution_reported_at
) on table public.questions to authenticated;

alter table public.questions enable row level security;

-- Each policy: role check (TO authenticated) + ownership check (user_id).
-- (select auth.uid()) is evaluated once per query instead of once per row.
create policy "Users can read their own questions"
  on public.questions for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own questions"
  on public.questions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- USING picks which rows may be updated; WITH CHECK validates the new row.
create policy "Users can update their own questions"
  on public.questions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own questions"
  on public.questions for delete
  to authenticated
  using ((select auth.uid()) = user_id);
