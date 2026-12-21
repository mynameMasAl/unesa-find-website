# ERD — UNESA Find & Return

Dokumen ini merangkum model data aplikasi **UNESA Find & Return** (Next.js + Supabase/PostgreSQL) berdasarkan migrasi SQL aktual di `supabase/migrations/`.

- Database: PostgreSQL (Supabase)
- Skema: `public` + `auth.users` milik Supabase Auth
- Pola akses: semua tabel memakai RLS; mutasi data dilakukan lewat RPC `security definer`
- Nama tabel/kolom: `snake_case`
- ID utama: `uuid` (`gen_random_uuid()`), kecuali master data `smallint identity` dan `audit_logs.id` `bigint identity`
- Waktu: `timestamptz` (default `now()`), tanggal kejadian: `date`, jam: `time`
- Kode bisnis: `LP-xxxx` (laporan hilang), `TM-xxxx` (temuan), `KL-xxxx` (klaim) dari sequence + trigger

---

## 1. Aktor & Peran

| Peran (`user_role`) | Kode | Kewenangan utama |
|---|---|---|
| Mahasiswa | `mahasiswa` | Buat laporan, klaim barang temuan, lihat riwayat sendiri |
| Dosen | `dosen` | Sama seperti mahasiswa |
| Staf | `staf` | Sama seperti mahasiswa |
| Security | `security` | Verifikasi klaim, terima barang di pos, catat serah terima, input temuan cepat |
| Admin | `admin` | Moderasi laporan, rekapitulasi & ekspor, log audit, akses ruang security |

Peran disimpan di `profiles.role` dan diisi otomatis dari metadata user saat signup (`handle_new_user`).

---

