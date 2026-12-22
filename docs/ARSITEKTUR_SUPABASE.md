# Arsitektur Sistem (Supabase) v1.0

**UNESA Find & Return — Backend & Cloud Architecture**

| Atribut | Nilai |
|---|---|
| Versi dokumen | 1.0 |
| Tanggal | 22 Desember 2026 |
| Cakupan | Supabase Auth, PostgreSQL, RLS, RPC, Storage, integrasi Next.js/Vercel |
| Status | Aktual (sesuai implementasi production) |
| Dokumen terkait | [`ERD.md`](./ERD.md), [`DATABASE_RELATIONAL_DIAGRAM.md`](./DATABASE_RELATIONAL_DIAGRAM.md), [`PLAN.md`](./PLAN.md) |

---

## 1. Ringkasan Eksekutif

UNESA Find & Return memakai arsitektur **Backend-as-a-Service** dengan Supabase sebagai sumber kebenaran data dan identitas, serta Next.js 15 (App Router) sebagai lapisan presentasi dan orkestrasi yang dideploy di Vercel.

Prinsip utama:

1. **Database-centric security** — Row Level Security (RLS) aktif di seluruh tabel; browser tidak pernah memakai service role key.
2. **RPC sebagai gerbang mutasi** — tabel transaksi (`reports`, `claims`, `handovers`, `matches`, `report_secrets`) tidak punya policy INSERT/UPDATE/DELETE langsung; semua perubahan status melewati fungsi PostgreSQL `security definer`.
3. **Pemisahan data publik vs privat** — katalog memakai view `public_reports`; jawaban verifikasi dan kontak penemu berada di tabel `report_secrets`; bukti klaim di bucket privat `claim-evidence`.
4. **Server-side privileged operations** — service role key hanya dipakai di server (Server Action `emailRegistered` untuk cek keberadaan email saat login/registrasi) dan tidak pernah dikirim ke client.
5. **Storage terpisah** — foto laporan publik di bucket `report-photos`; bukti klaim privat di bucket `claim-evidence` dengan signed URL.
6. **Audit append-only** — keputusan penting (login, buat laporan, moderasi, klaim, serah terima, ekspor) dicatat lewat `write_audit` ke `audit_logs`.

---

## 2. Diagram Arsitektur Tinggi

```mermaid
flowchart TB
  subgraph Client["Browser / Perangkat Pengguna"]
    UI["Next.js UI\n(mobile 360–390px / desktop 1440px)"]
    GIS["Google Identity Services\n(signInWithIdToken)"]
  end

  subgraph Vercel["Vercel — Next.js 15 App Router"]
    MW["middleware.ts\nupdateSession + role guard"]
    RSC["Server Components\n(getSession, data.ts)"]
    SA["Server Actions\n(lib/actions/*)"]
    API["Route Handler\n/api/export (CSV/Excel)"]
    SRV["Service Role Client\n(server-only, email check)"]
  end

  subgraph Supabase["Supabase Project"]
    AUTH["Supabase Auth\nemail/password + Google provider\nJWT & refresh token rotation"]
    REST["PostgREST API\n/rest/v1 (RLS enforced)"]
    DB[("PostgreSQL 17\npublic schema\n12 tabel + 1 view\nRLS + RPC + trigger")]
    ST["Storage\nreport-photos (public)\nclaim-evidence (private)"]
    RT["Realtime (tersedia,\nbelum dipakai UI)"]
    STUDIO["Studio / SQL Editor\n(admin)"]
  end

  UI -->|"cookie session (@supabase/ssr)"| MW
  MW -->|"refresh/verify session"| AUTH
  MW --> RSC
  UI --> GIS
  GIS -->|"ID token"| AUTH
  RSC -->|"SELECT via anon/authenticated"| REST
  SA -->|"RPC / Storage / SELECT"| REST
  SA -->|"upload file"| ST
  SA -. "hanya cek email terdaftar" .-> SRV
  SRV -->|"service_role"| REST
  API -->|"SELECT rekap + log_export"| REST
  REST --> DB
  ST --> DB
  AUTH -->|"trigger handle_new_user"| DB
  UI -->|"upload foto/bukti (bucket policy)"| ST
  DB -. "opsional future" .-> RT
  STUDIO --> DB
```

### Pemisahan jalur akses

