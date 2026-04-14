# AGENTS: Projekta vadlīnijas

## Projekts
GTD (Getting Things Done) iPhone-first MVP ar Expo React Native un Supabase.

## Mērķis
Uzturēt fokusu uz 1-2 svarīgākajiem uzdevumiem dienā, samazinot sistēmas troksni.

## Galvenie domēna noteikumi
- `Inbox` ir tikai uztveršanai (head-emptying), nevis ilgstošai glabāšanai.
- Sorting plūsma jāievēro secīgi: actionable -> this week -> delegated -> multi-step -> do-now -> timed.
- `do_now` (2-5 min) uzdevumi netiek glabāti pamat-mapēs kā aktīvi darbi.
- Katram `project` jābūt aktīvam nākamajam solim (`today` vai `calendar`), citādi projekts ir `stalled`.
- Focus režīmā jāparāda tikai `High Brain Power` darbi.

## Koda struktūra
- `app/` - UI un maršrutēšana (`expo-router`)
- `src/features/` - biznesa loģika pa funkcijām (`sorting`, `projects`, `focus`, `review`)
- `src/store/` - lokālais state (`zustand`)
- `src/lib/` - ārējie klienti (`supabase`)
- `supabase/schema.sql` - DB shēma un RLS politikas

## Datu un drošības noteikumi
- `supabase/schema.sql` ir vienīgais avots tabulu un RLS izmaiņām.
- `items.energy_level` atļautās vērtības:
  - `High Brain Power`
  - `Low Brain Power`
- Nekad neizslēgt RLS produkcijas tabulām.

## UX prioritātes
- Minimāls, tumšs, ātrs interfeiss.
- Inbox ievadei jāatbalsta liels punktu skaits bez aiztures.
- Trigger List jābūt pieejamam tieši ievades brīdī.

## Izmaiņu politika aģentiem
- Mainīt tikai ar GTD saistīto funkcionalitāti.
- Pirms merge: `npx tsc --noEmit`.
- Ja mainās loģika `sorting`, `projectEngine` vai `focus`, jāatjaunina arī attiecīgais UI ekrāns.