## 2. Diagram ERD (Mermaid)

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "id (cascade)"
  PROFILES ||--o{ REPORTS : "reporter_id"
  PROFILES ||--o{ CLAIMS : "claimant_id"
  PROFILES |o--o{ CLAIMS : "decided_by (set null)"
  PROFILES |o--o{ HANDOVERS : "officer_id (set null)"
  PROFILES ||--o{ NOTIFICATIONS : "user_id"
  PROFILES |o--o{ AUDIT_LOGS : "actor_id (set null)"

  CATEGORIES ||--o{ REPORTS : "category_id"
  LOCATIONS |o--o{ REPORTS : "location_id"

  REPORTS ||--o| REPORT_SECRETS : "report_id (1:1)"
  REPORTS ||--o{ CLAIMS : "report_id"
  REPORTS ||--o{ HANDOVERS : "report_id"
  REPORTS ||--o{ MATCHES : "lost_report_id"
  REPORTS ||--o{ MATCHES : "found_report_id"
  CLAIMS |o--o{ HANDOVERS : "claim_id (set null)"

  AUTH_USERS {
    uuid id PK "auth.users.id (Supabase Auth)"
    text email
    jsonb raw_user_meta_data
  }

  PROFILES {
    uuid id PK "FK auth.users.id, cascade"
    text email UK
    text full_name
    user_role role "default mahasiswa"
    text phone
    text avatar_url
    timestamptz created_at
    timestamptz updated_at
  }

  CATEGORIES {
    smallint id PK "identity"
    text name UK
    text slug UK
    text icon "default package"
    smallint sort_order "default 0"
  }

  LOCATIONS {
    smallint id PK "identity"
    text campus
    text name
    text kind "default gedung"
  }

  APP_SETTINGS {
    text key PK
    jsonb value
    text description
    timestamptz updated_at
  }

  REPORTS {
    uuid id PK
    text code UK "LP-xxxx / TM-xxxx (trigger)"
    uuid reporter_id FK "profiles.id, cascade"
    text reporter_display "nama disamarkan (depan.)"
    report_type type "lost | found"
    text title
    text brand
    text description
    smallint category_id FK "categories.id"
    text campus
    smallint location_id FK "locations.id, nullable"
    text location_detail
    date event_date
    time event_time
    text photo_url
    moderation_status moderation_status "default pending"
    text rejection_reason
    item_status item_status "nullable; null untuk lost"
    text storage_location
    text verification_question
    timestamptz published_at
    timestamptz archived_at
    timestamptz created_at
    timestamptz updated_at
  }

  REPORT_SECRETS {
    uuid report_id PK "FK reports.id, cascade"
    text verification_answer
    text finder_name
    text finder_phone
  }

  CLAIMS {
    uuid id PK
    text code UK "KL-xxxx (trigger)"
    uuid report_id FK "reports.id, cascade"
    uuid claimant_id FK "profiles.id, cascade"
    text answer
    text evidence_url
    text evidence_name
    text note
    claim_status status "default pending"
    text rejection_reason
    uuid decided_by FK "profiles.id, set null"
    timestamptz decided_at
    timestamptz created_at
    timestamptz updated_at
  }

  HANDOVERS {
    uuid id PK
    uuid report_id FK "reports.id, cascade"
    uuid claim_id FK "claims.id, set null"
    text receiver_name
    text note
    text file_url
    uuid officer_id FK "profiles.id, set null"
    timestamptz created_at
  }

  MATCHES {
    uuid id PK
    uuid lost_report_id FK "reports.id, cascade"
    uuid found_report_id FK "reports.id, cascade"
    smallint score "0..100"
    text_array reasons
    timestamptz created_at
  }

  NOTIFICATIONS {
    uuid id PK
    uuid user_id FK "profiles.id, cascade"
    notification_type type
    text title
    text body
    text href "deep link relatif"
    boolean is_read "default false"
    timestamptz created_at
  }

  AUDIT_LOGS {
    bigint id PK "identity"
    uuid actor_id FK "profiles.id, set null"
    text actor_name
    user_role actor_role "nullable"
    text action
    text entity_type "polimorfik"
    text entity_id "polimorfik (code/uuid)"
    jsonb before_data
    jsonb after_data
    jsonb metadata "default {}"
    timestamptz created_at
  }
```

> Catatan: `entity_type` + `entity_id` pada `audit_logs` bersifat polimorfik (tanpa FK), dan `notifications.href` hanya string deep link. `public_reports` adalah VIEW read-only, bukan tabel.

---

## 3. Alur Status (State Machine)

### 3.1 Moderasi laporan (`reports.moderation_status`)

```mermaid
stateDiagram-v2
  [*] --> pending : create_report
  pending --> published : approve_report (admin)
  pending --> rejected : reject_report (admin + alasan)
  rejected --> pending : perbaiki & kirim ulang (create_report)
  published --> published : update / matching
```

### 3.2 Siklus barang temuan (`reports.item_status`)

Hanya untuk `reports.type = 'found'`; laporan hilang (`lost`) selalu `item_status = NULL` (constraint `lost_has_no_item_status`).

```mermaid
stateDiagram-v2
  [*] --> with_finder : create_report (handed_to_security=false)
  [*] --> stored : create_report (handed_to_security=true)
  with_finder --> stored : store_item (security/admin)
  stored --> claimed : decide_claim approve
  with_finder --> claimed : decide_claim approve
  claimed --> returned : mark_item_returned (security/admin)
  returned --> archived : archive_stale_items (setelah N hari)
```

### 3.3 Klaim (`claims.status`)

```mermaid
stateDiagram-v2
  [*] --> pending : submit_claim
  pending --> approved : decide_claim approve=true
  pending --> rejected : decide_claim approve=false (wajib alasan)
  pending --> rejected : otomatis saat klaim lain disetujui
  approved --> [*]
  rejected --> [*]
```

Aturan penting:
- Satu pengklaim hanya boleh punya **satu klaim aktif** (`pending`/`approved`) per laporan (partial unique index `claims_one_active_per_user`).
- Saat klaim disetujui, semua klaim `pending` lain pada laporan yang sama otomatis `rejected` dengan alasan `"Barang telah diklaim oleh pengguna lain."`.
- `item_status` barang berubah menjadi `claimed`; setelah serah terima menjadi `returned`.

---

## 4. Daftar Enum

| Enum | Nilai |
|---|---|
| `user_role` | `mahasiswa`, `dosen`, `staf`, `security`, `admin` |
| `report_type` | `lost`, `found` |
| `moderation_status` | `pending`, `published`, `rejected` |
| `item_status` | `with_finder`, `stored`, `claimed`, `returned`, `archived` |
| `claim_status` | `pending`, `approved`, `rejected`, `cancelled` |
| `notification_type` | `match`, `report_approved`, `report_rejected`, `claim_submitted`, `claim_approved`, `claim_rejected`, `item_returned`, `system` |

---

## 5. Kamus Data per Tabel

### 5.1 `profiles`

Profil publik pengguna, 1:1 dengan `auth.users`.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` | tidak | — | PK, FK `auth.users(id)` `on delete cascade` |
| `email` | `text` | tidak | — | Unique; email kampus UNESA (`@unesa.ac.id`, `@mhs.unesa.ac.id`) |
| `full_name` | `text` | tidak | — | Nama lengkap |
| `role` | `user_role` | tidak | `mahasiswa` | Peran akses |
| `phone` | `text` | ya | — | Nomor HP opsional |
| `avatar_url` | `text` | ya | — | URL avatar opsional |
| `created_at` | `timestamptz` | tidak | `now()` | — |
| `updated_at` | `timestamptz` | tidak | `now()` | Di-touch trigger `profiles_touch` |

Trigger `on_auth_user_created` → `handle_new_user()` membuat baris `profiles` otomatis.

### 5.2 `categories`

Master kategori barang.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `smallint` | tidak | identity | PK |
| `name` | `text` | tidak | — | Unique |
| `slug` | `text` | tidak | — | Unique, dipakai filter katalog |
| `icon` | `text` | tidak | `'package'` | Nama ikon kategori |
| `sort_order` | `smallint` | tidak | `0` | Urutan tampilan |

Seed: 10 kategori (dompet, botol, elektronik, kunci, tas, pakaian, buku, kartu, aksesori, lainnya).

### 5.3 `locations`

Master lokasi kampus.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `smallint` | tidak | identity | PK |
| `campus` | `text` | tidak | — | `Kampus Ketintang` / `Kampus Lidah Wetan` |
| `name` | `text` | tidak | — | Nama lokasi |
| `kind` | `text` | tidak | `'gedung'` | `gedung`, `kantin`, `masjid`, `parkir`, `lapangan`, dll. |

Constraint unik: `(campus, name)`.

### 5.4 `app_settings`

Pengaturan sistem berbentuk key-value JSON.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `key` | `text` | tidak | — | PK |
| `value` | `jsonb` | tidak | — | Nilai pengaturan |
| `description` | `text` | ya | — | Deskripsi |
| `updated_at` | `timestamptz` | tidak | `now()` | — |

Contoh key: `matching` (`{threshold: 50, high: 70}`), `archive` (`{days: 30}`), `report_limit` (`{per_day: 10}`).

### 5.5 `reports`

Laporan barang hilang (`lost`) maupun temuan (`found`).

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` | tidak | `gen_random_uuid()` | PK |
| `code` | `text` | ya | trigger | Unique; `LP-xxxx` untuk lost, `TM-xxxx` untuk found |
| `reporter_id` | `uuid` | tidak | — | FK `profiles(id)` `on delete cascade` |
| `reporter_display` | `text` | tidak | `'Pengguna'` | Nama disamarkan (contoh `R. A.`) |
| `type` | `report_type` | tidak | — | `lost` / `found` |
| `title` | `text` | tidak | — | Nama barang |
| `brand` | `text` | ya | — | Merek opsional |
| `description` | `text` | tidak | — | Deskripsi umum (tanpa data rahasia) |
| `category_id` | `smallint` | tidak | — | FK `categories(id)` |
| `campus` | `text` | tidak | — | Kampus |
| `location_id` | `smallint` | ya | — | FK `locations(id)` |
| `location_detail` | `text` | ya | — | Detail lokasi bebas |
| `event_date` | `date` | tidak | — | Tanggal kejadian |
| `event_time` | `time` | ya | — | Jam kejadian |
| `photo_url` | `text` | tidak | — | URL foto di bucket `report-photos` |
| `moderation_status` | `moderation_status` | tidak | `pending` | Status moderasi |
| `rejection_reason` | `text` | ya | — | Alasan penolakan moderator |
| `item_status` | `item_status` | ya | — | Hanya untuk `found`; constraint `lost_has_no_item_status` |
| `storage_location` | `text` | ya | — | Lokasi fisik penyimpanan di pos |
| `verification_question` | `text` | tidak | — | Pertanyaan verifikasi publik |
| `published_at` | `timestamptz` | ya | — | Waktu tayang |
| `archived_at` | `timestamptz` | ya | — | Waktu arsip |
| `created_at` | `timestamptz` | tidak | `now()` | — |
| `updated_at` | `timestamptz` | tidak | `now()` | Trigger `reports_touch` |

Index: `reports_catalog_idx (moderation_status, type, event_date desc)`, `reports_reporter_idx`, `reports_category_idx`, `reports_campus_idx`, GIN trigram pada `title` dan `description`.

### 5.6 `report_secrets`

Data privat penemu/jawaban acuan, 1:1 dengan `reports`.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `report_id` | `uuid` | tidak | — | PK, FK `reports(id)` `on delete cascade` |
| `verification_answer` | `text` | tidak | — | Jawaban acuan verifikasi klaim |
| `finder_name` | `text` | ya | — | Nama penemu (privat) |
| `finder_phone` | `text` | ya | — | Nomor penemu (privat) |

### 5.7 `claims`

Pengajuan klaim barang temuan oleh pemilik.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` | tidak | `gen_random_uuid()` | PK |
| `code` | `text` | ya | trigger | Unique; format `KL-xxxx` |
| `report_id` | `uuid` | tidak | — | FK `reports(id)` `on delete cascade` |
| `claimant_id` | `uuid` | tidak | — | FK `profiles(id)` `on delete cascade` |
| `answer` | `text` | tidak | — | Jawaban ciri khusus dari pengklaim |
| `evidence_url` | `text` | tidak | — | Bukti di bucket privat `claim-evidence` |
| `evidence_name` | `text` | ya | — | Nama file bukti |
| `note` | `text` | ya | — | Catatan pengklaim |
| `status` | `claim_status` | tidak | `pending` | Status klaim |
| `rejection_reason` | `text` | ya | — | Alasan penolakan |
| `decided_by` | `uuid` | ya | — | FK `profiles(id)` `on delete set null` |
| `decided_at` | `timestamptz` | ya | — | Waktu keputusan |
| `created_at` | `timestamptz` | tidak | `now()` | — |
| `updated_at` | `timestamptz` | tidak | `now()` | Trigger `claims_touch` |

Constraint unik parsial: `unique (report_id, claimant_id) where status in ('pending', 'approved')` → nama index `claims_one_active_per_user`.

### 5.8 `handovers`

Catatan serah terima fisik barang.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` | tidak | `gen_random_uuid()` | PK |
| `report_id` | `uuid` | tidak | — | FK `reports(id)` `on delete cascade` |
| `claim_id` | `uuid` | ya | — | FK `claims(id)` `on delete set null` |
| `receiver_name` | `text` | tidak | — | Nama penerima barang |
| `note` | `text` | ya | — | Catatan petugas |
| `file_url` | `text` | ya | — | Bukti tambahan (opsional) |
| `officer_id` | `uuid` | ya | — | FK `profiles(id)` `on delete set null` (nullable sejak migrasi `20261219000100`) |
| `created_at` | `timestamptz` | tidak | `now()` | — |

### 5.9 `matches`

Hasil pencocokan otomatis laporan hilang ↔ temuan.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` | tidak | `gen_random_uuid()` | PK |
| `lost_report_id` | `uuid` | tidak | — | FK `reports(id)` `on delete cascade` |
| `found_report_id` | `uuid` | tidak | — | FK `reports(id)` `on delete cascade` |
| `score` | `smallint` | tidak | — | Skor 0–100 (check) |
| `reasons` | `text[]` | tidak | `'{}'` | Alasan kecocokan |
| `created_at` | `timestamptz` | tidak | `now()` | — |

Constraint unik: `(lost_report_id, found_report_id)`.

Rumus skor matching (`recalculate_matches_for`):
- Kategori sama: **30**
- Lokasi (gedung) sama: **25**; hanya kampus sama: **10**
- Kedekatan tanggal: 0 hari **15**, 1 hari **12**, ≤3 hari **8**, ≤7 hari **4**
- Kemiripan deskripsi (trigram similarity): `round(similarity * 30)`
- Total dibatasi maksimum 100; laporan masuk rekomendasi jika ≥ `matching.threshold` (default 50)
- Skor ≥ 70 memakai judul notifikasi “Ada barang yang sangat mirip!”

### 5.10 `notifications`

Notifikasi in-app per pengguna.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `uuid` | tidak | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | tidak | — | FK `profiles(id)` `on delete cascade` |
| `type` | `notification_type` | tidak | — | Jenis notifikasi |
| `title` | `text` | tidak | — | Judul |
| `body` | `text` | tidak | — | Isi |
| `href` | `text` | ya | — | Deep link relatif |
| `is_read` | `boolean` | tidak | `false` | Status baca |
| `created_at` | `timestamptz` | tidak | `now()` | — |

### 5.11 `audit_logs`

Jejak audit seluruh aksi penting.

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | `bigint` | tidak | identity | PK |
| `actor_id` | `uuid` | ya | — | FK `profiles(id)` `on delete set null` |
| `actor_name` | `text` | tidak | — | Snapshot nama aktor |
| `actor_role` | `user_role` | ya | — | Snapshot peran |
| `action` | `text` | tidak | — | Contoh: `Buat laporan`, `Setujui moderasi`, `Setujui klaim`, `Serah terima barang`, `Ekspor laporan` |
| `entity_type` | `text` | tidak | — | `laporan`, `klaim`, `barang`, `profil`, `sesi`, `rekap` |
| `entity_id` | `text` | ya | — | Kode atau UUID entitas (polimorfik) |
| `before_data` | `jsonb` | ya | — | Snapshot sebelum |
| `after_data` | `jsonb` | ya | — | Snapshot sesudah |
| `metadata` | `jsonb` | tidak | `'{}'` | Data tambahan |
| `created_at` | `timestamptz` | tidak | `now()` | — |

---

## 6. Ringkasan Relasi & Kardinalitas

| Relasi | Kardinalitas | FK / Aturan hapus |
|---|---|---|
| `auth.users` → `profiles` | 1 : 1 | `profiles.id` cascade |
| `profiles` → `reports` | 1 : N | `reporter_id` cascade |
| `profiles` → `claims` (pengklaim) | 1 : N | `claimant_id` cascade |
| `profiles` → `claims` (pemutus) | 0/1 : N | `decided_by` set null |
| `profiles` → `handovers` (petugas) | 0/1 : N | `officer_id` set null |
| `profiles` → `notifications` | 1 : N | `user_id` cascade |
| `profiles` → `audit_logs` | 0/1 : N | `actor_id` set null |
| `categories` → `reports` | 1 : N | `category_id` restrict (default FK) |
| `locations` → `reports` | 0/1 : N | `location_id` restrict (default FK) |
| `reports` → `report_secrets` | 1 : 0/1 | `report_id` cascade |
| `reports` → `claims` | 1 : N | `report_id` cascade |
| `reports` → `handovers` | 1 : N | `report_id` cascade |
| `reports` → `matches` (lost) | 1 : N | `lost_report_id` cascade |
| `reports` → `matches` (found) | 1 : N | `found_report_id` cascade |
| `claims` → `handovers` | 0/1 : N | `claim_id` set null |

---

## 7. View, RPC, Trigger, dan Keamanan

### 7.1 View

- `public.public_reports` (`security_invoker = true`): gabungan `reports` + `categories` + `locations`, hanya `moderation_status = 'published'` dan `archived_at is null`. Kolom: `id, code, type, title, brand, description, campus, location_detail, location_name, event_date, event_time, photo_url, item_status, published_at, created_at, reporter_display, category_name, category_slug`. Tidak memuat `report_secrets`, kontak, atau jawaban verifikasi.

### 7.2 Trigger & fungsi helper

| Fungsi | Tipe | Fungsi |
|---|---|---|
| `handle_new_user()` | trigger `auth.users` | Buat `profiles` otomatis saat signup |
| `set_report_code()` | trigger `reports` before insert | Generate `LP-xxxx` / `TM-xxxx` |
| `set_claim_code()` | trigger `claims` before insert | Generate `KL-xxxx` |
| `touch_updated_at()` | trigger update | Update `updated_at` (`reports`, `profiles`, `claims`) |
| `display_name(text)` | helper immutable | Samarkan nama jadi inisial (mis. `R. A.`) |
| `current_role()`, `is_staff()`, `is_admin()` | helper RLS | Cek peran user aktif |
| `write_audit(...)` | helper | Insert ke `audit_logs` |

### 7.3 RPC utama (dipanggil dari aplikasi)

| RPC | Pemanggil | Kegunaan |
|---|---|---|
| `create_report(payload jsonb)` | authenticated | Buat laporan + secret + audit; cek batas harian `report_limit` |
| `update_profile(p_full_name, p_phone)` | authenticated | Update profil sendiri + audit |
| `log_login(p_device)` | authenticated | Catat audit login |
| `submit_claim(...)` | authenticated | Ajukan klaim (`pending`) + notifikasi ke security/admin + audit |
| `decide_claim(p_claim_id, p_approve, p_reason, p_note)` | staff | Setujui/tolak klaim; update status barang; tolak klaim lain; notifikasi + audit |
| `get_claim_contact(p_claim_id)` | claimant approved / staff | Buka kontak penemu & lokasi pengambilan |
| `approve_report(p_report_id)` | admin | Publish laporan, notifikasi pelapor, hitung matching, audit |
| `reject_report(p_report_id, p_reason)` | admin | Tolak laporan + notifikasi + audit |
| `recalculate_matches_for(p_report_id)` | internal/admin | Hitung skor matching & buat notifikasi kecocokan |
| `store_item(p_report_id, p_storage_location, p_note)` | staff | Ubah `with_finder` → `stored` + audit |
| `mark_item_returned(p_report_id, p_receiver_name, p_note)` | staff | Ubah `claimed` → `returned`, catat `handovers`, notifikasi, audit |
| `archive_stale_items()` | sistem | Arsipkan barang `returned` lebih dari `archive.days` |
| `log_export(p_format, p_count, p_filters)` | admin | Catat audit ekspor rekap |

### 7.4 RLS ringkas

| Tabel | SELECT | INSERT/UPDATE/DELETE |
|---|---|---|
| `profiles` | diri sendiri atau staff | update diri sendiri (role tidak bisa diubah) |
| `categories`, `locations` | publik | hanya lewat migrasi/service |
| `app_settings` | staff | hanya service |
| `reports` | published & belum diarsip, milik sendiri, atau staff | tidak ada policy langsung → wajib RPC |
| `report_secrets` | staff atau pelapor laporan | via RPC |
| `claims` | pengklaim atau staff | via RPC |
| `handovers` | staff atau pelapor laporan | via RPC |
| `matches` | staff atau pelapor salah satu laporan | via RPC |
| `notifications` | milik sendiri | update milik sendiri (tandai baca) |
| `audit_logs` | admin | via `write_audit` / RPC |

### 7.5 Storage (Supabase Storage)

| Bucket | Publik | Batas | MIME | Policy |
|---|---|---|---|---|
| `report-photos` | ya | 5 MB | jpeg, png, webp | baca publik; insert/update hanya folder `{auth.uid()}/...` |
| `claim-evidence` | tidak | 5 MB | jpeg, png, webp | baca pemilik folder atau staff; insert hanya folder sendiri |

---

## 8. DBML (untuk dbdiagram.io / ERD generator)

Tempel blok berikut ke [dbdiagram.io](https://dbdiagram.io) atau tool yang mendukung DBML.

```dbml
Enum user_role {
  mahasiswa
  dosen
  staf
  security
  admin
}

Enum report_type {
  lost
  found
}

Enum moderation_status {
  pending
  published
  rejected
}

Enum item_status {
  with_finder
  stored
  claimed
  returned
  archived
}

Enum claim_status {
  pending
  approved
  rejected
  cancelled
}

Enum notification_type {
  match
  report_approved
  report_rejected
  claim_submitted
  claim_approved
  claim_rejected
  item_returned
  system
}

Table auth_users [note: 'Supabase auth.users (external)'] {
  uuid id [pk]
  text email
  jsonb raw_user_meta_data
}

Table profiles {
  uuid id [pk, ref: - auth_users.id]
  text email [unique, not null]
  text full_name [not null]
  user_role role [not null, default: 'mahasiswa']
  text phone
  text avatar_url
  timestamptz created_at [not null, default: `now()`]
  timestamptz updated_at [not null, default: `now()`]
}

Table categories {
  smallint id [pk, increment]
  text name [unique, not null]
  text slug [unique, not null]
  text icon [not null, default: 'package']
  smallint sort_order [not null, default: 0]
}

Table locations {
  smallint id [pk, increment]
  text campus [not null]
  text name [not null]
  text kind [not null, default: 'gedung']

  indexes {
    (campus, name) [unique]
  }
}

Table app_settings {
  text key [pk]
  jsonb value [not null]
  text description
  timestamptz updated_at [not null, default: `now()`]
}

Table reports {
  uuid id [pk, default: `gen_random_uuid()`]
  text code [unique]
  uuid reporter_id [not null, ref: > profiles.id]
  text reporter_display [not null, default: 'Pengguna']
  report_type type [not null]
  text title [not null]
  text brand
  text description [not null]
  smallint category_id [not null, ref: > categories.id]
  text campus [not null]
  smallint location_id [ref: > locations.id]
  text location_detail
  date event_date [not null]
  time event_time
  text photo_url [not null]
  moderation_status moderation_status [not null, default: 'pending']
  text rejection_reason
  item_status item_status
  text storage_location
  text verification_question [not null]
  timestamptz published_at
  timestamptz archived_at
  timestamptz created_at [not null, default: `now()`]
  timestamptz updated_at [not null, default: `now()`]
}

Table report_secrets {
  uuid report_id [pk, ref: - reports.id]
  text verification_answer [not null]
  text finder_name
  text finder_phone
}

Table claims [note: 'Partial unique index: (report_id, claimant_id) WHERE status IN (pending, approved)'] {
  uuid id [pk, default: `gen_random_uuid()`]
  text code [unique]
  uuid report_id [not null, ref: > reports.id]
  uuid claimant_id [not null, ref: > profiles.id]
  text answer [not null]
  text evidence_url [not null]
  text evidence_name
  text note
  claim_status status [not null, default: 'pending']
  text rejection_reason
  uuid decided_by [ref: > profiles.id]
  timestamptz decided_at
  timestamptz created_at [not null, default: `now()`]
  timestamptz updated_at [not null, default: `now()`]
}

Table handovers {
  uuid id [pk, default: `gen_random_uuid()`]
  uuid report_id [not null, ref: > reports.id]
  uuid claim_id [ref: > claims.id]
  text receiver_name [not null]
  text note
  text file_url
  uuid officer_id [ref: > profiles.id]
  timestamptz created_at [not null, default: `now()`]
}

Table matches {
  uuid id [pk, default: `gen_random_uuid()`]
  uuid lost_report_id [not null, ref: > reports.id]
  uuid found_report_id [not null, ref: > reports.id]
  smallint score [not null]
  text[] reasons [not null, default: `'{}'`]
  timestamptz created_at [not null, default: `now()`]

  indexes {
    (lost_report_id, found_report_id) [unique]
  }
}

Table notifications {
  uuid id [pk, default: `gen_random_uuid()`]
  uuid user_id [not null, ref: > profiles.id]
  notification_type type [not null]
  text title [not null]
  text body [not null]
  text href
  boolean is_read [not null, default: false]
  timestamptz created_at [not null, default: `now()`]
}

Table audit_logs {
  bigint id [pk, increment]
  uuid actor_id [ref: > profiles.id]
  text actor_name [not null]
  user_role actor_role
  text action [not null]
  text entity_type [not null, note: 'polimorfik: laporan/klaim/barang/profil/sesi/rekap']
  text entity_id [note: 'polimorfik: kode atau UUID']
  jsonb before_data
  jsonb after_data
  jsonb metadata [not null, default: `'{}'`]
  timestamptz created_at [not null, default: `now()`]
}
```

---

## 9. Catatan untuk Pembuatan ERD Visual

- Entitas pusat adalah **`reports`**; hampir semua relasi bermuara ke laporan.
- Tampilkan `report_secrets` sebagai entitas terpisah dengan ikon “private/rahasia” karena datanya tidak boleh tampil publik.
- `matches` adalah tabel jembatan (associative entity) antara dua `reports` (lost & found) dengan atribut `score` dan `reasons`.
- `handovers` menghubungkan `reports`, `claims`, dan `profiles` (petugas).
- `notifications` dan `audit_logs` dapat digambar sebagai entitas pendukung di sisi kanan; `audit_logs` tidak punya FK ke entitas domain (polimorfik).
- `public_reports` digambar sebagai **view** (bukan tabel) di atas `reports`, `categories`, `locations`.
- Beri warna berbeda untuk kelompok: Master (`categories`, `locations`, `app_settings`), Identitas (`profiles`), Transaksi (`reports`, `claims`, `handovers`, `matches`), Privasi (`report_secrets`), Sistem (`notifications`, `audit_logs`).
