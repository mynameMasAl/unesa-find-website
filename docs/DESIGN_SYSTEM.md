# Design System — UNESA Find & Return

Dokumen ini menjelaskan bahasa visual, token, komponen, pola layout, dan pedoman konten **UNESA Find & Return** berdasarkan implementasi aktual di kode (Next.js App Router + Tailwind CSS 3.4 + Lucide React).

- Framework: Next.js 15 (App Router), React 19
- Styling: Tailwind CSS 3.4 + utility layer (`app/globals.css`)
- Font: **Inter** via `next/font/google` (`--font-inter`)
- Ikon: **lucide-react**
- Bahasa antarmuka: Indonesia
- Prinsip: **aman, jelas, ramah civitas kampus, biru navy + aksen kuning UNESA**

---

## 1. Identitas & Prinsip Desain

| Aspek | Ketentuan |
|---|---|
| Nama produk | UNESA Find & Return |
| Logo | Lambang UNESA (`/images/brand/unesa-logo.png`) + divider vertikal + wordmark “UNESA Find & Return” |
| Tagline hero | “Barang boleh hilang. Harapan jangan.” |
| Nada visual | Formal-friendly, bersih, terpercaya, tidak ramai |
| Warna utama | Biru `#1E4FA3` di atas navy `#122C52` dan latar abu terang `#F5F7FA` |
| Aksen | Kuning `#F5B50A` (highlight/badge penting saja) |
| Bahasa ikon | Line icon (Lucide), stroke 1.9–2.2, ukuran 14–24px |
| Bentuk | Sudut membulat: kartu `16px`, input/tombol `12px`, badge `6px` |
| Feedback | Selalu beri umpan balik: toast, alert inline, badge status, tombol disabled + spinner |

### Prinsip UX yang dipakai

1. **Privasi sejak awal** — kontak pribadi disamarkan (`08••-••••-•123`), jawaban verifikasi tidak pernah tampil publik.
2. **Satu alur jelas** — laporan → moderasi → tayang → klaim → verifikasi security → serah terima.
3. **Status selalu terlihat** — badge status konsisten (warna & istilah sama di seluruh layar).
4. **Mobile-first & tanpa overflow** — diuji pada lebar 360/390px; target sentuh nyaman; bottom nav di mobile.
5. **Bahasa manusiawi** — pesan error spesifik, bukan “terjadi kesalahan” generik.

---

## 2. Design Tokens

### 2.1 Warna

Token didefinisikan di `tailwind.config.ts` dan `app/globals.css`.

| Token | Hex | Peran | Contoh penggunaan |
|---|---|---|---|
| `primary` | `#1E4FA3` | Warna aksi utama / brand | Tombol utama, link, icon aktif, tab aktif |
| `primary` hover | `#17417F` | Hover tombol primary | `hover:bg-[#17417f]` |
| `navy` | `#122C52` | Teks judul, sidebar staff, hero | Heading, background hero, sidebar |
| `navy` card staff | `#1B407A` | Kartu tip di sidebar staff | `bg-[#1b407a]` |
| `ink` | `#1F2937` | Teks isi | Paragraf, input value |
| `muted` | `#64748B` | Teks sekunder | Deskripsi, caption, placeholder |
| `line` | `#DFE5ED` | Border & divider | Border kartu, input, tabel |
| `blueLight` | `#EAF1FC` | Latar informasi / hover lembut | Alert biru, tombol soft, tab aktif |
| `bg` | `#F5F7FA` | Latar halaman & panel | Body, panel info, kartu kosong |
| `accent` | `#F5B50A` | Aksen kuning UNESA | Highlight hero, ikon di area navy |
| `amber` | `#8A5B00` | Teks warning | Badge/pesan menunggu |
| `amberLight` | `#FFF5D6` | Latar warning | Alert peringatan, badge menunggu |
| `green` | `#18734E` | Sukses / selesai | Klaim disetujui, barang diserahkan |
| `greenLight` | `#EAF7EF` | Latar sukses | Alert sukses, badge tayang |
| `red` | `#B83336` | Error / bahaya | Pesan error, tombol tolak |
| `redLight` | `#FFF0F0` | Latar error | Alert error, warning ketidakcocokan |
| `#EEF3FB` | `#EEF3FB` | Latar section lembut | Section “Kembali dalam 3 langkah” di beranda |
| `#8CA3C4` | `#8CA3C4` | Ikon fallback gambar | Placeholder foto barang |