| Jalur | Kredensial | Melewati RLS | Contoh |
|---|---|---|---|
| Browser → Supabase | anon/publishable key + JWT user | Ya | Realtime/upload storage (bucket policy), client Supabase |
| Next.js Server Component / Server Action | anon key + cookie session user | Ya | `getCatalog`, `getRecap`, `create_report`, `submit_claim` |
| Next.js server-only privileged | `SUPABASE_SERVICE_ROLE_KEY` | Tidak (bypass RLS) | Cek email sudah terdaftar di `lib/actions/auth.ts` |
| Middleware | anon key + cookie request | Ya | Refresh sesi, guard `/admin`, `/security`, `/login` |
| Admin manual | Supabase Studio / SQL Editor | Ya (admin) | Migrasi, moderasi darurat, inspeksi data |

> **Aturan:** service role key tidak boleh memakai prefix `NEXT_PUBLIC_`, tidak boleh di-import ke komponen client, dan hanya boleh dipakai di modul server.

---

## 3. Komponen Arsitektur

### 3.1 Supabase Auth & Identitas

| Komponen | Implementasi |
|---|---|
| Provider | Email/password (wajib) + Google (opsional, Google Identity Services `signInWithIdToken`) |
| Domain email | Hanya `@unesa.ac.id` dan `@mhs.unesa.ac.id` (validasi di `lib/identity.ts`, dicek sebelum login/registrasi & setelah login) |
| Profil | Trigger `on_auth_user_created` → `handle_new_user()` membuat baris `public.profiles` otomatis |
| Peran | Disimpan di `profiles.role` (`mahasiswa`, `dosen`, `staf`, `security`, `admin`); tidak disimpan di JWT metadata |
| Sesi | Cookie HttpOnly via `@supabase/ssr`; middleware me-refresh token; `getSession()` di-cache per request (`React.cache`) |
| Registrasi | Server Action `signUpAction`: cek profil existing (service role) → `supabase.auth.signUp` → cek sentinel `identities` kosong → `signOut()` → redirect `/login?registered=1` |
| Login | `signInAction`: validasi domain → cek email terdaftar via service role → `signInWithPassword` → cek profil & role → `log_login` → redirect sesuai role |
| Guard rute | Middleware: `/admin` hanya role `admin`; `/security` role `security`/`admin`; `/login` & `/daftar` redirect user login sesuai role; user paths (`/lapor`, `/klaim`, `/riwayat`, `/notifikasi`, `/akun`, `/laporan`) dilindungi layout/page masing-masing |
| Konfigurasi lokal | `site_url: http://localhost:3000`; redirect URL termasuk `https://*.vercel.app/auth/callback`; JWT expiry 3600 detik; refresh token rotation aktif; minimum password length 6 (UI mewajibkan 8) |

Pesan error autentikasi yang dibedakan:

| Kondisi | Pesan |
|---|---|
| Domain bukan UNESA | `Gunakan email resmi UNESA untuk masuk ke UNESA Find & Return.` |
| Email UNESA belum terdaftar | `Email UNESA belum terdaftar. Silakan daftar akun terlebih dahulu untuk melanjutkan.` |
| Email sudah terdaftar saat registrasi | `Email ini sudah terdaftar. Silakan login menggunakan akun Anda.` |
| Password salah / kredensial salah | `Email atau kata sandi salah. Periksa kembali lalu coba lagi.` |

### 3.2 PostgreSQL & Skema `public`

Kelompok tabel:

| Kelompok | Tabel | Fungsi |
|---|---|---|
| Master | `categories`, `locations`, `app_settings` | Kategori barang, lokasi kampus, konfigurasi (`matching`, `archive`, `report_limit`) |
| Identitas | `profiles` | Profil & role pengguna (1:1 `auth.users`) |
| Transaksi inti | `reports`, `claims`, `handovers`, `matches` | Laporan hilang/temuan, klaim, serah terima, pencocokan otomatis |
| Privasi | `report_secrets` | Jawaban verifikasi, nama & nomor penemu (1:1 laporan) |
| Sistem | `notifications`, `audit_logs` | Notifikasi in-app dan jejak audit append-only |
| View | `public_reports` (`security_invoker = true`) | Katalog publik aman (tanpa kolom rahasia) |

