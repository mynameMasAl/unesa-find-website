# Database Relational Diagram — UNESA Find & Return

Dokumen ini berfokus pada **diagram relasi database (relational diagram)**: tabel, primary key (PK), foreign key (FK), kardinalitas, aturan integritas referensial, normalisasi, dan contoh join. Kamus kolom lengkap serta DBML ada di [`docs/ERD.md`](./ERD.md).

- DBMS: PostgreSQL (Supabase)
- Skema aplikasi: `public`
- Skema autentikasi: `auth.users` (Supabase Auth)
- Total tabel domain: **12 tabel** (`profiles`, `categories`, `locations`, `app_settings`, `reports`, `report_secrets`, `claims`, `handovers`, `matches`, `notifications`, `audit_logs`) — 11 tabel + `auth.users` eksternal; ditambah 1 view (`public_reports`).
- Semua relasi domain memakai `uuid` atau `smallint` dan dijaga FK + RLS.

> Legenda notasi Mermaid crow's foot:
> `||` = tepat satu, `|o` = nol atau satu, `o{` = nol atau banyak, `|{` = satu atau banyak.

---

## 1. Diagram Relasi Inti (Core Domain)

Fokus pada alur utama: **profil membuat laporan → laporan punya rahasia & klaim → klaim menghasilkan serah terima; laporan hilang dicocokkan dengan temuan.**

```mermaid
erDiagram
  PROFILES ||--o{ REPORTS : "membuat (1:N)"
  PROFILES ||--o{ CLAIMS : "mengajukan (1:N)"
  PROFILES |o--o{ CLAIMS : "memutuskan (0/1:N)"
  PROFILES |o--o{ HANDOVERS : "menyerahkan (0/1:N)"
  CATEGORIES ||--o{ REPORTS : "mengelompokkan (1:N)"
  LOCATIONS |o--o{ REPORTS : "lokasi (0/1:N)"
  REPORTS ||--o| REPORT_SECRETS : "rahasia (1:0..1)"
  REPORTS ||--o{ CLAIMS : "diklaim (1:N)"
  REPORTS ||--o{ HANDOVERS : "diserahkan (1:N)"
  CLAIMS |o--o{ HANDOVERS : "dasar serah terima (0/1:N)"
  REPORTS ||--o{ MATCHES : "lost_report (1:N)"
  REPORTS ||--o{ MATCHES : "found_report (1:N)"

  PROFILES {
    uuid id PK
    text email UK
    text full_name
    user_role role
    text phone
  }
  CATEGORIES {
    smallint id PK
    text name UK
    text slug UK
    text icon
  }
  LOCATIONS {
    smallint id PK
    text campus
    text name
    text kind
  }
  REPORTS {
    uuid id PK
    text code UK
    uuid reporter_id FK
    report_type type
    text title
    smallint category_id FK
    smallint location_id FK
    moderation_status moderation_status
    item_status item_status
    date event_date
    text photo_url
  }
  REPORT_SECRETS {
    uuid report_id PK
    text verification_answer
    text finder_name
    text finder_phone
  }
  CLAIMS {
    uuid id PK
    text code UK
    uuid report_id FK
    uuid claimant_id FK
    uuid decided_by FK
    claim_status status
    text answer
    text evidence_url
    timestamptz decided_at
  }
  HANDOVERS {
    uuid id PK
    uuid report_id FK
    uuid claim_id FK
    uuid officer_id FK
    text receiver_name
    timestamptz created_at
  }
  MATCHES {
    uuid id PK
    uuid lost_report_id FK
    uuid found_report_id FK
    smallint score
    text_array reasons
  }
```

### Relasi inti dalam bentuk tabel

| # | Parent | Child (FK) | Kardinalitas | Nullable | On Delete | Fungsi bisnis |
|---|---|---|---|---|---|---|
| 1 | `auth.users` | `profiles.id` | 1 : 1 | tidak | CASCADE | Profil otomatis saat signup |
| 2 | `profiles` | `reports.reporter_id` | 1 : N | tidak | CASCADE | Pelapor laporan |
| 3 | `profiles` | `claims.claimant_id` | 1 : N | tidak | CASCADE | Pengklaim barang |
| 4 | `profiles` | `claims.decided_by` | 0/1 : N | ya | SET NULL | Petugas yang memutuskan klaim |
| 5 | `profiles` | `handovers.officer_id` | 0/1 : N | ya | SET NULL | Petugas serah terima |
| 6 | `categories` | `reports.category_id` | 1 : N | tidak | RESTRICT | Kategori barang |
| 7 | `locations` | `reports.location_id` | 0/1 : N | ya | RESTRICT | Lokasi kampus |
| 8 | `reports` | `report_secrets.report_id` | 1 : 0..1 | tidak | CASCADE | Jawaban rahasia & kontak penemu |
| 9 | `reports` | `claims.report_id` | 1 : N | tidak | CASCADE | Klaim atas barang temuan |
| 10 | `reports` | `handovers.report_id` | 1 : N | tidak | CASCADE | Serah terima barang |
| 11 | `claims` | `handovers.claim_id` | 0/1 : N | ya | SET NULL | Klaim yang mendasari serah terima |
| 12 | `reports` | `matches.lost_report_id` | 1 : N | tidak | CASCADE | Laporan hilang dalam pasangan match |
| 13 | `reports` | `matches.found_report_id` | 1 : N | tidak | CASCADE | Laporan temuan dalam pasangan match |

