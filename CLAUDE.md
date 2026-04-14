# CLAUDE Project Context

## Project
Organizators is a GTD productivity app built with Expo React Native and Supabase.

## Current Stack
- Expo SDK 54
- Expo Router
- Zustand store
- Supabase schema in `supabase/schema.sql`
- i18n via i18next + react-i18next + expo-localization

## Key Product Rules
- GTD inbox capture first, sorting later.
- `do_now` (2-5 min rule) should not create active stored tasks.
- Project items require outcome + first physical action.
- Focus mode must prioritize `High Brain Power`.
- Stalled projects are projects without an active next step in `today`/`calendar`.

## Localization
- Translation files:
  - `src/i18n/locales/en.json`
  - `src/i18n/locales/lv.json`
  - `src/i18n/locales/ru.json`
- Do not add hardcoded UI strings; use translation keys.
- System locale is default; manual override exists in Settings.

## Important Files
- `KANBAN_MVP.md` - project backlog, parallel work tracks, Done log. **Agents:** when you finish work that matches an open item here, mark it `- [x]` (or add a `Done` line) in the same change — single source of truth for tasks.
- `docs/COPY_PASTE_RUNBOOKS.md` - backup for safe paste blocks; **agents:** deliver the same block in chat first (see `AGENTS.md`); no secrets.
- `supabase/functions/transcribe/index.ts` - Edge Function: audio base64 → Gemini transcription (`GEMINI_API_KEY` secret). `supabase/config.toml` sets `verify_jwt = false` for MVP.
- `supabase/functions/process-voice/index.ts` - Storage `voice-dumps` + `pending_voice_jobs`: Gemini JSON tasks, 429 backoff / `failed_retry` (service role; see `supabase/config.toml`).
- `docs/VOICE_SERVER_PIPELINE.md` - roadmap: Storage upload, job queue, server-side retry, Realtime (next major voice iteration).
- `docs/PRIVACY_POLICY.md`, `docs/TERMS_OF_USE.md` - legal drafts (fill placeholders before publish).
- `app/(tabs)/inbox.tsx` - guided capture, trigger list, sorting entry.
- `app/(tabs)/settings.tsx` - language override UI.
- `src/i18n/index.ts` - i18n bootstrap and language handling.
- `src/store/useAppStore.ts` - app state and GTD flow logic.
- `supabase/schema.sql` - DB model and RLS policies.

## Local Run
- Preferred iPhone run:
  - `npx expo start --lan --clear --port 8091`
- If Expo Go cannot open old saved entry, use URL:
  - `exp://<local-ip>:8091/--/`

## Validation Before Commit
- `npx tsc --noEmit`
- Check changed files for leftover hardcoded strings in UI.

## Git
- After a coherent change set, agents may `git commit` with a clear message without waiting for an explicit user reminder (see `AGENTS.md`). Never commit secrets (`.env`, `.env.supabase.secrets`).

## Secrets hygiene
- Never paste API keys into chat or commit logs. If a key appears in a terminal transcript, **rotate/revoke** it and create a new one.