Aturan pakai warna:
- Jangan memakai merah untuk dekorasi; merah hanya error/destruktif/penolakan.
- Hijau hanya untuk status selesai/sukses (disetujui, diserahkan, tayang).
- Kuning/amber untuk status menunggu verifikasi/moderasi atau peringatan.
- Biru untuk informasi, aksi, dan status aktif.
- Abu (`muted`, `bg`) untuk informasi sekunder.

### 2.2 Tipografi

Font utama: **Inter** (`var(--font-inter)`), fallback `system-ui, -apple-system, sans-serif`.
Base body: `16px`, `line-height: 1.45`, warna `--text: #1f2937`.

| Peran | Ukuran | Weight | Contoh |
|---|---|---|---|
| Hero display | `32px` mobile → `42px` sm → `46px` lg, leading `1.12` | 700 | Judul hero beranda |
| Page title | `26px` mobile → `28–32px` desktop, leading tight | 700 | “Katalog barang”, “Rekapitulasi & ekspor” |
| Section title | `20–24px` | 700 | “Temuan terbaru di kampus” |
| Card / modal title | `15–20px` | 700 | Judul item card `15–16px`, modal `20px` |
| Body utama | `13–15px` | 400–500 | Deskripsi, isi kartu |
| Body kecil / caption | `11–12px` | 400–600 | Meta, tanggal, helper text |
| Micro label | `9–10px` | 600–700 | Label sidebar, badge kecil |
| Label form | `13px` | 600 | `.label` |
| Eyebrow | `11px`, uppercase, tracking `0.12em` | 600 | `.eyebrow` |
| Label staff | `10px`, uppercase, tracking `0.14em` | 700 | “RUANG ADMIN” di sidebar |

Aturan:
- Heading selalu `font-bold` dan warna `navy` (kecuali di area gelap → putih).
- Teks panjang memakai `leading-relaxed`.
- `line-clamp-1` / `truncate` untuk judul kartu dan baris tabel agar tidak merusak layout.
- Hindari teks di bawah `11px` untuk konten penting; `9–10px` hanya metadata.

### 2.3 Spacing & Layout

| Token / Pola | Nilai |
|---|---|
| Container halaman | `container-page`: `max-width 1200px`, `px-4 sm:px-6 lg:px-8` |
| Padding halaman atas | `pt-5 sm:pt-7` (detail `pt-4 sm:pt-6`) |
| Header situs | tinggi `64px` (`h-16`), sticky top, `z-30` |
| Sidebar staff | lebar `232px` desktop, drawer mobile `270px` |
| Topbar staff | tinggi `56px` (`h-14`) |
| Bottom nav mobile | tinggi `64px` (`h-16`) + `safe-area-inset-bottom`, `z-40` |
| Grid kartu katalog | `grid-cols-2` mobile → `lg:grid-cols-4`, gap `12px` mobile / `16px` desktop |
| Grid form filter admin | `sm:grid-cols-2 lg:grid-cols-4`, gap `12px` |
| Grid hero | 1 kolom → `lg:grid-cols-[1.05fr_0.95fr]` |
| Grid detail barang | 1 kolom → `lg:grid-cols-[1.05fr_0.95fr]`, gap `20px` |
| Jarak antar section | `mt-4` / `mt-7` / `mt-8` |
| Padding kartu | `p-3.5` (item card) / `p-4` (kartu detail) / `p-5–6` (modal) |
| Lebar form auth | `max-w-[440px]` |
| Lebar modal | `max-w-lg` (`512px`) |

Breakpoint Tailwind yang dipakai: `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`.

### 2.4 Radius, Border, Shadow

| Elemen | Radius | Border | Shadow |
|---|---|---|---|
| Kartu / panel (`card`, `rounded-2xl`) | `16px` | `1px solid line` | `shadow-card` saat hover |
| Input, textarea, select, tombol md/lg | `12px` (`rounded-xl`) | `1px solid line` | ring fokus |
| Tombol sm, pagination, badge item | `8px` (`rounded-lg`) | opsional | — |
| Badge | `6px` (`rounded-md`) | — | — |
| Modal desktop | `16px` | — | `shadow-float` |
| Modal mobile (bottom sheet) | `16px` atas (`rounded-t-2xl`) | — | `shadow-float` |
| Pill / chip | `9999px` (`rounded-full`) | — | — |

