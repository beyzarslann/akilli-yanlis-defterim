-- Storage for question photos.
--
-- Files live in the private 'questions' bucket at {user_id}/{question_id}.jpg,
-- the same path that public.questions.image_path must contain. The app
-- shows them through short-lived signed URLs, never public links.
--
-- The client converts HEIC/PNG to a compressed JPEG before upload, so the
-- bucket accepts only JPEG up to 5 MB. Storage enforces both limits itself.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('questions', 'questions', false, 5 * 1024 * 1024, array['image/jpeg']);

-- Access -------------------------------------------------------------------
-- API roles already hold table privileges on storage.objects and Supabase
-- does not allow revoking them, so RLS is the only gate here. Without a
-- matching policy every Storage operation is denied.
--
-- Rules for every operation:
--   * only the 'questions' bucket
--   * only inside the caller's own folder: first path segment = auth.uid()
-- Extra rules when a file is written (upload, overwrite, move):
--   * exactly one folder deep: {user_id}/{file}
--   * file name is a lowercase UUID + '.jpg', matching questions.image_path
--
-- Upload with upsert (replacing a photo) needs INSERT + SELECT + UPDATE.
-- Creating a signed URL needs SELECT.

create policy "Users can read their own question images"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'questions'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can upload their own question images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'questions'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1
    and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );

-- USING picks which files may be changed; WITH CHECK validates where they end up.
create policy "Users can replace their own question images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'questions'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'questions'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and array_length(storage.foldername(name), 1) = 1
    and storage.filename(name) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );

create policy "Users can delete their own question images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'questions'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
