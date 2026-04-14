# Organizators (GTD MVP)

Mobilā GTD lietotne ar iPhone-first pieeju (`Expo React Native` + `Supabase`), fokusēta uz Inbox iztukšošanu, ātru šķirošanu un dziļā darba aizsardzību.

## Progresa izsekošana

| Modulis | Statuss | Progress |
|---|---|---|
| Datu kodols (Supabase) | Done | 100% |
| Šķirošanas loģika | In Progress | 85% |
| Projektu dzinējs | In Progress | 70% |
| Fokusa režīms | Done | 100% |
| Valodas / i18n | In Progress | 75% |
| UI/UX Polishing | In Progress | 45% |
| Revīziju modulis | In Progress | 40% |
| Balss → Inbox (Gemini, Edge Function) | In Progress | 60% |

## Balss transkribācija (Inbox)

1. Izveido [Google AI Studio](https://aistudio.google.com/) API atslēgu.
2. Supabase projektā: `supabase secrets set GEMINI_API_KEY=<key>` tad `supabase functions deploy transcribe` (CLI no šī repo saknes).
3. Lietotnei izveido `.env` no šablona: nokopē `.env.example` → `.env` un aizpildi `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (`.env` netiek commitēts).
4. `supabase/config.toml` — funkcijai `transcribe` ir `verify_jwt = false` (MVP, kamēr nav Auth); pirms publiskas izlaišanas ieteicams ieslēgt JWT un kvotas.

Audio tiek nosūtīts uz tavu Supabase Edge Function; tur izsaukts Gemini (`gemini-2.0-flash`, fallback `gemini-1.5-flash`). Ilgtermiņā audio **neglabājam** serverī šajā plūsmā (tikai transkripcijas pieprasījums).