---

## 2. Diagram Relasi Lengkap (Termasuk Notifikasi & Audit)

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "id"
  PROFILES ||--o{ REPORTS : "reporter_id"
  PROFILES ||--o{ CLAIMS : "claimant_id"
  PROFILES |o--o{ CLAIMS : "decided_by"
  PROFILES |o--o{ HANDOVERS : "officer_id"
  PROFILES ||--o{ NOTIFICATIONS : "user_id"
  PROFILES |o--o{ AUDIT_LOGS : "actor_id"

  CATEGORIES ||--o{ REPORTS : "category_id"
  LOCATIONS |o--o{ REPORTS : "location_id"
  REPORTS ||--o| REPORT_SECRETS : "report_id"
  REPORTS ||--o{ CLAIMS : "report_id"
  REPORTS ||--o{ HANDOVERS : "report_id"
  REPORTS ||--o{ MATCHES : "lost_report_id"
  REPORTS ||--o{ MATCHES : "found_report_id"
  CLAIMS |o--o{ HANDOVERS : "claim_id"

  AUTH_USERS {
    uuid id PK
    text email
    jsonb raw_user_meta_data
  }
  PROFILES {
    uuid id PK,FK
    text email UK
    text full_name
    user_role role
    text phone
    text avatar_url
    timestamptz created_at
    timestamptz updated_at
  }
  CATEGORIES {
    smallint id PK
    text name UK
    text slug UK
    text icon
    smallint sort_order
  }
  LOCATIONS {
    smallint id PK
    text campus
    text name
    text kind
  }
  APP_SETTINGS {
    text key PK
    jsonb value
    text description
    timestamptz updated_at
  }
  REPORTS {
    uuid id PK
    text code UK
    uuid reporter_id FK
    text reporter_display
    report_type type
    text title
    text brand
    text description
    smallint category_id FK
    text campus
    smallint location_id FK
    text location_detail
    date event_date
    time event_time
    text photo_url
    moderation_status moderation_status
    text rejection_reason
    item_status item_status
    text storage_location
    text verification_question
    timestamptz published_at
    timestamptz archived_at
    timestamptz created_at
    timestamptz updated_at
  }
  REPORT_SECRETS {
    uuid report_id PK,FK
    text verification_answer
    text finder_name
    text finder_phone
  }
  CLAIMS {
    uuid id PK
    text code UK
    uuid report_id FK
    uuid claimant_id FK
    text answer
    text evidence_url
    text evidence_name
    text note
    claim_status status
    text rejection_reason
    uuid decided_by FK
    timestamptz decided_at
    timestamptz created_at
    timestamptz updated_at
  }
  HANDOVERS {
    uuid id PK
    uuid report_id FK
    uuid claim_id FK
    text receiver_name
    text note
    text file_url
    uuid officer_id FK
    timestamptz created_at
  }
  MATCHES {
    uuid id PK
    uuid lost_report_id FK
    uuid found_report_id FK
    smallint score
    text_array reasons
    timestamptz created_at
  }
  NOTIFICATIONS {
    uuid id PK
    uuid user_id FK
    notification_type type
    text title
    text body
    text href
    boolean is_read
    timestamptz created_at
  }
  AUDIT_LOGS {
    bigint id PK
    uuid actor_id FK
    text actor_name
    user_role actor_role
    text action
    text entity_type
    text entity_id
    jsonb before_data
    jsonb after_data
    jsonb metadata
    timestamptz created_at
  }
```

**Catatan relasi tanpa FK fisik:**
- `audit_logs.entity_type` + `entity_id` → **polimorfik** (menunjuk `reports.code`, `claims.code`, `profiles.id`, `rekap`, dll.; tidak dibuat FK agar log tetap ada meski entitas dihapus).
- `notifications.href` → deep link aplikasi (string), bukan FK.
- `app_settings` → tabel konfigurasi mandiri (tanpa relasi).
- `public_reports` → **VIEW** dari `reports ⋈ categories ⟕ locations`, bukan tabel fisik.

---

## 3. Diagram Ketergantungan & Aturan Hapus

```mermaid
flowchart TB
  U[auth.users] -- CASCADE --> P[profiles]
  P -- CASCADE --> R[reports]
  P -- CASCADE --> C[claims]
  P -- SET NULL --> C
  P -- SET NULL --> H[handovers]
  P -- CASCADE --> N[notifications]
  P -- SET NULL --> AL[audit_logs]

  CAT[categories] -- RESTRICT --> R
  LOC[locations] -- RESTRICT --> R
  R -- CASCADE --> RS[report_secrets]
  R -- CASCADE --> C
  R -- CASCADE --> H
  R -- CASCADE --> M[matches]
  C -- SET NULL --> H

  classDef master fill:#EAF1FC,stroke:#1E4FA3,color:#122C52;
  classDef privat fill:#FFF5D6,stroke:#8A5B00,color:#122C52;
  classDef log fill:#F5F7FA,stroke:#64748B,color:#122C52;
  class CAT,LOC master;
  class RS privat;
  class AL,N log;
```

Aturan hapus penting:
- Menghapus user (`profiles`) akan menghapus laporan, klaim, notifikasi miliknya (**CASCADE**), sedangkan keputusan klaim dan serah terima yang pernah dibuat petugas tetap tersimpan dengan `decided_by`/`officer_id = NULL` (**SET NULL**).
- Menghapus laporan akan menghapus secret, klaim, handover, dan match terkait (**CASCADE**).
- Master `categories`/`locations` tidak boleh terhapus jika masih dipakai laporan (**RESTRICT** default FK).
- `handovers.claim_id` diset `NULL` jika klaim dihapus; riwayat serah terima fisik tetap ada.

---

## 4. Constraint & Aturan Integritas Data

| Objek | Aturan | Tujuan |
|---|---|---|
| `reports.code` | Trigger `set_report_code` → `LP-xxxx` / `TM-xxxx` | Nomor laporan unik & mudah dibaca |
| `claims.code` | Trigger `set_claim_code` → `KL-xxxx` | Nomor klaim unik |
| `reports` check | `type = 'found' OR item_status IS NULL` | Laporan hilang tidak punya status barang |
| `matches.score` check | `score BETWEEN 0 AND 100` | Skor kecocokan valid |
| `matches` unique | `(lost_report_id, found_report_id)` | Satu pasangan lost–found hanya sekali |
| `claims_one_active_per_user` | Partial unique `(report_id, claimant_id) WHERE status IN ('pending','approved')` | Satu pengguna satu klaim aktif per barang |
| `locations` unique | `(campus, name)` | Nama lokasi unik per kampus |
| `profiles.email` unique | `email` | Satu akun per email kampus |
| `categories.name`, `categories.slug` | unique | Konsisten untuk filter & tampilan |
| Storage bucket | `report-photos` public; `claim-evidence` private | Privasi bukti klaim |
| Trigger `touch_updated_at` | Update otomatis `updated_at` | Audit perubahan data |
| Trigger `handle_new_user` | Insert `profiles` dari `auth.users` | Sinkronisasi akun & profil |
| `write_audit` | Insert `audit_logs` di RPC | Jejak audit aktivitas |

### Index penting untuk relasi & query

| Tabel | Index | Kolom | Kegunaan |
|---|---|---|---|
| `reports` | `reports_catalog_idx` | `(moderation_status, type, event_date desc)` | Katalog & filter tanggal |
| `reports` | `reports_reporter_idx` | `(reporter_id, created_at desc)` | Riwayat laporan user |
| `reports` | `reports_category_idx` | `(category_id)` | Join/filter kategori |
| `reports` | `reports_campus_idx` | `(campus)` | Filter kampus |
| `reports` | `reports_title_trgm_idx`, `reports_description_trgm_idx` | GIN trigram | Pencarian teks & similarity matching |
| `claims` | `claims_one_active_per_user` | partial unique | Cegah klaim ganda aktif |
| `claims` | `claims_queue_idx` | `(status, created_at desc)` | Antrean verifikasi security |
| `claims` | `claims_report_idx` | `(report_id)` | Semua klaim per barang |
| `matches` | `matches_lost_idx`, `matches_found_idx` | `(lost_report_id/found_report_id, score desc)` | Rekomendasi kecocokan |
| `notifications` | `notifications_user_idx` | `(user_id, created_at desc)` | Daftar notifikasi user |
| `audit_logs` | `audit_created_idx` | `(created_at desc)` | Log audit terbaru |
| `audit_logs` | `audit_entity_idx` | `(entity_type, entity_id)` | Filter entitas audit |

---

## 5. Normalisasi & Alasan Desain

| Aspek | Penerapan | Keterangan |
|---|---|---|
| 1NF | Semua kolom atomik; array hanya `matches.reasons` (`text[]`) | Array alasan match sengaja denormalisasi untuk tampilan cepat |
| 2NF | Semua atribut non-key bergantung penuh pada PK | `report_secrets` dipisah karena PK-nya `report_id` (1:1) |
| 3NF | Master `categories`, `locations` dipisah; laporan hanya menyimpan FK | Nama kategori/lokasi tidak diduplikasi di `reports` |
| Snapshot sengaja | `reports.reporter_display`, `audit_logs.actor_name`, `actor_role`, `handovers.receiver_name` | Menjaga riwayat tetap terbaca walau profil berubah/dihapus |
| JSONB sengaja | `app_settings.value`, `audit_logs.before_data/after_data/metadata` | Fleksibel untuk konfigurasi & audit tanpa mengubah skema |
| View keamanan | `public_reports` | Memisahkan kolom publik dari kolom privat |
| Privasi terpisah | `report_secrets` | Jawaban acuan & kontak penemu tidak ikut query katalog |
| Soft archive | `reports.archived_at` + `item_status = 'archived'` | Data tidak langsung dihapus |
| Denormalisasi ringan | `reports.reporter_display` | Menghindari join `profiles` di katalog publik & menjaga privasi nama |

---

## 6. Contoh Query Relasi (SQL)

### 6.1 Detail laporan + kategori + lokasi + secret (staff)

```sql
select
  r.id, r.code, r.type, r.title, r.description,
  r.moderation_status, r.item_status, r.storage_location,
  c.name as category_name,
  l.name as location_name,
  s.verification_answer, s.finder_name, s.finder_phone
from public.reports r
join public.categories c on c.id = r.category_id
left join public.locations l on l.id = r.location_id
left join public.report_secrets s on s.report_id = r.id
where r.id = $1;
```

### 6.2 Antrean klaim + pengklaim + barang

```sql
select
  cl.id, cl.code, cl.status, cl.created_at,
  p.full_name as claimant_name, p.email as claimant_email,
  r.code as report_code, r.title, r.item_status, r.storage_location
from public.claims cl
join public.profiles p on p.id = cl.claimant_id
join public.reports r on r.id = cl.report_id
where cl.status = 'pending'
order by cl.created_at desc;
```

### 6.3 Rekomendasi kecocokan untuk laporan hilang

```sql
select
  m.score, m.reasons,
  f.id as found_id, f.code, f.title, f.photo_url, f.event_date, f.item_status
from public.matches m
join public.reports f on f.id = m.found_report_id
where m.lost_report_id = $1
order by m.score desc;
```

### 6.4 Riwayat klaim pengguna + timeline barang

```sql
select
  cl.id, cl.code, cl.status, cl.created_at, cl.decided_at,
  r.title, r.photo_url, r.item_status, r.storage_location
from public.claims cl
join public.reports r on r.id = cl.report_id
where cl.claimant_id = auth.uid()
order by cl.created_at desc;
```

### 6.5 Rekap laporan per periode (admin)

```sql
select
  r.code, r.type, r.title, r.event_date,
  c.name as category_name, r.campus, r.item_status, r.moderation_status,
  r.reporter_display
from public.reports r
join public.categories c on c.id = r.category_id
where r.event_date between $1 and $2
order by r.created_at desc
limit $3 offset $4;
```

---

## 7. Checklist Visualisasi Diagram Relasi

Saat menggambar ulang di Figma / Lucidchart / Eraser / draw.io:

1. Tempatkan **`reports`** di tengah sebagai entitas inti.
2. Kelompokkan:
   - **Master**: `categories`, `locations`, `app_settings`
   - **Identitas**: `profiles` (hubungkan ke `auth.users`)
   - **Transaksi inti**: `reports`, `report_secrets`, `claims`, `handovers`, `matches`
   - **Sistem**: `notifications`, `audit_logs`
3. Tandai `report_secrets` dengan ikon gembok/privasi.
4. Tandai `matches` sebagai **associative entity** dengan dua garis FK ke `reports`.
5. Gunakan notasi crow's foot:
   - `profiles ||—o{ reports`
   - `reports ||—o| report_secrets`
   - `reports ||—o{ claims`
   - `claims |o—o{ handovers`
   - `reports ||—o{ matches` (dua relasi: lost & found)
6. Beri label pada garis relasi (nama FK), bukan hanya simbol.
7. Tampilkan `public_reports` sebagai kotak putus-putus berlabel **VIEW**.
8. Cantumkan aturan `ON DELETE CASCADE / SET NULL / RESTRICT` di catatan kaki diagram.
