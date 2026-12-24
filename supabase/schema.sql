-- Run in Supabase SQL Editor. Replace owner email below AND set OWNER_EMAIL env to same.
create extension if not exists pgcrypto;
create table if not exists public.posts(
 id uuid primary key default gen_random_uuid(), slug text unique not null,
 type text not null check(type in ('article','investigation','project')),
 title text not null, excerpt text default '', body text default '', category text default '',
 tags text[] default '{}', status text not null default 'draft' check(status in ('draft','published','scheduled')),
 featured boolean default false, severity text, tools text default '', github_url text default '',
 cover_image_url text, meta_title text default '', meta_description text default '',
 scheduled_for timestamptz, published_at timestamptz,
 created_at timestamptz default now(), updated_at timestamptz default now());
create table if not exists public.messages(id uuid primary key default gen_random_uuid(),name text,email text,message text,created_at timestamptz default now());
create table if not exists public.audit_log(id uuid primary key default gen_random_uuid(),actor_email text,action text,entity text,created_at timestamptz default now());
alter table public.posts enable row level security;
alter table public.messages enable row level security;
alter table public.audit_log enable row level security;
-- IMPORTANT: change this email to the owner's email
create or replace function public.is_owner() returns boolean language sql stable as $$
 select coalesce(auth.jwt()->>'email','') = 'you@example.com' $$;
drop policy if exists "public read published" on public.posts;
create policy "public read published" on public.posts for select using(status='published' or (status='scheduled' and scheduled_for<=now()) or public.is_owner());
drop policy if exists "owner insert" on public.posts;
create policy "owner insert" on public.posts for insert with check(public.is_owner());
drop policy if exists "owner update" on public.posts;
create policy "owner update" on public.posts for update using(public.is_owner()) with check(public.is_owner());
drop policy if exists "owner delete" on public.posts;
create policy "owner delete" on public.posts for delete using(public.is_owner());
drop policy if exists "anyone contact" on public.messages;
create policy "anyone contact" on public.messages for insert with check(true);
drop policy if exists "owner read messages" on public.messages;
create policy "owner read messages" on public.messages for select using(public.is_owner());
drop policy if exists "owner audit" on public.audit_log;
create policy "owner audit" on public.audit_log for all using(public.is_owner()) with check(public.is_owner());
insert into storage.buckets(id,name,public) values('post-images','post-images',true) on conflict(id) do nothing;
drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects for select using(bucket_id='post-images');
drop policy if exists "owner upload images" on storage.objects;
create policy "owner upload images" on storage.objects for insert with check(bucket_id='post-images' and public.is_owner());
drop policy if exists "owner delete images" on storage.objects;
create policy "owner delete images" on storage.objects for delete using(bucket_id='post-images' and public.is_owner());
