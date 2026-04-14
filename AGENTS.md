# AGENTS: Projekta vadlīnijas

## Projekts
GTD (Getting Things Done) iPhone-first MVP ar Expo React Native un Supabase.

## Mērķis
Uzturēt fokusu uz 1-2 svarīgākajiem uzdevumiem dienā, samazinot sistēmas troksni.

## Komunikācijas režīms (izpildes laikā)
- Ja lietotājs pieprasa "soli pa solim", sniegt tikai **vienu darbību vienā ziņā**.
- Nākamo darbību dot tikai pēc lietotāja apstiprinājuma (`ok`).
- Ja lietotājs raksta **"terminālī"**, tas nozīmē: aģentam **jāpārbauda Cursor termināļa izvade** (projekta `terminals` žurnāli / pēdējā komanda), nevis tikai jautā lietotājam pēc teksta.
- Ja lietotājam kaut kas **jāielīmē citā vietnē** (Supabase SQL Editor, konsoles logs, utml.) un tas **nav noslēpums**: aģents **šajā čatā** iedod **viena koda bloka** formā (atvēršanas ` ``` ` savā rindā), lai Cursor **Copy** kopē ar vienu klikšķi. Papildu atkārtojums drīkst būt `docs/COPY_PASTE_RUNBOOKS.md`, bet **ne tā vietā** par čatu.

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

## Balss ievade (produkta mērķis, uzticēts izpildei)
- **Rezultāts:** Inbox ir **ērti lietojama balss ievade** ar **augstu transkribācijas kvalitāti** latviešu valodā, **neatkarīgi** no tā, vai iPhone sistēmas diktātam ir latviešu — tas nav vienīgais ceļš.
- **Ierīce:** iPhone-first (Expo); implementācija nedrīkst būt nejauši sašaurināta tikai uz vienu Android variantu, bet primārais tests un UX — tālrunis, uz kuru mērķē projekts.
- **Arhitektūra:** kur audio īslaicīgi nonāk, ar ko API runā un vai kaut ko glabā ilgtermiņā — izstrādes lēmums, ja tas ir **drošs**, **privātuma politikai atbilstošs** un sniedz uzticamu tekstu. Lietotājam galvenais ir **gatavs teksts ievadei**, ne shēmas skaidrojums UI.

## Uzdevumu un progresa uzskaite
- Vienīgais **projekta uzdevumu / paralēlo darbu** saraksts: `KANBAN_MVP.md` (Backlog, In Progress, Review, Done; apakšsadaļas **Paralēls:**).
- Kad aģents **pabeidz** darbu, kas tur ir ierakstīts kā atvērts punkts, **uzreiz** atzīmē to ar `- [x]` vai pārvieto uz **Done** ar jaunu `Dx` rindu, ja tā ir pieņemtā konvencija — lai nekas „pazūd” starp čatiem.

## Izmaiņu politika aģentiem
- Mainīt tikai ar GTD saistīto funkcionalitāti.
- Pirms merge: `npx tsc --noEmit`.
- Ja mainās loģika `sorting`, `projectEngine` vai `focus`, jāatjaunina arī attiecīgais UI ekrāns.

## Git / commit (bez liekas gaidīšanas)
- Kad pabeigta **saistīta, loģiska** izmaiņu grupa (fīča + nepieciešamie tulkojumi / `KANBAN_MVP.md` atzīme vienā piegājienā), aģents drīkst veikt **`git commit`** ar skaidru ziņojumu **bez papildu lietotāja atgādinājuma**, ja nav apzināti puspabeigts haoss.
- **Nekad** necommitēt `.env`, `.env.supabase.secrets`, eksportētus žurnālus ar atslēgām, `service_role` atslēgas.
- Ja lietotājs skaidri lūdz **necommitēt** vai notiek eksperiments atsevišķā zarā — respektēt.