Shadow token:
- `shadow-card`: `0 2px 10px rgba(18, 44, 82, 0.06)`
- `shadow-float`: `0 16px 40px rgba(18, 44, 82, 0.16)`

### 2.5 Motion

| Animasi | Detail | Penggunaan |
|---|---|---|
| `animate-fade-up` | keyframe `fade-up`: opacity 0→1, translateY 8px→0, `0.3s ease both` | Masuk halaman, modal, toast |
| `animate-pulse-soft` | opacity 1 → 0.55 → 1, `1.8s ease-in-out infinite` | Placeholder/status loading halus |
| `animate-spin` | spin 1s linear | Loader tombol |
| Hover item card | `hover:-translate-y-0.5`, border `primary/30`, `shadow-card` | Kartu katalog |
| Hover gambar item | `scale-[1.03]` dalam `duration-300` | Gambar di item card |
| Transisi umum | `transition-colors` / `transition-all` 150ms | Tombol, link, input |

Hormati preferensi pengguna: animasi hanya dekoratif dan tidak mengunci konten.

### 2.6 Z-Index

| Layer | Nilai |
|---|---|
| Header situs / topbar staff | `z-30` |
| Bottom nav mobile | `z-40` |
| Drawer menu staff mobile | `z-50` |
| Modal / overlay | `z-[90]` (portal ke `document.body`) |
| Toast | `z-[100]` |

### 2.7 Token CSS & Tailwind (siap pakai)

```css
:root {
  --primary: #1e4fa3;
  --navy: #122c52;
  --accent: #f5b50a;
  --bg: #f5f7fa;
  --text: #1f2937;
  --muted: #64748b;
  --border: #dfe5ed;
  --blue-light: #eaf1fc;
  --green: #18734e;
  --green-light: #eaf7ef;
  --amber: #8a5b00;
  --amber-light: #fff5d6;
  --red: #b83336;
  --red-light: #fff0f0;
}
```

```ts
// tailwind.config.ts (ringkas)
colors: {
  primary: "#1E4FA3",
  navy: "#122C52",
  ink: "#1F2937",
  muted: "#64748B",
  line: "#DFE5ED",
  blueLight: "#EAF1FC",
  bg: "#F5F7FA",
  accent: "#F5B50A",
  amber: "#8A5B00",
  amberLight: "#FFF5D6",
  green: "#18734E",
  greenLight: "#EAF7EF",
  red: "#B83336",
  redLight: "#FFF0F0",
},
fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
boxShadow: {
  card: "0 2px 10px rgba(18, 44, 82, 0.06)",
  float: "0 16px 40px rgba(18, 44, 82, 0.16)",
},
maxWidth: { desktop: "1200px" },
```

---

## 3. Komponen Dasar

### 3.1 Button (`components/ui/button.tsx`)

| Variant | Gaya | Penggunaan |
|---|---|---|
| `primary` | `bg-primary text-white hover:bg-[#17417f]` | Aksi utama (Cari, Simpan, Kirim, Setujui) |
| `secondary` | `bg-navy text-white hover:bg-[#0d2342]` | Aksi alternatif gelap |
| `soft` | `bg-blueLight text-primary hover:bg-[#dbe8fa]` | Aksi sekunder (Batal, Lihat, Reset) |
| `ghost` | transparan, teks primary, hover biru muda | Aksi tersier |
| `danger` | `bg-red text-white hover:bg-[#9c2b2e]` | Tolak / hapus |
| `outline` | putih, border line, teks navy | Aksi netral di latar terang |

| Size | Tinggi | Padding | Teks | Radius |
|---|---|---|---|---|
| `sm` | `36px` (`h-9`) | `px-3` | `13px` | `8px` |
| `md` | `44px` (`h-11`) | `px-4` | `14px` | `12px` |
| `lg` | `48px` (`h-12`) | `px-5` | `15px` | `12px` |
| `icon` | `40x40` | — | ikon | `12px` |

