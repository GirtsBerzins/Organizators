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
