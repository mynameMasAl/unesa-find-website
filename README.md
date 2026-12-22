# UNESA Find & Return

<p align="center">
  <img src="public/images/brand/unesa-logo.png" alt="Lambang UNESA" width="88" />
</p>

<p align="center">
  <strong>Satu tempat untuk mencari, melaporkan, mengklaim, dan mengembalikan barang hilang di lingkungan kampus UNESA.</strong>
</p>

<p align="center">
  <a href="https://unesa-find-website.vercel.app"><img alt="Production" src="https://img.shields.io/badge/production-live-18734E?style=for-the-badge" /></a>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15.5-122C52?style=for-the-badge&logo=nextdotjs" />
  <img alt="React" src="https://img.shields.io/badge/React-19-1E4FA3?style=for-the-badge&logo=react" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.7-1E4FA3?style=for-the-badge&logo=typescript" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3.4-122C52?style=for-the-badge&logo=tailwindcss" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-18734E?style=for-the-badge&logo=supabase" />
</p>

**UNESA Find & Return** adalah aplikasi web untuk civitas Universitas Negeri Surabaya yang mempertemukan laporan barang hilang dengan barang temuan melalui alur yang aman dan terverifikasi: lapor → moderasi → tayang di katalog → klaim dengan bukti → verifikasi security → serah terima.

- **Production:** https://unesa-find-website.vercel.app
- **Repo:** https://github.com/mynameMasAl/unesa-find-website
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3.4
- **Backend:** Supabase (Postgres, Auth, Storage, RLS, RPC)
- **Deploy:** Vercel (frontend) + Supabase (database & storage)
- **Desain:** design system internal (biru navy + aksen kuning UNESA), mobile-first 360–390 px untuk civitas, desktop untuk security/admin

> Data pada seed demo adalah **simulasi**. Aplikasi tidak terhubung ke SSO UNESA yang sebenarnya; autentikasi memakai Supabase Auth (email kampus + Google Identity Services) dengan antarmuka bergaya SSO. Integrasi OIDC/SAML dapat ditambahkan saat kredensial IdP kampus tersedia.

Lambang UNESA yang dipakai di antarmuka bersumber dari Wikimedia Commons dengan lisensi CC BY-SA 4.0; detail ada di `public/images/brand/ATTRIBUTION.md`. Lambang dan merek UNESA tetap milik Universitas Negeri Surabaya.

---

## Daftar Isi

