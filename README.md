# UNESA Find & Return

Aplikasi web resmi (prototipe production-ready) untuk melaporkan, mencari, mengklaim, dan menyerahkan barang hilang/temuan di lingkungan kampus UNESA.

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend:** Supabase (Postgres, Auth, Storage, RLS, RPC)
- **Deploy:** Vercel (frontend) + Supabase (data)
- **Desain:** mengikuti Design Plan Figma (mobile-first 360 px untuk civitas, desktop 1440 px untuk security/admin)

> Data pada seed demo adalah simulasi. Aplikasi **tidak** terhubung ke SSO UNESA yang sebenarnya; autentikasi memakai Supabase Auth (email kampus + Google OAuth) dengan antarmuka bergaya SSO. Integrasi OIDC/SAML dapat ditambahkan saat kredensial IdP kampus tersedia.

Lambang UNESA yang dipakai di antarmuka bersumber dari Wikimedia Commons dengan lisensi CC BY-SA 4.0; detail ada di `public/images/brand/ATTRIBUTION.md`. Lambang dan merek UNESA tetap milik Universitas Negeri Surabaya.

## Status deploy

- **Production:** https://unesa-find-website.vercel.app
- **Vercel project:** `alvin-f82e/unesa-find-website`
- **Supabase:** project production sudah dimigrasikan (tabel, RLS, storage, master kategori/lokasi) dan saat ini berisi **data simulasi** untuk demo (laporan, klaim, notifikasi, audit).
- Data production adalah data demo, bukan data operasional. Untuk penggunaan nyata, kosongkan tabel demo atau buat project Supabase baru lalu jalankan migrasi tanpa `seed.sql`.
- Akun admin/security production memakai password terpisah dari seed publik. Akun mahasiswa demo tetap tersedia untuk pengujian klaim.

## Fitur

- **Civitas:** beranda, katalog dengan pencarian/filter, detail barang, wizard lapor hilang/temuan 3 langkah, unggah foto, klaim dengan bukti privat, rekomendasi kecocokan, riwayat, notifikasi.
- **Security:** dasbor, inventaris, penerimaan barang, verifikasi klaim (jawaban rahasia + bukti), serah terima berurutan `Disimpan → Diklaim → Diserahkan`, input temuan cepat.
- **Admin:** moderasi laporan (setujui/tolak + alasan), rekapitulasi dengan filter, ekspor CSV/Excel/PDF, log audit append-only.
- **Keamanan:** Row Level Security, kontak tersamarkan, bukti klaim privat (signed URL), audit trail, guard status berurutan.
- **Matching otomatis:** kategori 30, lokasi 25, waktu 15, kemiripan deskripsi 30; ambang dapat diatur di tabel `app_settings`.

## Struktur penting

```
app/
  (site)/              halaman civitas
  (auth)/              masuk & daftar
  security/            ruang security
  admin/               ruang admin
  api/export/          ekspor CSV/Excel
components/            UI, wizard, tabel, shell staff
lib/
  actions/             server actions
  data.ts              query data
  supabase/            client/server/middleware
supabase/
  migrations/          skema, RLS, RPC, storage, master data
  seed.sql             data demo (hanya untuk lokal)
docs/PLAN.md           rencana implementasi
```

## Menjalankan lokal

Prasyarat: Node.js 20+, Docker Desktop, Supabase CLI.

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
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key lokal>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Akun demo (password semua: `Demo123!`)

| Peran | Email |
|---|---|
| Mahasiswa | `rina@mhs.unesa.ac.id` |
| Mahasiswa | `dimas@mhs.unesa.ac.id` |
| Dosen | `dosen@unesa.ac.id` |
| Security | `security@unesa.ac.id` |
| Admin | `admin@unesa.ac.id` |

## Deploy produksi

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
   - Redirect URLs: `https://<domain-vercel>/auth/callback`
   - Untuk preview Vercel, tambahkan juga domain preview yang dipakai.
4. **Authentication → Providers**: aktifkan Email (wajib) dan Google (opsional). Isi Client ID/Secret dari Google Cloud Console. Untuk login Google, aplikasi memakai **Google Identity Services** (`signInWithIdToken`), jadi pengguna tidak diarahkan ke domain `*.supabase.co`; pastikan **Authorized JavaScript origins** di Google Cloud berisi domain aplikasi (mis. `https://unesa-find-website.vercel.app`).
   - Env Vercel yang diperlukan:
     ```env
     NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true
     NEXT_PUBLIC_GOOGLE_CLIENT_ID=<client-id>.apps.googleusercontent.com
     ```
   - Redirect URI Supabase tetap disimpan untuk alur email/redirect: `https://awfxptbeyhkoxownqfeq.supabase.co/auth/v1/callback`.
   - Project production saat ini: `awfxptbeyhkoxownqfeq`.
5. Ambil `Project URL` dan `anon public key` dari **Project Settings → API**.
6. Buat akun admin pertama: daftar lewat `/daftar` dengan email kampus, lalu:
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
   # opsional, setelah Google provider diaktifkan di Supabase:
   # NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true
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

## Pengujian

```bash
npm run typecheck
npm run build
npm run test:e2e              # butuh Supabase lokal + dev server
npm run test:smoke            # ekspor, RBAC, privasi, overflow mobile
npm run test:full:a           # publik, auth, register, lapor temuan, moderasi, matching, rekap, audit
npm run test:full:b           # input cepat, klaim, serah terima, tolak klaim, with_finder, notifikasi, mobile
```

Untuk suite lengkap: `npm run db:reset`, lalu jalankan `test:full:a` dan `test:full:b` berurutan (B melanjutkan data dari A).

Alur yang sudah diverifikasi: registrasi/login/logout, lapor hilang & temuan, moderasi setujui/tolak, matching + rekomendasi, katalog & filter, klaim + bukti privat, verifikasi security, serah terima, barang dengan penemu, notifikasi, profil, ekspor CSV/Excel/PDF, audit, RBAC, dan tampilan mobile 390 px.

## Catatan keamanan

- Laporan hanya tampil setelah `moderation_status = 'published'`; RLS menjaga laporan pending/ditolak.
- Jawaban verifikasi disimpan di `report_secrets` dan hanya dapat dibaca pelapor/petugas.
- Bukti klaim disimpan di bucket privat; akses memakai signed URL.
- Kontak publik selalu tersamarkan; nomor penemu terbuka hanya untuk pengklaim setelah klaim disetujui.
- Semua aksi penting (login, moderasi, keputusan klaim, serah terima, ekspor) dicatat di `audit_logs`.
- Ganti/ hapus akun demo sebelum go-live dan wajibkan konfirmasi email kampus.

## Batasan versi ini

- Belum terintegrasi langsung dengan SSO/OIDC UNESA (menunggu kredensial UPT TIK).
- Email notifikasi in-app sudah berjalan; pengiriman email transaksional perlu mengaktifkan SMTP/penyedia email di Supabase.
- Realtime notifikasi memakai refresh halaman; dapat ditingkatkan dengan Supabase Realtime.
- Matching memakai kemiripan teks (pg_trgm), bukan AI image recognition.
- Arsip otomatis 30 hari tersedia sebagai fungsi `archive_stale_items()` dan dapat dijadwalkan dengan pg_cron.
