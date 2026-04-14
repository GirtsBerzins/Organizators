# Balss ievade: servera arhitektūra un rinda (ceļa karte)

Šis dokuments apkopo **mērķa arhitektūru** un **soļus**, lai jaunā čatā / sesijā būtu skaidrs konteksts. Pašreizējais MVP: `docs` → skatīt arī `KANBAN_MVP.md` (P4, G2–G5) un `supabase/functions/transcribe/index.ts`.

## Izdarīts (SV0)

- **`supabase/schema.sql`:** tabula `pending_voice_jobs` (statusi `queued` … `failed_retry`, `structured_tasks`, `next_retry_at`); bucket `voice-dumps` + RLS uz `storage.objects` (tikai savs `{user_id}/…` ceļš).
- **Edge:** `supabase/functions/process-voice` — lejupielādē audio no Storage, Gemini ar JSON shēmu (`title`, `energy_level`, `type`), 429 backoff 5s / 15s / 45s ar ±2s jitter (līdz 3 mēģinājumiem), tad `failed_retry` + `next_retry_at` (+5 min). Klients nedabū `429` tekstu — tikai `ok` / `processing_failed` u.c.
- **Privātums:** `docs/PRIVACY_POLICY.md` — punkts par īslaicīgu audio Storage.

## Pašreizējais stāvoklis (īss)

- **Klients:** `expo-av` — viens ieraksts (arī segmentēšanas variants), pēc **Stop** audio base64 tieši uz Edge Function `transcribe` (bez Storage). **SV1+:** plānots Storage augšupielāde + job rinda + izsaukums uz `process-voice`.
- **Serveris:** viena funkcija, sinhrona Gemini `generateContent`, `GEMINI_API_KEY` no Supabase secrets.
- **Ierobežojumi:** 429 / kvotas; liels fails vienā pieprasījumā; lietotājs redz kļūdas, ja API atsaka.

## Mērķa arhitektūra (“Runā un aizmirsti”)

1. **Frontend (UX)**  
   - Viens **nepārtraukts** ieraksts līdz **Stop** (bez obligātiem 20 s nogriezumiem produktā — tehniski: `expo-av` paliek MVP; `react-native-audio-recorder-player` bieži prasa **development build**, ne tikai Expo Go — izvēle dokumentēt pirms ieviešanas).  
   - Pēc Stop: **augšupielāde** uz **Supabase Storage** (piem. bucket `voice-dumps`), nevis milzīgs base64 caur `invoke`.  
   - UI: “Processing thoughts…” + progress; **nekad** nerādīt lietotājam neapstrādātu `429` tekstu — tikai draudzīgs stāvoklis.

2. **Backend**  
   - Trigeris: **Storage** `INSERT` / webhook → **Edge Function** (vai atsevišķa `process-voice` funkcija), kas nolasa failu, izsauc **Gemini multimodal** ar **viena pieprasījuma** transkripciju + (fāze 2) **JSON shēmu** (`title`, `energy_level`, `type`) — modela **ID** jāņem no pašreizējās Google dokumentācijas (`gemini-2.0-flash-*`, ne novecojuši nosaukumi).  
   - **Rinda / darba ieraksts:** tabula `pending_voice_jobs` (vai līdzīga): `id`, `user_id`, `storage_path`, `status`, `attempt_count`, `last_error_code`, `created_at`, `updated_at`.  
   - **429 / backoff (serverī):** piemēram, mēģinājumi ar gaidīšanu **5s ± 2s**, **15s ± 2s**, **45s ± 2s** (jitter); pēc neveiksmes → `failed_retry` + **cron** / **scheduled Edge** pēc **5 min** (Supabase: `pg_cron`, vai ārējs scheduler, vai Supabase “scheduled functions” — izvēle projektā).  
   - **Žurnalēšana:** `last_error` servera logā; klients tikai “still processing” / “done”.

3. **Rezultāts lietotājam**  
   - **Realtime** (Supabase Realtime) uz `items` / `tasks`: lietotājs redz jaunus ierakstus, kad serveris pabeidz — nav jāstāv Inbox.  
   - Jaunajam plūsmam jāsaskaņo ar **GTD** (`AGENTS.md`): `energy_level` tikai atļautās vērtības; `do_now` likums; `type` mapēšana uz esošo `items` modeli.

4. **Integritāte**  
   - Pēc veiksmīgas augšupielādes metadati jobam DB — apstrāde turpinās pat ja klients aizver app (servera darbs).  
   - Storage **RLS**: tikai īpašnieks lasa / dzēš savus `voice-dumps`; Edge izmanto **service role** tikai servera kontekstā (nekad klients).

## Ieteicamā ieviešanas secība

| Fāze | Saturs |
|------|--------|
| **0** | Shēma: `voice-dumps` bucket + RLS; `pending_voice_jobs` + indeksi; privātuma papildinājums (`G5`). |
| **1** | Klients: ieraksts → **signed upload** uz Storage → ieraksta job rindu (vai Storage webhook izsauc Edge bez rindas — atkarībā no dizaina). |
| **2** | Edge: nolasīt failu, Gemini viens pieprasījums, backoff + jitter, statusa atjauninājumi job tabulā. |
| **3** | Cron / scheduled: `failed_retry` atkārtota apstrāde. |
| **4** | Realtime + Inbox UI (“Processing…” no job statusa); kļūdu teksti caur `i18n`. |
| **5** | JSON → vairāki `items` (G2) + validācija + šķirošanas plūsma. |

## Riski / lēmumi pirms koda

- **Expo Go vs dev build** — garāks ieraksts + citas audio bibliotēkas bieži prasa **EAS / prebuild**.  
- **Gemini garš audio** — limits pēc **minūtēm / MB**; jāpārbauda aktuālais API.  
- **Izmaksas** — Storage + izsaukumi + egress; per-user limits.  
- **Auth** — `user_id` jobam: līdz F3 jādefinē “anonīms” vai obligāts konts.

## Saistība ar repozitoriju

- Esošā transkribācija: `supabase/functions/transcribe/`, `src/features/voice/useInboxVoiceCapture.ts`, `src/lib/transcribeClient.ts`.  
- Nākamais lielais solis: **šī ceļa karte** + shēmas izmaiņas tikai `supabase/schema.sql` (vienīgais avots tabulām/RLS).

---

*Atjaunināšana: pēc katras fāzes pabeigšanas atzīmēt `KANBAN_MVP.md` un īsi papildināt šo failu ar “Izdarīts”.*
