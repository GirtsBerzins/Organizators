create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  outcome text not null,
  first_action text not null,
  active_action_id uuid,
  is_stalled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  notes text,
  bucket text not null,
  type text not null default 'task',
  status text not null default 'active',
  due_at timestamptz,
  project_id uuid references public.projects(id) on delete set null,
  assigned_to text,
  focus_level text default 'normal',
  energy_level text not null default 'Low Brain Power'
    check (energy_level in ('High Brain Power', 'Low Brain Power')),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('daily', 'weekly')),
  completed_at timestamptz
);

create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  active boolean not null default true
);

create index if not exists idx_items_user_bucket on public.items(user_id, bucket);
create index if not exists idx_items_user_project on public.items(user_id, project_id);
create index if not exists idx_projects_user on public.projects(user_id);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.items enable row level security;
alter table public.reviews enable row level security;
alter table public.focus_sessions enable row level security;

create policy "profiles_own_data" on public.profiles
for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "projects_own_data" on public.projects
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "items_own_data" on public.items
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "reviews_own_data" on public.reviews
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "focus_sessions_own_data" on public.focus_sessions
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Voice pipeline (SV0): raw uploads + job queue for server-side transcription (see docs/VOICE_SERVER_PIPELINE.md).
create table if not exists public.pending_voice_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  status text not null default 'queued'
    check (status in ('queued', 'processing', 'completed', 'failed', 'failed_retry')),
  attempt_count int not null default 0,
  last_error_code text,
  last_error text,
  next_retry_at timestamptz,
  structured_tasks jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pending_voice_jobs_user_created
  on public.pending_voice_jobs(user_id, created_at desc);
create index if not exists idx_pending_voice_jobs_status_retry
  on public.pending_voice_jobs(status, next_retry_at)
  where status = 'failed_retry';

alter table public.pending_voice_jobs enable row level security;

create policy "pending_voice_jobs_select_own" on public.pending_voice_jobs
for select using (auth.uid() = user_id);

create policy "pending_voice_jobs_insert_own" on public.pending_voice_jobs
for insert with check (auth.uid() = user_id);

create policy "pending_voice_jobs_update_own" on public.pending_voice_jobs
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Private bucket for per-user audio paths: `{user_id}/{filename}`.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'voice-dumps',
  'voice-dumps',
  false,
  104857600,
  null
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "voice_dumps_select_own" on storage.objects;
drop policy if exists "voice_dumps_insert_own" on storage.objects;
drop policy if exists "voice_dumps_update_own" on storage.objects;
drop policy if exists "voice_dumps_delete_own" on storage.objects;

create policy "voice_dumps_select_own" on storage.objects
for select to authenticated
using (
  bucket_id = 'voice-dumps'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "voice_dumps_insert_own" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'voice-dumps'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "voice_dumps_update_own" on storage.objects
for update to authenticated
using (
  bucket_id = 'voice-dumps'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'voice-dumps'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "voice_dumps_delete_own" on storage.objects
for delete to authenticated
using (
  bucket_id = 'voice-dumps'
  and (storage.foldername(name))[1] = auth.uid()::text
);
