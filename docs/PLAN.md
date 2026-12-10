# Rencana Implementasi — UNESA Find & Return

Dokumen ini menjadi acuan build v1.0. Sumber: PRD v1.0, SRS v2.0, Design Plan Figma, dan ekspor HTML design system.

## 1. Tujuan rilis

Membangun aplikasi web responsif yang memungkinkan civitas UNESA melaporkan barang hilang/temuan, mencari katalog, mengklaim barang dengan bukti, serta memberi security/admin alur moderasi, verifikasi klaim, inventaris, rekap, dan audit.

Rilis v1.0 mencakup 18 layar (U01–U11, S01–S04, A01–A03) dengan backend Supabase dan frontend Next.js yang dideploy ke Vercel.

## 2. Keputusan teknis

| Area | Keputusan | Alasan |
|---|---|---|
| Frontend | Next.js 15 (App Router) + React 19 + TypeScript | SSR/route protection, server actions, deploy Vercel satu klik |
| Styling | Tailwind CSS + design token Figma | Token warna/tipe sudah baku di design plan |
| Database & Auth | Supabase Postgres, Auth, Storage, RLS, RPC | Sesuai PRD §10; tidak perlu server sendiri |
| Auth | Supabase Auth: email/password + Google OAuth; role di `profiles` | SSO UNESA belum punya kredensial di lingkungan build. Antarmuka tetap bergaya SSO dan siap diganti OIDC/SAML saat izin terbit |
| Upload | Supabase Storage (foto laporan publik, bukti klaim privat) | Memenuhi NFR-01/privasi |
| Matching | Fungsi SQL: kategori 30, lokasi 25, tanggal 15, kemiripan deskripsi 30 | Sesuai FR-06/SRS, dapat disetel lewat `app_settings` |
| Notifikasi | Tabel `notifications` + halaman in-app; email disiapkan lewat hook/edge function | FR-07; email provider dapat diaktifkan tanpa ubah UI |
| PDF/CSV/Excel | Print view untuk PDF, route CSV, SheetJS untuk Excel | Tanpa server tambahan, aman di Vercel |
| Deploy | Vercel (frontend) + Supabase (data) | Sesuai permintaan |

## 3. Arsitektur

```
Browser (mobile 360 / desktop 1440)
        │
Next.js di Vercel ── Server Actions / RSC
        │  @supabase/ssr (cookie session)
        ▼
Supabase
  ├─ Auth (email/password, Google)
  ├─ Postgres + RLS + RPC (report, claim, match, audit)
  ├─ Storage (report-photos public-read, claim-evidence private)
  └─ Realtime (notifikasi; polling fallback)
```

## 4. Model data

- `profiles` — identitas + role (`mahasiswa`, `dosen`, `staf`, `security`, `admin`)
- `categories`, `locations` — master data katalog
- `reports` — laporan hilang/temuan, status moderasi, status barang, kode `LP-xxxx`/`TM-xxxx`
- `report_secrets` — jawaban verifikasi, kontak penemu (RLS ketat, tidak pernah ke publik)
- `claims` — klaim + bukti privat, kode `KL-xxxx`
- `matches` — pasangan laporan dengan skor dan alasan
- `notifications` — notifikasi in-app per pengguna
- `audit_logs` — append-only; aktor, aksi, objek, before/after
- `app_settings` — ambang matching, masa arsip

Aturan penting:
- Katalog hanya menampilkan laporan `published`, belum diarsipkan.
- Status barang maju berurutan: `with_finder → stored → claimed → returned → archived`.
- Satu klaim aktif per pengguna per barang; keputusan hanya security/admin.
- Semua aksi penting masuk audit log.

## 5. Peta layar → route

| ID | Layar | Route |
|---|---|---|
| U01 | Beranda | `/` |
| U02 | Masuk | `/login`, `/login/error` |
| U03 | Katalog | `/katalog` |
| U04 | Detail barang | `/katalog/[id]` |
| U05 | Lapor hilang (3 langkah) | `/lapor/hilang` |
| U06 | Lapor temuan (3 langkah) | `/lapor/temuan` |
| U07 | Sukses kirim | `/lapor/sukses/[id]` |
| U08 | Rekomendasi kecocokan | `/laporan/[id]/rekomendasi` |
| U09 | Form klaim | `/klaim/[reportId]` |
| U10 | Riwayat | `/riwayat` |
| U11 | Notifikasi | `/notifikasi` |
| S01 | Dasbor security | `/security` |
| S02 | Inventaris & serah terima | `/security/inventaris` |
| S03 | Verifikasi klaim | `/security/klaim/[id]` |
| S04 | Input temuan cepat | `/security/input` |
| A01 | Moderasi laporan | `/admin` |
| A02 | Rekapitulasi & ekspor | `/admin/rekap` |
| A03 | Log audit | `/admin/audit` |

Tambahan: `/akun`, `/daftar`, `/cara-kerja`.

## 6. Tahapan build

1. **Fondasi** — scaffold Next.js, token desain, komponen dasar (button, badge, card, input, sidebar, bottom nav, toast, modal).
2. **Backend** — migrasi SQL Supabase (tabel, RLS, RPC, storage, seed), jalankan Supabase lokal untuk uji.
3. **Auth & role** — middleware, login/daftar, redirect per role, akun demo.
4. **Alur pengguna** — beranda, katalog, detail, wizard lapor, sukses, klaim, riwayat, notifikasi, rekomendasi.
5. **Alur security/admin** — dashboard, inventaris/serah terima, verifikasi klaim, input cepat, moderasi, rekap/ekspor, audit.
6. **Privasi & audit** — masking kontak, RLS, signed URL bukti, pencatatan aksi, guard status.
7. **QA** — build production, uji alur utama di Supabase lokal, uji 360 px, screenshot.
8. **Rilis** — push GitHub, siapkan env Vercel, deploy.

## 7. Kriteria selesai

- [ ] Semua route P1 berfungsi dengan data nyata dari Supabase.
- [ ] Laporan baru berstatus Menunggu Moderasi dan tidak muncul di katalog sebelum disetujui.
- [ ] Approve laporan memicu match + notifikasi; reject wajib alasan.
- [ ] Klaim tanpa bukti ditolak sistem; approve membuka kontak & mengubah status.
- [ ] Serah terima hanya bisa berurutan dan tercatat di audit.
- [ ] Tidak ada nomor HP/email utuh di halaman publik.
- [ ] Responsif 360 px; build `next build` lulus.
- [ ] Panduan deploy Vercel + Supabase tersedia di README.

## 8. Di luar lingkup v1.0

Chat real-time, WhatsApp API, AI image recognition, smart locker/QR, pembayaran, aplikasi native, serta integrasi langsung SSO UNESA sampai kredensial IdP tersedia.