State: normal, hover (warna lebih gelap/terang), active, focus-visible (outline primary 2px offset 2), disabled (`opacity`/warna redup, `cursor-not-allowed`), loading (ikon `Loader2` berputar + teks tetap).

### 3.2 Badge & StatusBadge (`components/ui/badge.tsx`)

Ukuran: `px-2 py-1`, teks `11px` semibold, radius `6px`, ikon opsional `gap-1`.

| Tone | Warna | Kapan |
|---|---|---|
| `blue` | `blueLight` / `primary` | Info, `stored` |
| `green` | `greenLight` / `green` | Sukses, `published`, `approved`, `returned` |
| `amber` | `amberLight` / `amber` | Menunggu, `pending`, `claimed`, laporan hilang |
| `red` | `redLight` / `red` | Gagal, `rejected` |
| `navy` | `navy` / putih | Role admin, penanda kuat |
| `muted` | `bg` / `muted` | Netral, `with_finder`, `archived`, `cancelled` |
| `yellow` | `accent` / `navy` | Highlight khusus |

Pemetaan status bawaan (`StatusBadge`):

| Domain | Status | Tone | Label |
|---|---|---|---|
| Barang temuan | `with_finder` | muted | Dengan penemu |
| | `stored` | blue | Disimpan |
| | `claimed` | amber | Diklaim |
| | `returned` | green | Diserahkan |
| | `archived` | muted | Diarsipkan |
| Moderasi | `pending` | amber | Menunggu moderasi |
| | `published` | green | Tayang |
| | `rejected` | red | Ditolak |
| Klaim | `pending` | amber | Menunggu verifikasi |
| | `approved` | green | Klaim disetujui |
| | `rejected` | red | Klaim ditolak |
| | `cancelled` | muted | Dibatalkan |
| Laporan hilang | badge tetap | amber | Hilang / Laporan kehilangan |

### 3.3 Form Control (`components/ui/form.tsx` + `globals.css`)

| Komponen | Gaya |
|---|---|
| `Field` | Label `.label` (`13px`, semibold, navy), tanda `*` merah, helper `12px muted`, error `12px red` |
| `Input` | `.input-base`: tinggi `48px` (`h-12`), `rounded-xl`, border `line`, `px-4`, teks `15px`, `focus:border-primary`, ring `4px primary/10` |
| `Textarea` | `.textarea-base`: `px-4 py-3`, `rounded-xl`, `min-h-28`, `resize-y` |
| `Select` | `.select-base`: sama seperti input + `pr-10`, chevron Lucide di kanan (`right-3.5`) |
| `Checkbox` | kotak `16px` (`h-4 w-4`), `accent-primary`, label sejajar `13px` |
| Input tanggal di katalog | `select-base h-11 px-3 text-[13px] lg:w-[168px]` (lebar cukup agar tahun tidak tertindih ikon) |
| Input tanggal di rekap | `select-base h-10 px-2 text-[12px]`, `max` = hari ini |

State: default, hover, focus (border primary + ring biru lembut), disabled (`bg-bg`, teks muted), error (border/pesan merah dari `Field`).

### 3.4 Alert (`components/ui/feedback.tsx`)

Kotak `rounded-xl border px-4 py-3 text-[13px] leading-relaxed`.

| Tone | Border | Latar | Teks |
|---|---|---|---|
| `blue` | `#cfe0f7` | `blueLight` | `#1e4fa3` |
| `amber` | `#f5e1a6` | `amberLight` | `amber` |
| `green` | `#c8e9d8` | `greenLight` | `green` |
| `red` | `#f2c9c9` | `redLight` | `red` |

Dipakai untuk pesan validasi filter, info privat, hasil keputusan, dan peringatan ketidakcocokan klaim.

### 3.5 Modal (`components/ui/modal.tsx`)

