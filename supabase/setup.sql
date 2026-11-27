-- Run once in Supabase > SQL Editor > New query.
-- Creates private, account-scoped Rola data and a private avatar bucket.

create table if not exists public.rola_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  settings jsonb not null default '{}'::jsonb
    check (jsonb_typeof(settings) = 'object' and octet_length(settings::text) <= 100000),
  avatar_path text,
  constraint rola_avatar_path_owner check (
    avatar_path is null or split_part(avatar_path, '/', 1) = id::text
  )
);
alter table public.rola_profiles enable row level security;
revoke all on public.rola_profiles from anon;
grant select, insert, update, delete on public.rola_profiles to authenticated;
drop policy if exists "Rola own profile" on public.rola_profiles;
create policy "Rola own profile" on public.rola_profiles
for all to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

insert into storage.buckets
(id, name, public, file_size_limit, allowed_mime_types)
values ('rola-avatars', 'rola-avatars', false, 3145728,
array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false,
file_size_limit = 3145728,
allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Rola read avatar" on storage.objects;
create policy "Rola read avatar" on storage.objects
for select to authenticated using (
 bucket_id = 'rola-avatars' and
 (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists "Rola insert avatar" on storage.objects;
create policy "Rola insert avatar" on storage.objects
for insert to authenticated with check (
 bucket_id = 'rola-avatars' and
 (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists "Rola update avatar" on storage.objects;
create policy "Rola update avatar" on storage.objects
for update to authenticated using (
 bucket_id = 'rola-avatars' and
 (storage.foldername(name))[1] = (select auth.uid())::text
) with check (
 bucket_id = 'rola-avatars' and
 (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists "Rola delete avatar" on storage.objects;
create policy "Rola delete avatar" on storage.objects
for delete to authenticated using (
 bucket_id = 'rola-avatars' and
 (storage.foldername(name))[1] = (select auth.uid())::text
);