Objek pendukung:
- **Enum:** `user_role`, `report_type`, `moderation_status`, `item_status`, `claim_status`, `notification_type`.
- **Sequence:** `report_code_seq` (`LP-xxxx`/`TM-xxxx` via trigger `set_report_code`), `claim_code_seq` (`KL-xxxx` via `set_claim_code`).
- **Trigger:** `on_auth_user_created` (profiles), `reports_code`, `claims_code`, `reports_touch`, `profiles_touch`, `claims_touch`.
- **Constraint penting:**
  - `lost_has_no_item_status`: laporan `lost` wajib `item_status IS NULL`.
  - `claims_one_active_per_user`: partial unique `(report_id, claimant_id) WHERE status IN ('pending','approved')`.
  - `matches` unique `(lost_report_id, found_report_id)`, `score BETWEEN 0 AND 100`.
  - FK `profiles.id → auth.users.id ON DELETE CASCADE`; `claims.decided_by` & `handovers.officer_id` `ON DELETE SET NULL`.
- **Index:** `reports_catalog_idx`, `reports_reporter_idx`, `reports_category_idx`, `reports_campus_idx`, GIN trigram `title`/`description`, `claims_queue_idx`, `claims_report_idx`, `matches_lost_idx`, `matches_found_idx`, `notifications_user_idx`, `audit_created_idx`, `audit_entity_idx`.

Detail kolom lengkap ada di [`ERD.md`](./ERD.md).

### 3.3 Lapisan RPC (Security Definer)

Semua RPC memakai `security definer set search_path = public` dan di-grant ke `authenticated` (kecuali fungsi internal yang dipanggil dari RPC lain).

| RPC | Aktor | Efek utama | Audit |
|---|---|---|---|
| `create_report(payload jsonb)` | authenticated | Validasi field, batas laporan harian (`report_limit`), insert `reports` + `report_secrets`; `item_status`: `stored` jika diserahkan ke pos, `with_finder` jika tidak | `Buat laporan` |
| `update_profile(p_full_name, p_phone)` | authenticated | Update nama & telepon milik sendiri | `Perbarui profil` |
| `log_login(p_device)` | authenticated | Catat sesi login | `Masuk aplikasi` |
| `submit_claim(p_report_id, p_answer, p_evidence_url, p_evidence_name, p_note)` | authenticated | Validasi barang `found` published, bukan milik pelapor, status `with_finder`/`stored`, belum ada klaim aktif; insert `claims` + notifikasi ke staff | `Ajukan klaim` |
| `decide_claim(p_claim_id, p_approve, p_reason, p_note)` | security/admin | Approve: klaim `approved`, barang `claimed`, klaim pending lain `rejected`, notifikasi; Reject: wajib alasan, notifikasi | `Setujui klaim` / `Tolak klaim` |
| `get_claim_contact(p_claim_id)` | claimant (approved) / staff | Kembalikan nama, telepon penemu, lokasi pengambilan, kode laporan | — |
| `approve_report(p_report_id)` | admin | Ubah `moderation_status` → `published`, notifikasi pelapor, jalankan `recalculate_matches_for` | `Setujui moderasi` |
| `reject_report(p_report_id, p_reason)` | admin | Ubah → `rejected` + alasan, notifikasi pelapor | `Tolak moderasi` |
| `recalculate_matches_for(p_report_id)` | internal/admin | Hitung skor kecocokan & upsert `matches` + notifikasi | — |
| `store_item(p_report_id, p_storage_location, p_note)` | security/admin | `with_finder` → `stored` + lokasi rak | `Terima barang di pos` |
| `mark_item_returned(p_report_id, p_receiver_name, p_note)` | security/admin | `claimed` → `returned`, insert `handovers`, notifikasi pengklaim & pelapor | `Serah terima barang` |
| `archive_stale_items()` | sistem | Arsipkan barang `returned` > `archive.days` (30 hari) | — |
| `log_export(p_format, p_count, p_filters)` | admin | Catat aktivitas ekspor | `Ekspor laporan` |

Helper internal: `current_role()`, `is_staff()`, `is_admin()`, `write_audit(...)`, `display_name(text)`.

### 3.4 Row Level Security (RLS)

RLS aktif di semua tabel domain (`alter table ... enable row level security`).

