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
