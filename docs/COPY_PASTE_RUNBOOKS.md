# Iekopējamie bloki un piezīmes aģentam

## Lietotāja pieprasījums (Cursor čats = galvenā vieta)

- Ja kaut kas **jāielīmē ārējā vietnē** (Supabase, cits rīks) un tas **nav noslēpums**: aģents **vienmēr** ieliek gatavu saturu **šajā čatā** vienā koda blokā (Cursor **Copy** ar vienu klikšķi). Atvēršanas ` ``` ` — **savā rindā**; piemēroti ` ```sql ` / ` ```txt ` utt.
- Šis fails ir **rezerves / atkārtojums** starp čatiem (`@docs/COPY_PASTE_RUNBOOKS.md`), ne aizstājējs čata blokam.
- Atslēgas un noslēpumi **nekad** čatā un ne šajā failā — tikai nosaukumi / kur Dashboard iestatīt.

---

## Supabase SQL — balss pipeline SV0

**Kur:** Supabase → **SQL Editor** → jauns vaicājums → ielīmē **tikai** zemāk esošo bloku → **Run**.

**Piezīme:** ja šīs politikas/tabula jau izveidotas, atkārtots `create policy` var dot kļūdu par dublikātu — tad nepārliec visu, vai lūdz aģentam salikt `drop policy if exists` pirms `create policy`.

```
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
```

Jaunā čatā vari atsaukties: `@docs/COPY_PASTE_RUNBOOKS.md` un īsi uzrakstīt uzdevumu.