- Dirender lewat **React portal** ke `document.body` agar tidak terpotong oleh wrapper ber-transform (`animate-fade-up`).
- Overlay: `fixed inset-0 z-[90]`, latar `navy/45` + `backdrop-blur-[2px]`.
- Posisi: bottom sheet di mobile (`items-end`, `rounded-t-2xl`), center di desktop (`sm:items-center`, `sm:rounded-2xl`, padding `24px`).
- Panel: `max-w-lg`, `p-5 sm:p-6`, `shadow-float`, `animate-fade-up`, `max-h-[calc(100dvh-0.5rem)] sm:max-h-[calc(100dvh-3rem)]`, `overflow-y-auto`.
- Header: judul `20px` bold navy, deskripsi `14px muted`, tombol tutup `X` (`aria-label="Tutup"`).
- Perilaku: klik `Escape` menutup, body scroll dikunci saat terbuka, atribut `role="dialog"`, `aria-modal="true"`, `aria-label={title}`.
- Dipakai untuk: modal ekspor rekap (PDF/CSV/Excel), keputusan klaim, tolak laporan, dll.

### 3.6 Toast (`components/ui/toast.tsx`)

- Provider global di `app/layout.tsx`.
- Posisi: `fixed bottom-24` di mobile (di atas bottom nav), `sm:bottom-6` di desktop, tengah horizontal, `z-[100]`.
- Kartu: `max-w-md`, putih, border sesuai tone (`green/30`, `red/30`, `primary/30`), `shadow-float`, `animate-fade-up`.
- Tipe: `success` (CheckCircle hijau), `error` (AlertTriangle merah), `info` (Info biru).
- Auto-dismiss `4200ms`, bisa ditutup manual (`aria-label="Tutup notifikasi"`), `role="status"`.

### 3.7 Card & Surface

| Kelas / komponen | Gaya |
|---|---|
| `.card` | `rounded-2xl border border-line bg-white` |
| `.surface` | `rounded-2xl bg-white p-5 shadow-card` |
| Kartu detail | `rounded-2xl border border-line bg-white p-4` |
| `ItemCard` | Kartu link katalog: gambar `aspect-[4/3]`, badge status di kiri atas, judul `line-clamp-1`, lokasi & tanggal; hover lift + border primary/30 + shadow-card; gambar zoom `1.03` |
| `CompactReportRow` | Baris ringkas: thumbnail `48px`, judul + kode, badge status |
| Kartu info privat | Latar `blueLight` / `bg`, ikon Lucide, teks `11–12px` |
| Kartu kosong (`EmptyState`) | Border dashed, ikon dalam kotak `blueLight` `56px`, judul `18px`, deskripsi `14px`, aksi opsional |

### 3.8 Timeline

| Komponen | Tahap | Warna |
|---|---|---|
| `ItemTimeline` | Disimpan → Diklaim → Diserahkan | Selesai hijau (`green`), aktif biru (`primary`), belum `line`; versi `compact` untuk halaman verifikasi |
| `ClaimTimeline` (Riwayat) | Barang disimpan → Klaim diajukan → Klaim diverifikasi → Barang diserahkan | Selesai hijau, aktif/amber untuk menunggu, merah untuk ditolak, abu untuk belum |

### 3.9 Navigasi

| Komponen | Detail |
|---|---|
| `SiteHeader` | Sticky `h-16`, logo kiri, `DesktopNav` tengah, kanan: bell notifikasi (`BellLink`), shortcut riwayat (ikon jam, desktop, user login), chip profil, tombol “Ruang kerja” untuk staff |
| `DesktopNav` | Link: Beranda, Katalog, Cara kerja; aktif `bg-blueLight text-primary`, nonaktif `text-navy hover:bg-bg`, radius `8px`, padding `px-3 py-2` |
| `MobileNav` | Fixed bottom 5 item: Beranda, Katalog, **Lapor** (tombol bulat accent), Riwayat, Akun; item aktif biru; tinggi ikon `20px`; label `10px` |
| `StaffShell` | Sidebar navy `232px` (desktop) + topbar putih `56px`; menu admin/security dengan ikon; kartu tip di bawah; drawer mobile `270px` dengan overlay `navy/50` |
| `PageHeader` | Judul + deskripsi + area aksi/badge di kanan; `flex-wrap` |
| `Breadcrumb` | Teks `12px`, item aktif `navy`, link `hover:text-primary`, pemisah `/` |
| `Pagination` | Tombol Sebelumnya/Berikutnya + nomor halaman; halaman aktif `bg-blueLight text-primary`; tombol disabled `opacity-40 pointer-events-none` |

### 3.10 Logo & Gambar