- [Status Deploy](#status-deploy)
- [Fitur](#fitur)
- [Tech Stack](#tech-stack)
- [Arsitektur & Struktur Folder](#arsitektur--struktur-folder)
- [Dokumentasi & Diagram](#dokumentasi--diagram)
- [Dokumen Proyek & Pengujian](#dokumen-proyek--pengujian)
- [Menjalankan Lokal](#menjalankan-lokal)
- [Pull / Clone ke Perangkat Lain](#pull--clone-ke-perangkat-lain)
- [Akun Demo](#akun-demo)
- [Pengujian Otomatis](#pengujian-otomatis)
- [Deploy Produksi](#deploy-produksi)
- [Keamanan & Privasi](#keamanan--privasi)
- [Catatan Perbaikan Penting](#catatan-perbaikan-penting)
- [Batasan Versi Ini](#batasan-versi-ini)

---

## Status Deploy

- **Production:** https://unesa-find-website.vercel.app
- **Vercel project:** `alvin-f82e/unesa-find-website`
- **Supabase project production:** `awfxptbeyhkoxownqfeq` (migrasi tabel, RLS, storage, master kategori/lokasi sudah diterapkan)
- Data production adalah **data simulasi** untuk demo, bukan data operasional.
- Akun admin/security production memakai password terpisah dari seed publik; akun mahasiswa demo tetap tersedia untuk pengujian klaim.

---

## Fitur

### Autentikasi & Akun
- Login email/password dan Google Identity Services (`signInWithIdToken`) untuk akun `@unesa.ac.id` / `@mhs.unesa.ac.id`.
- Validasi domain sebelum login: email non-UNESA ditolak dengan pesan spesifik.
- Deteksi email UNESA belum terdaftar dan email yang sudah terdaftar saat registrasi.
- Registrasi sukses diarahkan ke `/login` dengan pesan sukses (tidak auto-login).
- Redirect otomatis sesuai peran setelah login (`mahasiswa/dosen/staf`, `security`, `admin`).
- Form terkontrol (isian tidak hilang saat error), update profil, dan logout.

### Civitas (Mahasiswa, Dosen, Staf)
- **Beranda:** hero, pencarian cepat, statistik publik, temuan terbaru, tombol **Lapor hilang**, **Lapor temuan**, dan **Riwayat aktivitas**.
- **Katalog:** pencarian kata kunci, filter kategori, lokasi, status, kampus, dan **tanggal kejadian tepat**; reset filter mengosongkan seluruh dropdown/tanggal; chip filter aktif; pagination; empty state.
- **Lapor barang hilang/temuan:** wizard 3 langkah (Barang → Lokasi → Tinjau), unggah foto dengan validasi magic bytes, pertanyaan + jawaban verifikasi rahasia, opsi penitipan di pos atau masih di penemu.
- **Detail barang:** privasi kontak tersamarkan; detail barang temuan menampilkan alur klaim pemilik; detail barang hilang menampilkan keterangan **“Menemukan barang ini?”** dengan tombol **Laporkan sebagai temuan**.
- **Klaim barang temuan:** jawaban ciri khusus + bukti kepemilikan privat + catatan; pantau status di Riwayat.
- **Penilaian klaim otomatis:** kemiripan jawaban (token similarity) dan kemiripan visual bukti (perceptual dHash via `sharp`) ditampilkan hijau/kuning/merah untuk membantu petugas.
- **Riwayat aktivitas:** tab Laporan saya & Klaim saya, status moderasi, rekomendasi kecocokan, perbaiki laporan ditolak, timeline klaim.
- **Notifikasi in-app:** tandai satu/semua dibaca, deep link ke halaman terkait.

### Security
- Dasbor security: statistik barang, antrean verifikasi klaim, aktivitas hari ini.
- Input temuan cepat (foto, lokasi, jawaban rahasia, penyimpanan rak).
- Inventaris barang: filter status, terima barang dari penemu (`with_finder → stored`), catat serah terima (`claimed → returned`).
- Verifikasi klaim: data privat penemu vs pengklaim, bukti via signed URL, penilaian otomatis, setujui/tolak dengan alasan baku.

### Admin
- Moderasi laporan: setujui & tayangkan atau tolak dengan alasan + template; notifikasi otomatis ke pelapor.
- Matching otomatis laporan hilang ↔ temuan: kategori 30, lokasi 25/10, kedekatan tanggal 15, kemiripan deskripsi 30; ambang diatur di `app_settings`.
- Rekapitulasi & ekspor: filter periode (maksimal hari ini, validasi rentang wajib/terbalik), jenis, kategori, status, kampus, moderasi; pratinjau data & statistik; ekspor PDF (print view), CSV, Excel.
- Log audit append-only: filter tanggal/aksi/entitas, detail before/after.

### UI/UX & Aksesibilitas
- Modal berbasis React portal (tidak terpotong oleh transform halaman), responsif dan scrollable di layar pendek.
- Tanpa overflow horizontal di 360/390 px; bottom navigation mobile + safe-area.
- Fokus keyboard terlihat, `aria-label` pada tombol ikon, `role="dialog"` pada modal, `role="status"` pada toast.
- Print stylesheet untuk ekspor PDF.

---

## Tech Stack

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 15.5 (App Router, Server Components, Server Actions) |
| UI | React 19, TypeScript 5.7, Tailwind CSS 3.4, lucide-react |
| Font | Inter (`next/font/google`) |
| Database | Supabase Postgres + RLS + RPC (`security definer`) |
| Auth | Supabase Auth (email/password + Google Identity Services) |
| Storage | Supabase Storage (`report-photos` publik, `claim-evidence` privat) |
| Image processing | `sharp` (dHash bukti klaim) |
| Ekspor | Print view (PDF), CSV, SheetJS (`xlsx`) |
| Validasi | Zod |
| Utilitas | date-fns (locale `id`), clsx, tailwind-merge |
| Pengujian | Playwright (`playwright-core` + Chrome), script Node.js |
| Deploy | Vercel + Supabase |

---

## Arsitektur & Struktur Folder

```
app/
  (site)/              halaman civitas: beranda, katalog, detail, lapor, klaim, riwayat, notifikasi, akun, statis
  (auth)/              login & daftar
  security/            ruang security: dasbor, inventaris, verifikasi klaim, input temuan
  admin/               ruang admin: moderasi, rekap, cetak rekap, audit
  api/export/          ekspor CSV/Excel
  auth/callback/       callback autentikasi
components/
  auth/                login-form, register-form
  admin/               export-buttons, moderation-actions, print-button
  catalog/             catalog-filters
  claim/               claim-form, claim-decision
  report/              report-wizard
  site/                header, nav, item-card, item-timeline
  staff/               staff-shell, quick-intake-form
  ui/                  button, badge, form, modal, toast, feedback, navigation, item-image
  brand/               logo
lib/
  actions/             server actions (auth, reports, claims, moderation, exports, profile)
  supabase/            client / server / middleware
  claim-assessment.ts  penilaian jawaban & bukti klaim (token similarity + dHash)
  data.ts              query data (katalog, klaim, rekap, audit, dll.)
  identity.ts          validasi email kampus & home per peran
  image.ts             validasi magic bytes gambar
  format.ts            format tanggal/HP/inisial + validasi rentang tanggal
  constants.ts         label status, kampus, template penolakan, demo accounts
  types.ts             tipe domain
supabase/
  migrations/          skema, RLS, RPC, storage, master data
  seed.sql             data demo (hanya untuk lokal)
scripts/               regression, smoke, e2e, full test A/B, visual, flow check
docs/
  ARSITEKTUR_SUPABASE.md
  ERD.md
  DATABASE_RELATIONAL_DIAGRAM.md
  USE_CASE_DIAGRAM.md
  USER_JOURNEY.md
  DESIGN_SYSTEM.md
  PLAN.md
  diagrams/            gambar diagram (PNG) siap presentasi
  dokumen/             dokumen QA, schedule performance, testing, diagram (xlsx/docx)
```

---

## Dokumentasi & Diagram

| Dokumen | Isi | File |
|---|---|---|
| **Arsitektur Sistem (Supabase) v1.0** | Arsitektur Auth, Postgres/RLS/RPC, Storage, integrasi Next.js/Vercel, sequence diagram alur data, keamanan, performa, runbook operasional | [`docs/ARSITEKTUR_SUPABASE.md`](docs/ARSITEKTUR_SUPABASE.md) |
| **ERD** | ERD Mermaid, kamus data 12 tabel, enum, RPC/trigger/RLS, storage, DBML siap dbdiagram.io | [`docs/ERD.md`](docs/ERD.md) |
| **Database Relational Diagram** | Diagram relasi inti & lengkap, kardinalitas, aturan hapus, constraint/index, normalisasi, contoh SQL | [`docs/DATABASE_RELATIONAL_DIAGRAM.md`](docs/DATABASE_RELATIONAL_DIAGRAM.md) |
| **Use Case Diagram** | Use case PlantUML + Mermaid, 28 use case + skenario, matriks hak akses, include/extend | [`docs/USE_CASE_DIAGRAM.md`](docs/USE_CASE_DIAGRAM.md) |
| **User Journey** | Journey map 6 persona, peta end-to-end, pain point & peluang | [`docs/USER_JOURNEY.md`](docs/USER_JOURNEY.md) |
| **Design System** | Token warna, tipografi, komponen, pola halaman, copywriting, aksesibilitas, inventaris file | [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) |
| **Rencana Implementasi** | Keputusan teknis, arsitektur, model data, rencana build v1.0 | [`docs/PLAN.md`](docs/PLAN.md) |

### Pratinjau Diagram

<details>
<summary><strong>1. Use Case Diagram</strong> — <a href="docs/diagrams/detail/use-case.png">gambar resolusi penuh</a></summary>
<p><img src="docs/diagrams/01-use-case-diagram.png" alt="Use Case Diagram UNESA Find & Return" width="620" /></p>
</details>

<details>
<summary><strong>2. Entity Relationship Diagram (ERD)</strong> — <a href="docs/diagrams/detail/erd.png">gambar resolusi penuh</a></summary>
<p><img src="docs/diagrams/02-entity-relation-diagram.png" alt="ERD UNESA Find & Return" width="620" /></p>
</details>

<details>
<summary><strong>3. User Journey Map</strong> — <a href="docs/diagrams/detail/user-journey.png">gambar resolusi penuh</a></summary>
<p><img src="docs/diagrams/03-user-journey-map.png" alt="User Journey Map UNESA Find & Return" width="620" /></p>
</details>

<details>
<summary><strong>4. Design System</strong> — <a href="docs/diagrams/detail/design-system.png">gambar resolusi penuh</a></summary>
<p><img src="docs/diagrams/04-design-system.png" alt="Design System UNESA Find & Return" width="620" /></p>
</details>

<details>
<summary><strong>5. Database Relation Diagram</strong> — <a href="docs/diagrams/detail/database-relasional.png">gambar resolusi penuh</a></summary>
<p><img src="docs/diagrams/05-database-relation-diagram.png" alt="Database Relation Diagram UNESA Find & Return" width="620" /></p>
</details>

Semua diagram juga tersedia dalam format teks di dokumen Markdown masing-masing (Mermaid, PlantUML, DBML) sehingga dapat dirender ulang di Mermaid Live Editor, PlantText, dbdiagram.io, GitHub, Notion, atau Obsidian.

---

## Dokumen Proyek & Pengujian

Dokumen pendukung berikut tersedia di folder [`docs/dokumen/`](docs/dokumen/):

| Dokumen | Deskripsi |
|---|---|
| [`Dokumen_Hasil_Pengujian_QA_UNESA_Find_and_Return.docx`](docs/dokumen/Dokumen_Hasil_Pengujian_QA_UNESA_Find_and_Return.docx) | Laporan hasil pengujian QA |
| [`Schedule_Performance_Report_UNESA_Find_and_Return_v1.1.docx`](docs/dokumen/Schedule_Performance_Report_UNESA_Find_and_Return_v1.1.docx) | Laporan performa jadwal proyek |
| [`TESTING_UNESA_Find_and_Return.xlsx`](docs/dokumen/TESTING_UNESA_Find_and_Return.xlsx) | Matriks/checklist pengujian |
| [`Unesa_find_and_Return_Diagram.xlsx`](docs/dokumen/Unesa_find_and_Return_Diagram.xlsx) | Kumpulan diagram proyek (spreadsheet) |

---

## Menjalankan Lokal

Prasyarat: **Node.js 20+**, **Docker Desktop**, dan **Supabase CLI**.

```bash
npm install
cp .env.example .env.local
npm run db:start
npm run db:reset      # migrasi + data demo
npm run dev
```

Buka `http://localhost:3000`.

Nilai `.env.local` diambil dari output `npm run db:start`:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key lokal>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true
```

Catatan:
- Tambahkan `SUPABASE_SERVICE_ROLE_KEY` (dari output `npm run db:start`) di `.env.local` agar pengecekan email terdaftar/tidak terdaftar saat login & registrasi berjalan penuh. Key ini hanya dipakai di server dan tidak boleh diekspos ke client.
- `NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true` menampilkan daftar akun demo di halaman login untuk memudahkan pengujian lokal.
- Untuk mengaktifkan Google SSO lokal/production, isi `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` dan `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.

### Perintah berguna

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Jalankan development server |
| `npm run build` | Build production |
| `npm run start` | Jalankan hasil build |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm run db:start` / `db:stop` | Nyalakan / matikan Supabase lokal |
| `npm run db:reset` | Reset database lokal + migrasi + seed demo |
| `npm run db:push` | Dorong migrasi ke Supabase tertaut |

---

## Pull / Clone ke Perangkat Lain

Semua kode, dokumen Markdown (`docs/`), gambar diagram (`docs/diagrams/`), dan dokumen pendukung (`docs/dokumen/`) sudah tersimpan di GitHub. Saat pindah perangkat, ikuti langkah berikut.

### A. Clone pertama kali (belum punya folder proyek)

Prasyarat: Git, Node.js 20+, Docker Desktop (running), dan Supabase CLI (`npx supabase` bisa tanpa install global).

```bash
git clone https://github.com/mynameMasAl/unesa-find-website.git
cd unesa-find-website
npm install
```

Salin env contoh, lalu jalankan Supabase lokal dan ambil key dari outputnya:

```bash
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
npx supabase start
npx supabase db reset           # jalankan migrasi + seed demo
```

Isi `.env.local` (minimal):

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon/publishable key dari output `supabase start`>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
NEXT_PUBLIC_SHOW_DEMO_ACCOUNTS=true
SUPABASE_SERVICE_ROLE_KEY=<service_role/secret key dari output `supabase start`>
```

Jalankan aplikasi:

```bash
npm run dev
```

Buka `http://localhost:3000`.

### B. Sudah pernah clone di perangkat lain (tinggal pull update terbaru)

Jika perangkat lain sudah punya folder proyek dan remote GitHub sudah terpasang:

```bash
git status                       # pastikan tidak ada perubahan lokal yang bentrok
git pull origin main             # ambil README, kode, docs, diagram, dan dokumen terbaru
npm install                      # sinkronkan dependency (terutama jika package.json berubah)
npx supabase start               # pastikan Docker & Supabase lokal aktif
npx supabase db reset            # samakan skema + seed lokal (PERHATIAN: menghapus data lokal)
npm run dev
```

Jika **tidak ingin menghapus data lokal**, ganti `npx supabase db reset` dengan:

```bash
npx supabase migration up        # hanya menerapkan migrasi baru yang belum jalan
```

Jika muncul error karena ada perubahan lokal yang belum di-commit:

```bash
git stash                        # simpan perubahan lokal sementara
git pull origin main
git stash pop                    # kembalikan perubahan lokal (selesaikan konflik bila ada)
```

### C. Jika hanya ingin memakai aplikasi (tanpa setup lokal)

Langsung buka production: **https://unesa-find-website.vercel.app** — tidak perlu clone, Docker, atau Supabase lokal.

### D. Sinkronisasi database production

- Push ke branch `main` otomatis men-deploy frontend di Vercel.
- Perubahan database production **tidak** otomatis dari push GitHub. Jalankan migrasi baru dengan `npx supabase link --project-ref awfxptbeyhkoxownqfeq` lalu `npx supabase db push`, atau tempel SQL migrasi di Supabase SQL Editor.
- Jangan menjalankan `supabase/seed.sql` di production.

### E. Menjalankan pengujian di perangkat lain

Pastikan Supabase lokal dan `npm run dev` aktif, serta Google Chrome tersedia. Lalu:

```bash
npm run typecheck
npm run test:regression
npm run test:smoke
```

> Catatan: script pengujian browser memakai path Chrome `C:/Program Files/Google/Chrome/Application/chrome.exe` (Windows). Di macOS/Linux, sesuaikan path executable Chrome pada file `scripts/*.mjs` atau environment.

---

## Akun Demo

Akun seed lokal (password semua: `Demo123!`):

| Peran | Email |
|---|---|
| Mahasiswa | `rina@mhs.unesa.ac.id` |
| Mahasiswa | `dimas@mhs.unesa.ac.id` |
| Mahasiswa | `sari@mhs.unesa.ac.id` |
| Dosen | `dosen@unesa.ac.id` |
| Security | `security@unesa.ac.id` |
| Admin | `admin@unesa.ac.id` |

> Akun demo hanya ada di database lokal hasil `seed.sql`. Jangan menjalankan `seed.sql` di production. Akun admin/security production memakai kredensial terpisah.

---

## Pengujian Otomatis

Semua pengujian browser membutuhkan **Supabase lokal aktif** (`npm run db:start`, `npm run db:reset`) dan **dev server aktif** (`npm run dev` di terminal terpisah), serta Google Chrome terpasang di `C:/Program Files/Google/Chrome/Application/chrome.exe`.

```bash
npm run typecheck
npm run build

npm run db:reset               # pastikan data seed bersih
npm run test:regression        # katalog, detail hilang, riwayat, penilaian klaim, rekap, modal
npm run test:smoke             # ekspor CSV/Excel/print, RBAC, privasi, overflow mobile
npm run test:full:a            # publik, auth, register, lapor temuan, moderasi, matching, rekap, audit
# reset dulu sebelum suite B agar data seed bersih:
npm run db:reset && npm run test:full:b
# input cepat, klaim, serah terima, tolak klaim, with_finder, notifikasi, mobile
```

Ringkasan cakupan:

| Script | Cakupan utama |
|---|---|
| `test:regression` | Reset filter katalog (dropdown & tanggal), lebar input tanggal, tombol Lapor barang per tab, detail barang hilang → form temuan, tombol Riwayat aktivitas di beranda, laporan temuan hari ini di dasbor security (meski tanggal kejadian kemarin), penilaian kecocokan klaim (cocok/tidak cocok), validasi rentang tanggal rekap, tampilan modal ekspor di viewport 1280×720 |
| `test:smoke` | Ekspor CSV/Excel, halaman cetak PDF, privasi data katalog/CSV, RBAC admin/security/mahasiswa, timeline klaim, form mobile tanpa overflow |
| `test:full:a` | Alur publik, login/logout, RBAC, registrasi email kampus (redirect ke login), lapor temuan, upload foto, moderasi admin, matching + rekomendasi, filter rekap, dialog ekspor, audit |
| `test:full:b` | Input temuan cepat, approval admin, klaim dengan bukti privat (signed URL), verifikasi & keputusan klaim, serah terima, penolakan klaim, laporan dengan penemu (`with_finder`), notifikasi, overflow mobile |
| `test:e2e` | Skenario end-to-end utama lintas peran |

Alur yang sudah diverifikasi antara lain: registrasi/login/logout, validasi domain & email terdaftar, lapor hilang/temuan, moderasi setujui/tolak, matching + rekomendasi, katalog + filter tanggal/reset, klaim + bukti privat, penilaian klaim otomatis, verifikasi security, serah terima, barang dengan penemu, notifikasi, profil, ekspor CSV/Excel/PDF, rekap dengan validasi tanggal, audit, RBAC, dan tampilan mobile 360/390 px.

---

## Deploy Produksi

### 1. Supabase

1. Buat project Supabase (region terdekat: **Singapore**).
2. Tautkan repo lalu dorong migrasi:
   ```bash
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   ```
   Alternatif: jalankan isi `supabase/migrations/*.sql` berurutan di SQL Editor.
   **Jangan jalankan `seed.sql` di production** karena berisi akun demo.
3. Di **Authentication → URL Configuration**:
   - Site URL: `https://<domain-vercel>`
   - Redirect URLs: `https://<domain-vercel>/auth/callback` (tambahkan domain preview Vercel bila perlu)
4. **Authentication → Providers**: aktifkan Email (wajib) dan Google (opsional). Aplikasi memakai **Google Identity Services** (`signInWithIdToken`), sehingga pengguna tidak diarahkan ke `*.supabase.co`; isi **Authorized JavaScript origins** di Google Cloud Console dengan domain aplikasi.
   - Env Vercel:
     ```env
     NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true
     NEXT_PUBLIC_GOOGLE_CLIENT_ID=<client-id>.apps.googleusercontent.com
     ```
   - Redirect URI Supabase tetap disimpan untuk alur email/redirect: `https://<project-ref>.supabase.co/auth/v1/callback`.
5. Ambil `Project URL` dan `anon public key` dari **Project Settings → API**.
6. Tambahkan secret server `SUPABASE_SERVICE_ROLE_KEY` di Vercel (hanya server; dipakai untuk pengecekan keberadaan email saat login/registrasi dan tidak pernah dikirim ke browser).
7. Buat akun admin pertama: daftar lewat `/daftar` dengan email kampus, lalu:
   ```sql
   update public.profiles set role = 'admin' where email = 'admin@unesa.ac.id';
   ```
   Lakukan hal yang sama untuk akun security dengan role `security`.

Storage bucket `report-photos` (publik) dan `claim-evidence` (privat) dibuat otomatis oleh migrasi.

### 2. Vercel

1. Import repo GitHub ke Vercel (framework terdeteksi: Next.js).
2. Tambahkan Environment Variables untuk Production (dan Preview bila perlu):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
   NEXT_PUBLIC_SITE_URL=https://<domain-vercel>
   SUPABASE_SERVICE_ROLE_KEY=<service role key>   # server-only
   NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true           # opsional
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=<client-id>       # opsional
   ```
3. Deploy. Setelah domain final diketahui, perbarui Site URL/Redirect URLs di Supabase dan redeploy bila `NEXT_PUBLIC_SITE_URL` berubah.

Atau lewat CLI:

```bash
npm i -g vercel
vercel login
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add NEXT_PUBLIC_SITE_URL production
vercel --prod
```

Push ke branch `main` memicu deploy otomatis Vercel. Perubahan database production tidak otomatis; jalankan migrasi via `supabase db push` atau SQL Editor.

---

## Keamanan & Privasi

- **Row Level Security (RLS)** di semua tabel; laporan hanya tampil jika `moderation_status = 'published'` dan `archived_at is null`.
- **Privasi data:** jawaban verifikasi & kontak penemu disimpan terpisah di `report_secrets`; katalog publik memakai view `public_reports` tanpa kolom rahasia.
- **Kontak tersamarkan:** nomor penemu tampil `08••-••••-•123`; nomor lengkap hanya terbuka untuk pengklaim setelah klaim disetujui (RPC `get_claim_contact`).
- **Bukti klaim privat:** bucket `claim-evidence` tidak publik; diakses lewat signed URL dan RLS folder per pengguna.
- **Validasi upload:** MIME + magic bytes (`lib/image.ts`), ukuran maksimal 5 MB; URL foto harus berasal dari folder user sendiri.
- **Validasi autentikasi:** hanya domain `@unesa.ac.id` / `@mhs.unesa.ac.id`; pesan error membedakan domain salah, email belum terdaftar, email sudah terdaftar, dan password salah.
- **Audit trail:** login, pembuatan laporan, moderasi, klaim, keputusan klaim, serah terima, penerimaan barang, ekspor, dan perubahan profil tercatat di `audit_logs`.
- **Validasi rekap:** rentang tanggal wajib diisi, tidak boleh terbalik, dan tanggal masa depan dinonaktifkan (`max` = hari ini) serta ditolak di server/API.
- **Penilaian klaim:** heuristik token similarity + dHash bukti; bukan penilaian AI dan keputusan akhir tetap manual oleh petugas.
- Jangan commit `.env.local`, service role key, atau kredensial production.

---

## Catatan Perbaikan Penting

Beberapa perbaikan yang sudah diterapkan dan diuji:

- Pesan error login/registrasi spesifik (domain non-UNESA, email UNESA belum terdaftar, email sudah terdaftar, password salah) dan redirect ke `/login` setelah registrasi sukses.
- Filter tanggal katalog memakai tanggal kejadian tepat; reset filter mengosongkan semua dropdown dan input tanggal; lebar input tanggal diperlebar agar tahun tidak tertutup ikon.
- Tombol **Lapor barang** di katalog mengikuti tab aktif (temuan → `/lapor/temuan`, hilang → `/lapor/hilang`).
- Detail barang hilang menampilkan keterangan untuk penemu + tombol **Laporkan sebagai temuan** (bukan ajakan membuat laporan kehilangan).
- Tombol **Riwayat aktivitas** di beranda, shortcut ikon di header desktop, dan menu Riwayat di bottom nav mobile.
- Verifikasi klaim menilai jawaban dan bukti secara nyata (tidak lagi selalu menampilkan centang hijau).
- Rekapitulasi admin: validasi **“Rentang tanggal tidak valid.”** untuk tanggal kosong/terbalik/masa depan; tanggal masa depan dinonaktifkan; modal ekspor PDF/CSV/Excel menggunakan portal sehingga tidak terpotong di berbagai ukuran layar.

---

## Batasan Versi Ini

- Belum terintegrasi langsung dengan SSO/OIDC UNESA (menunggu kredensial UPT TIK).
- Email notifikasi in-app sudah berjalan; pengiriman email transaksional perlu mengaktifkan SMTP/penyedia email di Supabase.
- Realtime notifikasi memakai refresh halaman; dapat ditingkatkan dengan Supabase Realtime.
- Matching memakai kemiripan teks (`pg_trgm`), bukan AI image recognition.
- Penilaian bukti klaim memakai dHash sederhana; tetap memerlukan verifikasi manual petugas.
- Arsip otomatis 30 hari tersedia sebagai fungsi `archive_stale_items()` dan dapat dijadwalkan dengan `pg_cron`.
- Data production saat ini adalah data simulasi/demo.
