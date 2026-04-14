# Privātuma politika (melnraksts)

**Statuss:** melnraksts pirms publicēšanas. Pirms App Store / Play publicēšanas vai reālas lietotāju datu apstrādes **jāpārskata ar juristu** un jāaizpilda iekavās norādītie lauki.

**Pēdējā atjaunināšanas datums:** [DATUMS]

## 1. Pārzinis

Personas datu pārzinis ir **[JŪSU UZŅĒMUMA / VĀRDS, REĢ.NR., ADRESE]**.

Saziņai par datu aizsardzību: **[E-PASTS]**.

## 2. Kādi dati tiek apstrādāti

- **Konts un autentifikācija:** e-pasts vai cits identifikators, ko nodrošina **[Supabase Auth]** (ja lietojat pieteikšanos).
- **Lietotnes saturs (GTD):** uzdevumi, projekti, atzīmes, kalendāra lauki un citi ieraksti, ko tu ievadi lietotnē un kas tiek sinhronizēti ar datubāzi.
- **Tehniskie dati:** ierīces tips, kļūdu žurnāli, ja tie ir ieslēgti diagnostikai (precizēt pēc implementācijas).

## 3. Balss ievade un ārējie pakalpojumi

Ja lietotnē ir **balss ievade** (piemēram, poga “Ierunāt” / “Voice Pulse”):

- **Audio ieraksts** var tikt nosūtīts uz **ārēju pakalpojumu sniedzēju** runas–teksta vai saprašanas nolūkos (piemēram, **Google Gemini API**, **OpenAI Whisper** vai līdzīgs pakalpojums — precizēt pēc izvēles).
- **Īslaicīga glabāšana (servera pipeline):** balss fails var tikt augšupielādēts **Supabase Storage** privātā bucketā (`voice-dumps`, ceļš saistīts ar lietotāja kontu), līdz transkripcijas/apstrādes solis to apstrādā vai dzēš; apstrādes statuss var tikt glabāts datubāzes rindā (piem., `pending_voice_jobs`). Glabāšanas termiņš un dzēšanas kārtība pēc veiksmīgas apstrādes — **[PRECIZĒT]**.
- Šie pakalpojumi apstrādā saturu saskaņā ar **attiecīgā sniedzēja** privātuma politiku un noteikumiem.
- Mēs neizmantojam balss ierakstu **reklāmas profilēšanai**, ja vien nav atsevišķi paskaidrots citādi un piekrišana nav pieprasīta atbilstoši normām.

Detalizēts apraksts par katru izmantoto pakalpojumu: **[sadaļa “Trešās puses” vai atsevišķs dokuments]**.

## 4. Datu glabāšana un infrastruktūra

- **Datubāze un failu glabātuve:** **[Supabase]** (reģions / hostinga vieta: **[PRECIZĒT]**).
- Datu **glabāšanas termiņš:** kamēr pastāv konts vai līdz dzēšanai pēc lietotāja pieprasījuma [PRECIZĒT dzēšanas politiku].

## 5. Juridiskais pamats (ES / EEZ)

Atkarībā no funkcijas: līgums, leģitīmā interese (piem., drošība), vai **piekrīšana** (piem., sensitīvāka apstrāde vai mārketings, ja būs).

## 6. Tavas tiesības

Tu vari pieprasīt **piekļuvi**, **labojumu**, **dzēšanu**, **ierobežojumu**, **iebildumu** un, kur piemērojams, **datu pārnesamību**. Sūdzības var iesniegt **Datu valsts inspekcijā** (Latvija) vai citā kompetentā iestādē.

## 7. Bērni

Lietotne nav paredzēta **[precizēt vecumu]** vecākiem bērniem bez vecāku piekrišanas [PRECIZĒT].

## 8. Izmaiņas

Politiku varam atjaunināt. Par būtiskām izmaiņām [PRECIZĒT: paziņošanas veids — lietotne, e-pasts].

---

*Šis dokuments ir informatīvs melnraksts; tas nav juridiska konsultācija.*