- `Logo`: lambang UNESA (`h-11`, compact `h-9`), divider vertikal `1px`, wordmark `15–16px` bold navy; varian `light` untuk latar navy (teks putih, divider `white/20`).
- `ItemImage`: `<img>` dengan lazy loading (kecuali `priority`), `object-cover`; fallback gradien `#eaf1fc → #f5f7fa → #dfe5ed` + ikon `ImageOff` abu-biru.

### 3.11 Auth Layout

- Desktop: split 2 kolom `lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)]` — kiri foto hero + badge “Satu akun kampus untuk semua” + kartu kutipan `navy/85`; kanan panel putih dengan form `max-w-[440px]`.
- Mobile: gambar hero `190px`, panel putih overlap `-mt-6 rounded-t-3xl`, tombol “Beranda” pill.
- Form login/daftar: input email/password, tombol Google (GIS) + email kampus, error/success Alert inline, info keamanan 3 kolom di desktop.
- Pesan error auth penting:
  - Domain salah: `Gunakan email resmi UNESA untuk masuk ke UNESA Find & Return.`
  - Belum terdaftar: `Email UNESA belum terdaftar. Silakan daftar akun terlebih dahulu untuk melanjutkan.`
  - Email sudah ada: `Email ini sudah terdaftar. Silakan login menggunakan akun Anda.`
  - Password salah: `Email atau kata sandi salah. Periksa kembali lalu coba lagi.`
  - Rentang tanggal rekap: `Rentang tanggal tidak valid.`

---

## 4. Pola Halaman & Template

| Halaman | Pola utama |
|---|---|
| Beranda | Hero navy + search bar + CTA (Lapor hilang, Lapor temuan, Riwayat aktivitas) + 3 statistik; grid temuan terbaru 2→4 kolom; section 3 langkah; 3 kartu statistik |
| Katalog | Header halaman + tombol “Lapor barang” sesuai tab (temuan → `/lapor/temuan`, hilang → `/lapor/hilang`); form filter (search + kategori, lokasi, status, tanggal, kampus); chip filter aktif + “Hapus semua filter”; tab temuan/hilang; grid `ItemCard`; empty state |
| Detail barang | 2 kolom: foto + info privasi di kiri; badge status, judul, deskripsi, kartu metadata, timeline, kontak penemu (found), kartu aksi klaim (found) / kartu “Menemukan barang ini?” + tombol lapor temuan (lost) di kanan |
| Form lapor (wizard) | 3 langkah (Barang → Lokasi → Tinjau), input terkontrol, upload foto dengan preview, checkbox pernyataan, tombol lanjut/kirim |
| Klaim | Form jawaban ciri khusus + upload bukti + catatan; ringkasan barang; peringatan klaim palsu; tombol kirim |
| Riwayat aktivitas | Tab “Laporan saya” dan “Klaim saya”; kartu laporan dengan badge moderasi + tombol lihat/rekomendasi/perbaiki; kartu klaim dengan timeline + status |
| Detail lost/found | Hilang: badge amber “Laporan kehilangan”, tidak ada `item_status`; temuan: `StatusBadge` + `ItemTimeline` + kotak kontak |
| Rekapitulasi admin | Form filter grid 4 kolom; tombol ekspor (PDF, CSV, Excel); 4 kartu statistik; tabel pratinjau; pagination; validasi rentang tanggal (kosong/terbalik/masa depan → error) |
| Cetak rekap | Halaman putih `max-w-4xl`, judul + periode, 3 kartu ringkasan, tabel 7 kolom, tombol cetak (`.no-print` disembunyikan saat print) |
| Staff dashboard | `StaffShell` navy; kartu statistik; antrean klaim; tabel/daftar; aksi cepat |
| Verifikasi klaim | Grid 2 kolom data penemu vs pengklaim; penilaian otomatis jawaban & bukti (hijau/kuning/merah); modal keputusan setujui/tolak |
| Login/Daftar | Split layout auth; form controlled; pesan error/sukses; Google GIS option (jika aktif) |

---

## 5. Ikonografi