| Tabel | Policy SELECT | Policy tulis |
|---|---|---|
| `profiles` | diri sendiri (`id = auth.uid()`) atau staff | update diri sendiri; role tidak bisa diubah (`role = current_role()`) |
| `categories`, `locations` | publik (`true`) | tidak ada (migrasi/service) |
| `app_settings` | staff | tidak ada (service/migrasi) |
| `reports` | `published` & belum diarsip, atau milik pelapor, atau staff | tidak ada policy langsung → wajib RPC |
| `report_secrets` | staff atau pelapor laporan | via RPC |
| `claims` | pengklaim atau staff | via RPC |
| `handovers` | staff atau pelapor laporan | via RPC |
| `matches` | staff atau pelapor laporan hilang/temuan terkait | via RPC |
| `notifications` | `user_id = auth.uid()` | update milik sendiri (tandai dibaca) |
| `audit_logs` | admin | via `write_audit` / RPC |

### 3.5 Supabase Storage

| Bucket | Publik | Batas ukuran | MIME diizinkan | Pola path | Policy |
|---|---|---|---|---|---|
| `report-photos` | Ya | 5 MB (`5242880`) | `image/jpeg`, `image/png`, `image/webp` | `{auth.uid()}/{file}` | SELECT publik; INSERT/UPDATE hanya folder `auth.uid()` |
| `claim-evidence` | Tidak | 5 MB | `image/jpeg`, `image/png`, `image/webp` | `{auth.uid()}/{file}` | SELECT pemilik folder atau `is_staff()`; INSERT hanya folder sendiri |

Alur upload:
1. Client memilih file → validasi awal MIME/ukuran.
2. Upload ke Supabase Storage via browser client (`@supabase/ssr`), path di bawah folder `auth.uid()`.
3. Server Action memverifikasi **magic bytes** (`lib/image.ts`), ukuran ≤ 5 MB, dan prefix folder user sebelum menyimpan URL ke database.
4. Bukti klaim ditampilkan ke petugas melalui **signed URL** (bucket privat).

### 3.6 Layanan Supabase lain

| Layanan | Status di aplikasi | Keterangan |
|---|---|---|
| PostgREST | Aktif | Semua query `supabase.from(...)` melewati REST API dengan JWT user & RLS; `max_rows` lokal 1000 |
| GoTrue (Auth) | Aktif | Email/password + Google provider; trigger ke `profiles` |
| Realtime | Tersedia di config (`enabled: true`), **belum dipakai UI** | Notifikasi saat ini server-rendered/refresh halaman |
| Edge Functions (`edge_runtime`) | Runtime aktif lokal, **belum ada fungsi** | Kandidat future: email transaksional, cron arsip, webhook |
| Storage API | Aktif | Bucket & policy di migrasi init |
| Studio / SQL Editor | Aktif (admin) | Dipakai untuk migrasi manual & inspeksi |
| Analytics | Aktif lokal (port 54327), tidak kritis untuk aplikasi | — |
| Auth Hooks / MFA / SMS | Belum diaktifkan | OIDC/SAML kampus dapat ditambah nanti |

### 3.7 Integrasi Next.js ↔ Supabase

| File | Peran |
|---|---|
| `lib/supabase/client.ts` | `createBrowserClient` (anon key) untuk komponen client/upload storage |
| `lib/supabase/server.ts` | `createServerClient` dengan cookie store Next.js; fallback cookie mutation di Server Component |
| `lib/supabase/middleware.ts` | `updateSession`: refresh sesi, guard role, skip Supabase untuk rute publik (optimasi latensi) |
| `lib/auth.ts` | `getSession()` di-cache (`React.cache`), `requireProfile()`, helper `isStaff`/`isAdmin` |
| `lib/actions/auth.ts` | `signInAction`, `signUpAction`, `signOutAction`, `updateProfileAction`; service role hanya di server untuk cek email |
| `lib/actions/reports.ts` | `createReportAction` + validasi Zod, tanggal tidak boleh masa depan, validasi foto magic bytes |
| `lib/actions/claims.ts` | `submitClaimAction`, `decideClaimAction`, `markReturnedAction`, `storeItemAction` |
| `lib/actions/moderation.ts` | `approveReportAction`, `rejectReportAction` |
| `lib/actions/exports.ts` | `logPrintExportAction` (catat cetak PDF ke audit) |
| `lib/data.ts` | Query baca (`getCatalog`, `getPublicReport`, `getSecurityDashboard`, `getRecap`, `getAuditLogs`, dll.) dengan cache untuk data publik |
| `app/api/export/route.ts` | Ekspor CSV/Excel: verifikasi user admin via `getUser()` + `profiles.role`, validasi rentang tanggal, ambil data, `log_export` |
| `app/admin/rekap/print/page.tsx` | Tampilan cetak PDF (server-rendered), validasi tanggal, tombol cetak memanggil `logPrintExportAction` |

