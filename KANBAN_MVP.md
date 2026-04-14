# GTD MVP Kanban

## Backlog
- [ ] F1: Expo bootstrap + Supabase env setup (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`)
- [ ] F2: Apply `supabase/schema.sql` in Supabase SQL editor
- [ ] F3: Add Auth flow (sign up / sign in / sign out)
- [ ] F4: Replace local-only store with Supabase sync
- [ ] F5: Add iPhone notification permission onboarding
- [ ] F6: Add swipe gestures for Sorting Wizard fast actions
- [ ] F7: Add pulsing animation for stalled project indicator

### Paralēls: juridiskā / privātums
- [ ] J1: Aizpildīt `docs/PRIVACY_POLICY.md` vietturus (pārzinis, kontakti, reģions, trešo pušu saraksts)
- [ ] J2: Aizpildīt `docs/TERMS_OF_USE.md` vietturus (tiesības, strīdi, atbildība)
- [ ] J3: Jurista / konsultanta pārskats (īpaši ES/EEZ un balss apstrāde)
- [ ] J4: Publicēt politikas uz pastāvīgu URL (Store / vietne)
- [ ] J5: Settings: saites uz Privātuma politiku + Lietošanas noteikumiem (ne uz Inbox ievades ekrāna)
- [ ] J6: App Store / Play konsole: privātuma URL, datu deklarācija (ieskaitot audio/balss, ja funkcija ir)
- [ ] J7: Politiku versijas + īss “kas mainījies” pēc jurista ieteikuma

### Paralēls: balss ievade — fāze 1 (MVP)
- [x] V1: Mikrofona atļauja + skaidrs pirmais dialogs (teksti caur i18n)
- [x] V2: Ieraksts, **Expo-saderīgs** (`expo-av` vai apstiprināta alternatīva)
- [x] V3: API atslēgas tikai serverī (piem., Supabase Edge Function)
- [x] V4: Augšupielāde → STT → **viena** teksta virkne Inbox laukā
- [x] V5: Kļūdas: tīkls, timeout, lietotājam saprotams paziņojums
- [x] V6: Atbilstība `AGENTS.md` (`do_now`, `energy_level`, sorting; atjaunināt ekrānus, ja mainās loģika) — balss tikai papildina tekstu; šķirošana paliek vednim
- [x] V7: Pirms merge: `npx tsc --noEmit`; bez jaunām cietām UI virknēm (`en` / `lv` / `ru`)

### Paralēls: balss + Gemini (fāze 2)
- [x] G1: Apstiprināt Gemini Flash audio API (formāts, max garums, reģions) — implementēts Edge: `gemini-2.0-flash` → fallback `gemini-1.5-flash`
- [ ] G2: Servera prompts + JSON shēma (`title`, `energy_level`, `type`) + validācija + fallback
- [ ] G3: Izmaksas / kvotas: logging, limits
- [ ] G4: Inbox UI: “Voice Pulse” poga (saskaņā ar tumšo UI)
- [ ] G5: Pēc izvēles: `PRIVACY_POLICY.md` konkrēts punkts par Gemini

## In Progress
- [ ] P4: Balss + Gemini fāze 2 (G2–G5: JSON struktūra, kvotas, Voice Pulse UI, privātuma precizējums)
- [ ] P1: Validate Sorting Wizard edge cases (all branch combinations)
- [ ] P2: Improve Do Now timer UX (auto-countdown + completion sound)
- [ ] P3: Full hardcoded-text audit across all remaining UI files

## Review / Testing
- [ ] R1: iPhone device test - Inbox capture (100+ lines performance)
- [ ] R2: iPhone device test - Trigger List visibility during rapid typing
- [ ] R3: iPhone device test - Focus mode shows only `High Brain Power`
- [ ] R4: Verify project stagnation flag in weekly review
- [ ] R5: Language switch smoke test (`en`, `lv`, `ru`) without app restart

## Done
- [x] D1: 7 GTD module screens created (`Inbox`, `Someday`, `Calendar`, `Reference`, `WaitingFor`, `Projects`, `Today`)
- [x] D2: Sorting Wizard base routing implemented
- [x] D3: 2-minute Do Now flow added (`do_now`, instant completion without bucket storage)
- [x] D4: Trigger List categories added in Inbox
- [x] D5: `energy_level` added in app model and `supabase/schema.sql`
- [x] D6: Focus mode filtered to `High Brain Power` tasks
- [x] D7: Project engine (`first_action`, `next_action`, stagnation review) wired
- [x] D8: Daily/Weekly review notification scheduling added
- [x] D9: i18n infrastructure added with locale detection and manual override settings
- [x] D10: Translation files created (`en.json`, `lv.json`, `ru.json`)
- [x] D11: Inbox Guided Mode added (trigger carousel + first-session 100+ progress bar)
- [x] D12: Sorting Wizard project guard added (requires `outcome` + `first action`)
- [x] D13: Review engine UI actions added (move incomplete tasks, weekly completion stats)
- [x] D14: README progress table added and aligned with current state
- [x] D15: Juridiskie melnraksti `docs/PRIVACY_POLICY.md` + `docs/TERMS_OF_USE.md` (pirms publicēšanas — jurists)
- [x] D16: Inbox balss ievade (`expo-av` + `expo-file-system/legacy`) → `supabase/functions/transcribe` (Gemini), transkripts Inbox laukā