- Library: `lucide-react`.
- Ukuran umum: `h-3.5 w-3.5` (inline kecil), `h-4 w-4` (tombol/input), `h-5 w-5` (navigasi), `h-6 w-6` (empty state), `h-8 w-8` (fallback image).
- Stroke: default `2`, nav aktif `2.2–2.4`, nonaktif `1.9`.
- Ikon status/aksi yang konsisten:
  - Keamanan: `ShieldCheck`, `LockKeyhole`
  - Waktu/riwayat: `Clock3`, `CalendarDays`
  - Barang: `Store`, `MapPin`, `PackageCheck`, `Inbox`
  - Aksi: `Plus`, `Search`, `SlidersHorizontal`, `Download`, `Printer`, `FileText`, `FileSpreadsheet`
  - Status: `CheckCircle2`, `XCircle`, `AlertTriangle`, `Loader2`

---

## 6. Copywriting & Mikroteks

### 6.1 Gaya bahasa
- Gunakan bahasa Indonesia baku namun hangat; sapa pengguna dengan “kamu” pada konten aplikasi, “Anda” pada pesan sistem formal (mis. error login).
- Hindari istilah teknis di UI (gunakan “Masuk”, bukan “Autentikasi”).
- Jelaskan manfaat & langkah berikutnya pada setiap state kosong/error.

### 6.2 Label status baku

| Kode | Label UI |
|---|---|
| `mahasiswa` / `dosen` / `staf` / `security` / `admin` | Mahasiswa / Dosen / Staf / Security / Admin |
| `pending` (moderasi) | Menunggu moderasi |
| `published` | Tayang |
| `rejected` | Ditolak |
| `with_finder` | Dengan penemu |
| `stored` | Disimpan |
| `claimed` | Diklaim |
| `returned` | Diserahkan |
| `archived` | Diarsipkan |
| `pending` (klaim) | Menunggu verifikasi |
| `approved` | Klaim disetujui |
| `rejected` (klaim) | Klaim ditolak |
| `cancelled` | Dibatalkan |

### 6.3 Pola pesan penting
- Sukses register → diarahkan ke `/login` dengan pesan: “Akun berhasil dibuat. Silakan masuk menggunakan email dan kata sandi Anda.”
- Detail barang hilang: “Menemukan barang ini? … Laporkan sebagai temuan atau serahkan ke Pos Security Ketintang …”
- Privasi: “Kontak pribadi selalu tersamarkan. Nomor penemu hanya terbuka setelah klaim disetujui security, sesuai izin penemu.”
- Klaim tidak cocok: “Jawaban atau bukti pengklaim belum cocok dengan data penemu. Pertimbangkan menolak atau meminta bukti tambahan sebelum menyetujui.”
- Ekspor: “Ekspor mengikuti filter aktif. Data kontak & jawaban verifikasi tidak disertakan. Setiap ekspor tercatat di audit.”

---

## 7. Aksesibilitas & Responsif

- **Fokus keyboard**: `:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }` global; jangan hilangkan outline tanpa pengganti.
- **ARIA**: modal `role="dialog" aria-modal="true" aria-label`; tombol ikon punya `aria-label` (mis. “Notifikasi”, “Riwayat aktivitas”, “Tutup”); toast `role="status"`; tombol close toast berlabel.
- **Target sentuh**: tombol utama minimal `40–48px`; nav mobile item `h-16`; checkbox dalam label penuh.
- **Kontras**: teks utama `ink`/`navy` di atas putih/bg; hindari teks putih di atas `accent` (gunakan `navy`).
- **Responsif**: uji minimal 360px & 390px tanpa overflow horizontal; grid turun kolom; tabel lebar dibungkus scroll/overflow; modal bottom-sheet di mobile; bottom nav memperhitungkan safe area iOS.
- **Print**: `@media print { body { background: white; } .no-print { display: none !important; } .print-only { display: block !important; } }`. Tombol cetak & elemen non-dokumen memakai `.no-print`.
- **Reduced motion** (disarankan): tambahkan `@media (prefers-reduced-motion: reduce)` untuk mematikan `animate-fade-up`/`animate-pulse-soft`.
- **Bahasa**: `<html lang="id">`, font Inter `display: swap`.

---

## 8. Class Utility Proyek (`app/globals.css`)