---

## 4. Alur Data Utama (Sequence Diagram)

### 4.1 Registrasi & Login

```mermaid
sequenceDiagram
  autonumber
  actor U as Pengguna
  participant UI as Next.js UI
  participant SA as Server Action (auth.ts)
  participant SR as Service Role Client
  participant A as Supabase Auth
  participant DB as Postgres
  participant MW as Middleware

  U->>UI: Isi form daftar (email kampus)
  UI->>SA: signUpAction(formData)
  SA->>SA: validasi domain UNESA & password
  SA->>SR: cek profiles.email
  SR-->>SA: sudah / belum terdaftar
  alt sudah terdaftar
    SA-->>UI: error "Email ini sudah terdaftar..."
  else belum
    SA->>A: signUp(email, password, metadata)
    A->>DB: insert auth.users
    DB->>DB: trigger handle_new_user -> profiles
    SA->>A: signOut() (jangan auto-login)
    SA-->>UI: redirect /login?registered=1
  end

  U->>UI: Login email/password atau Google ID token
  UI->>SA: signInAction
  SA->>SR: cek email terdaftar
  SA->>A: signInWithPassword / signInWithIdToken
  A-->>SA: user + session (cookie)
  SA->>DB: select profiles.role
  SA->>DB: rpc log_login
  SA-->>UI: redirect sesuai role
  UI->>MW: request rute terproteksi
  MW->>A: getSession (refresh token bila perlu)
  MW->>DB: select profiles.role
  MW-->>UI: izinkan / redirect /akses-ditolak
```

### 4.2 Lapor Temuan → Moderasi → Dasbor Security

```mermaid
sequenceDiagram
  autonumber
  actor U as Pengguna
  participant UI as Next.js UI (wizard)
  participant ST as Storage report-photos
  participant SA as createReportAction
  participant DB as Postgres (RPC)
  actor AD as Admin
  actor SC as Security

  U->>UI: Isi wizard 3 langkah + upload foto
  UI->>ST: upload {uid}/foto.jpg
  UI->>SA: createReportAction(payload)
  SA->>SA: Zod + magic bytes + prefix URL
  SA->>DB: rpc create_report(payload)
  DB->>DB: insert reports (pending, item_status stored/with_finder)
  DB->>DB: insert report_secrets
  DB->>DB: write_audit("Buat laporan")
  DB-->>UI: redirect /lapor/sukses/[id]

  AD->>DB: rpc approve_report(report_id)
  DB->>DB: reports.moderation_status = published
  DB->>DB: recalculate_matches_for -> matches + notifications
  DB->>DB: write_audit("Setujui moderasi")

  SC->>DB: getSecurityDashboard()
  Note over DB: "Barang masuk hari ini" = reports type found
  Note over DB: dengan created_at pada hari ini (WIB),
  Note over DB: bukan event_date
  DB-->>SC: daftar laporan baru (termasuk pending/with_finder)
```

### 4.3 Klaim → Verifikasi → Serah Terima

```mermaid
sequenceDiagram
  autonumber
  actor U as Pengklaim
  participant UI as Next.js UI
  participant ST as Storage claim-evidence (private)
  participant SA as claims.ts
  participant DB as Postgres (RPC)
  actor SC as Security/Admin

  U->>UI: Detail barang temuan -> "Ini barang saya"
  UI->>ST: upload bukti {uid}/bukti.jpg
  UI->>SA: submitClaimAction(...)
  SA->>DB: rpc submit_claim
  DB->>DB: insert claims (pending) + notifikasi staff + audit
  DB-->>UI: redirect /klaim/sukses

  SC->>DB: getClaimDetail(id)
  DB-->>SC: klaim + jawaban + secret acuan + signed URL bukti
  SC->>SC: penilaian otomatis (token similarity + dHash)
  alt Setujui
    SC->>DB: rpc decide_claim(approve=true, note)
    DB->>DB: claims.status=approved, reports.item_status=claimed
    DB->>DB: klaim pending lain -> rejected
    DB->>DB: notifikasi pengklaim + audit
    U->>DB: get_claim_contact -> telepon penemu & lokasi
    SC->>DB: rpc mark_item_returned(receiver, note)
    DB->>DB: reports.item_status=returned, insert handovers
    DB->>DB: notifikasi pengklaim & pelapor + audit
  else Tolak
    SC->>DB: rpc decide_claim(approve=false, reason)
    DB->>DB: claims.status=rejected + notifikasi + audit
  end
```