| Class | Isi |
|---|---|
| `.container-page` | `mx-auto w-full max-w-desktop px-4 sm:px-6 lg:px-8` |
| `.card` | `rounded-2xl border border-line bg-white` |
| `.surface` | `rounded-2xl bg-white p-5 shadow-card` |
| `.label` | `mb-1.5 block text-[13px] font-semibold text-navy` |
| `.hint` | `text-[13px] leading-relaxed text-muted` |
| `.input-base` | `h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] ... focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:bg-bg disabled:text-muted` |
| `.textarea-base` | `w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] ... focus:border-primary focus:ring-4 focus:ring-primary/10` |
| `.select-base` | `h-12 w-full appearance-none rounded-xl border border-line bg-white px-4 pr-10 text-[15px] ... focus:border-primary focus:ring-4 focus:ring-primary/10` |
| `.link` | `font-semibold text-primary underline-offset-4 hover:underline` |
| `.section-title` | `text-[22px] font-bold leading-tight text-navy` |
| `.eyebrow` | `text-[11px] font-semibold uppercase tracking-[0.12em] text-muted` |
| `.scrollbar-thin` | scrollbar `6px`, thumb `#cbd5e1`, radius penuh |
| `.animate-fade-up` | animasi masuk `fade-up` 0.3s |
| `.animate-pulse-soft` | pulse opacity 1.8s |
| `.no-print` / `.print-only` | kontrol tampilan cetak |

---

## 9. Inventaris File Referensi

| Area | File |
|---|---|
| Token & utilitas CSS | `app/globals.css`, `tailwind.config.ts` |
| Font & metadata | `app/layout.tsx` |
| Button | `components/ui/button.tsx` |
| Badge & status | `components/ui/badge.tsx`, `lib/constants.ts` |
| Form | `components/ui/form.tsx` |
| Modal | `components/ui/modal.tsx` |
| Toast | `components/ui/toast.tsx` |
| Alert & empty state | `components/ui/feedback.tsx` |
| Navigasi & pagination | `components/ui/navigation.tsx` |
| Logo | `components/brand/logo.tsx` |
| Gambar barang | `components/ui/item-image.tsx` |
| Header/footer situs | `app/(site)/layout.tsx`, `components/site/site-header.tsx`, `components/site/desktop-nav.tsx`, `components/site/mobile-nav.tsx` |
| Kartu katalog | `components/site/item-card.tsx`, `components/catalog/catalog-filters.tsx` |
| Timeline | `components/site/item-timeline.tsx` |
| Staff shell | `components/staff/staff-shell.tsx` |
| Auth layout | `app/(auth)/login/page.tsx`, `app/(auth)/daftar/page.tsx`, `components/auth/login-form.tsx`, `components/auth/register-form.tsx` |
| Halaman utama | `app/(site)/page.tsx`, `app/(site)/katalog/page.tsx`, `app/(site)/katalog/[id]/page.tsx`, `app/(site)/riwayat/page.tsx` |
| Halaman admin/security | `app/admin/rekap/page.tsx`, `app/admin/rekap/print/page.tsx`, `app/security/klaim/[id]/page.tsx` |

---

## 10. Ringkasan untuk Figma / Design Tool

Saat membuat library di Figma/FigJam, gunakan struktur berikut:

1. **Foundation**: Colors (14 token + hover), Typography (9 gaya), Spacing scale 4/8/12/16/20/24/28/32/40, Radius (6/8/12/16/full), Effects (`card`, `float`).
2. **Icons**: set Lucide 16/20/24px.
3. **Components**:
   - Button (6 variants × 4 sizes × default/hover/disabled/loading)
   - Input, Select, Textarea, Checkbox, Field (default/focus/error/disabled)
   - Badge (7 tones) + StatusBadge (semua status domain)
   - Alert (4 tones), Toast (3 tones), Modal (desktop & mobile bottom sheet)
   - Card (default, item card, stat card, empty state)
   - Navigation (header desktop, bottom nav mobile, staff sidebar, breadcrumb, pagination, tabs)
   - Timeline (item & claim)
4. **Templates**: Beranda, Katalog, Detail barang, Form lapor, Klaim, Riwayat, Login/Daftar, Admin Rekap, Cetak Rekap, Security Dashboard, Verifikasi Klaim.
5. **Prototype states**: empty, loading, error, sukses, tanpa login vs login (mahasiswa/security/admin).