### 4.4 Ekspor Rekapitulasi (Admin)

```mermaid
sequenceDiagram
  autonumber
  actor AD as Admin
  participant UI as /admin/rekap
  participant API as /api/export
  participant DB as Postgres
  participant ST as Print page

  AD->>UI: Pilih periode (<= hari ini) & filter
  UI->>DB: getRecap(filters) + getCategories()
  alt rentang tidak valid / masa depan
    UI-->>AD: "Rentang tanggal tidak valid."
  else valid
    UI-->>AD: statistik + pratinjau + tombol ekspor
    AD->>API: GET /api/export?format=csv|xlsx&...
    API->>API: getUser() + profiles.role === admin
    API->>API: validasi isValidDateRange
    API->>DB: getRecap(perPage 1000)
    API->>DB: rpc log_export(format, count, filters)
    API-->>AD: file CSV / Excel
    AD->>ST: buka /admin/rekap/print
    ST-->>AD: halaman cetak + tombol Cetak/PDF (log audit)
  end
```

---

## 5. Arsitektur Deployment

### 5.1 Lingkungan Lokal

```
Docker Desktop
└── Supabase CLI stack (project_id: Unesa_Find_and_Return)
    ├── API/PostgREST   http://127.0.0.1:54321
    ├── Postgres        127.0.0.1:54322
    ├── Studio          http://127.0.0.1:54323
    ├── Inbucket/Mail   http://127.0.0.1:54324
    ├── Analytics       127.0.0.1:54327
    └── Storage/Realtime/Edge Runtime
Next.js dev server      http://localhost:3000
```

`.env.local` lokal:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key lokal>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true
SUPABASE_SERVICE_ROLE_KEY=<service_role key lokal>
```

### 5.2 Production

| Komponen | Lokasi |
|---|---|
| Frontend | Vercel — `https://unesa-find-website.vercel.app` |
| Supabase | Project `awfxptbeyhkoxownqfeq` (region Singapore) |
| Database | Postgres Supabase + RLS/RPC/storage dari `supabase/migrations` |
| Auth callback | `https://awfxptbeyhkoxownqfeq.supabase.co/auth/v1/callback` |
| Domain preview | `https://*.vercel.app/auth/callback` (tambahkan di Supabase Redirect URLs) |
| Env client | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID` |
| Env server-only | `SUPABASE_SERVICE_ROLE_KEY` |

Alur rilis:
1. Perubahan kode di-push ke `main` → Vercel build & deploy otomatis.
2. Perubahan skema ditambahkan sebagai file baru di `supabase/migrations/` (timestamp berurutan), lalu `npx supabase db push` ke project production (atau SQL Editor).
3. `supabase/seed.sql` **hanya** untuk lokal; jangan dijalankan di production.

### 5.3 Lingkungan Variabel & Rahasia

| Variabel | Terlihat di browser | Dipakai | Catatan |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | client & server | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | client & server | Aman dengan RLS |
| `NEXT_PUBLIC_SITE_URL` | Ya | server/client | Basis URL absolut untuk fetch aset & redirect |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | Ya | client | Toggle tombol Google |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Ya | client | Client ID GIS |
| `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS` | Ya | client | Hanya untuk demo lokal |
| `SUPABASE_SERVICE_ROLE_KEY` | **Tidak** | server-only | Cek email terdaftar di `lib/actions/auth.ts`; bypass RLS |

---

## 6. Keamanan Arsitektur

| Ancaman | Mitigasi |
|---|---|
| Akses langsung tabel transaksi tanpa aturan | RLS + tidak ada policy INSERT/UPDATE/DELETE pada `reports`, `claims`, `handovers`, `matches`, `report_secrets`; mutasi wajib lewat RPC |
| Eskalasi role | `profiles_update_self` menjaga `role = current_role()`; perubahan role hanya via SQL admin |
| Kebocoran jawaban/kontak | `report_secrets` hanya staff/pelapor; `public_reports` tidak memuat kolom rahasia; kontak disamarkan |
| Bukti klaim bisa diakses publik | Bucket `claim-evidence` privat; policy folder; akses via signed URL |
| File palsu / XSS upload | Validasi MIME + magic bytes, batas 5 MB, prefix folder user; nama file di sanitisasi |
| Service role bocor | Tidak memakai prefix `NEXT_PUBLIC_`; hanya server; tidak pernah dikirim ke client |
| Email non-kampus | `isCampusEmail()` di login, registrasi, dan pengecekan Google |
| Race condition klaim ganda | Partial unique index `claims_one_active_per_user` + `for update` di RPC `decide_claim` |
| Perubahan status tidak sah | Guard status berurutan di RPC (`with_finder → stored → claimed → returned`; `pending → published/rejected`) |
| Aksi tanpa jejak | `write_audit` dipanggil di seluruh RPC penting + `log_export` |
| Manipulasi tanggal rekap | Validasi `isValidDateRange` (wajib, tidak terbalik, ≤ hari ini) di halaman, halaman cetak, dan API; input `max` hari ini |
| Penyalahgunaan SQL function | Semua RPC `security definer` dengan `set search_path = public` dan grant eksplisit hanya ke `authenticated` |

Catatan tambahan:
- `getSession()` di server membaca cookie; middleware menangani refresh token. Untuk operasi sensitif (API export) dipakai `getUser()` agar tervalidasi ke server Auth.
- Rate limit Auth lokal: `sign_in_sign_ups` 30/5 menit per IP; production mengikuti default Supabase project.
- Tidak ada data rahasia (password/service key) yang di-commit; `.env*` di-ignore.

---

## 7. Performa & Reliabilitas

- **Public route fast-path:** middleware tidak memanggil Supabase untuk halaman publik (beranda, katalog, statis) → mengurangi latensi.
- **Caching data publik:** `unstable_cache` (`getLatestFound`, `getHeroPhotos`, `getPublicCounts`) dengan `revalidate: 60` dan tag `public-data`.
- **Session cache:** `React.cache(getSession)` menghindari query profil berulang dalam satu request.
- **Index database:** katalog `(moderation_status, type, event_date desc)`, trigram GIN untuk pencarian teks/matching, index antrean klaim, notifikasi, audit.
- **Limit query:** PostgREST lokal `max_rows: 1000`; halaman katalog `perPage 12`; export `perPage 1000`; dashboard security `limit 5`; notifikasi/riwayat dibatasi wajar.
- **Penilaian bukti klaim:** `fetch` dengan timeout 6 detik; kegagalan fetch → status `unknown` (amber) agar tidak pernah false positive hijau; gambar dibatasi `limitInputPixels` 25 juta.
- **Serverless Vercel:** `sharp` native dependency tersedia di runtime Node.js; `xlsx` untuk ekspor Excel.
- **Resiliensi kegagalan:** `getSession()` menangkap error dan mengembalikan user null; `emailRegistered()` mengembalikan `null` bila service key tidak tersedia (login tetap berjalan dengan pesan generik).

---

## 8. Matriks Traceability Kebutuhan → Implementasi Supabase

| Kebutuhan | Tabel / Objek Supabase | Kode aplikasi |
|---|---|---|
| Registrasi hanya email kampus | `profiles.email`, trigger `handle_new_user` | `lib/identity.ts`, `lib/actions/auth.ts`, `components/auth/register-form.tsx` |
| Lapor hilang/temuan | `reports`, `report_secrets`, RPC `create_report` | `lib/actions/reports.ts`, `components/report/report-wizard.tsx` |
| Moderasi admin | RPC `approve_report`, `reject_report`, trigger matching | `lib/actions/moderation.ts`, `app/admin/page.tsx` |
| Matching otomatis | `matches`, `app_settings.matching`, `recalculate_matches_for` | `app/(site)/laporan/[id]/rekomendasi/page.tsx` |
| Klaim & bukti privat | `claims`, bucket `claim-evidence`, RPC `submit_claim` | `lib/actions/claims.ts`, `components/claim/claim-form.tsx` |
| Verifikasi klaim | `claims`, `report_secrets`, RPC `decide_claim`, `get_claim_contact` | `app/security/klaim/[id]/page.tsx`, `lib/claim-assessment.ts` |
| Inventaris & serah terima | `reports.item_status`, `handovers`, RPC `store_item`, `mark_item_returned` | `app/security/inventaris/page.tsx`, `lib/actions/claims.ts` |
| Dasbor security | `reports` (`created_at` hari ini WIB), `claims` pending | `lib/data.ts` → `getSecurityDashboard` |
| Rekap & ekspor | `reports`, `audit_logs`, RPC `log_export` | `app/admin/rekap/page.tsx`, `app/api/export/route.ts` |
| Riwayat & notifikasi | `reports`, `claims`, `notifications` | `app/(site)/riwayat/page.tsx`, `app/(site)/notifikasi/page.tsx` |
| Audit | `audit_logs`, `write_audit` | `app/admin/audit/page.tsx`, `lib/actions/*` |

---

## 9. Runbook Operasional Singkat

### Menambah migrasi baru
1. Buat file `supabase/migrations/YYYYMMDDHHMMSS_nama.sql`.
2. Jangan mengubah migrasi lama yang sudah diterapkan di production; buat migrasi baru.
3. Uji lokal: `npm run db:reset` → jalankan `npm run test:regression` / suite terkait.
4. Production: `npx supabase link --project-ref awfxptbeyhkoxownqfeq` → `npx supabase db push`.
5. Update dokumen `docs/ERD.md` / `docs/ARSITEKTUR_SUPABASE.md` bila skema/RPC berubah.

### Rotasi kunci
- Rotate `SUPABASE_SERVICE_ROLE_KEY` di Supabase project lalu update secret Vercel (server-only) dan redeploy.
- Anon key boleh diganti; pastikan env Vercel & `.env.local` diperbarui.

### Backup & pemulihan
- Production memakai backup harian Supabase (sesuai paket project).
- Export data penting (reports, claims, audit) melalui menu rekap atau `supabase db dump` sebelum migrasi besar.
- Uji restore di project staging/lokal dengan `seed.sql` bila perlu.

### Monitoring
- Vercel → Deployment/Function Logs untuk error server action / route handler.
- Supabase → Logs (API, Postgres, Auth, Storage) dan Reports untuk query lambat.
- Audit aplikasi: `/admin/audit` (admin) untuk aktivitas pengguna & petugas.

### Checklist rilis
- [ ] `npm run typecheck` & `npm run build` lulus
- [ ] `npm run test:regression`, `test:smoke`, `test:full:a`, `test:full:b` lulus lokal
- [ ] Migrasi production sudah diterapkan
- [ ] Env Vercel (termasuk service role) tersedia
- [ ] Redirect URL Google/Supabase sesuai domain
- [ ] Verifikasi manual alur kritis di production (login, lapor, moderasi, klaim, serah terima, ekspor)

---

## 10. Batasan & Rencana Pengembangan Arsitektur

| Area | Kondisi saat ini | Rencana / rekomendasi |
|---|---|---|
| SSO kampus | Belum terhubung OIDC/SAML UNESA; memakai Supabase Auth email + Google | Tambah provider OIDC/SAML saat kredensial UPT TIK tersedia |
| Email transaksional | Notifikasi in-app tersedia; email belum dikirim | Aktifkan SMTP/SendGrid di Supabase atau Edge Function + Resend |
| Realtime | Tabel `notifications` ada; UI belum subscribe Realtime | Aktifkan Supabase Realtime channel per user untuk badge notifikasi |
| Edge Functions | Runtime aktif, belum ada fungsi | Kandidat: cron `archive_stale_items`, webhook, pemrosesan gambar |
| AI matching gambar | Matching teks (`pg_trgm`) + dHash sederhana | Integrasi embedding/vision model sebagai layanan terpisah |
| Multi-tenant/region | Satu project Supabase (Singapore) | Pertimbangkan read replica jika trafik meningkat |
| Backup/DR | Backup harian Supabase | Uji restore berkala, dokumentasikan RPO/RTO |

---

## 11. Riwayat Versi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 22 Des 2026 | Dokumen arsitektur Supabase pertama: Auth, Postgres/RLS/RPC, Storage, integrasi Next.js/Vercel, diagram alur, keamanan, performa, runbook. Mencakup perbaikan dasbor security (“Barang masuk hari ini” berbasis `created_at` WIB) dan validasi email via service role di server. |
