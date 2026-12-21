# User Journey Diagram — UNESA Find & Return

Dokumen ini memetakan perjalanan pengguna (user journey) setiap aktor di aplikasi **UNESA Find & Return**: mahasiswa/pelapor, penemu, pemilik yang mengklaim, security, admin, dan pengunjung. Diagram memakai sintaks **Mermaid** (`journey` dan `flowchart`) sehingga bisa dirender di GitHub, Notion, Mermaid Live Editor, atau Obsidian.

Skor emosi pada diagram `journey` memakai skala **1–5** (1 = frustrasi, 3 = netral, 5 = puas).

---

## 1. Ringkasan Journey Map

| Persona | Tujuan utama | Titik masuk | Titik keluar | Emosi kunci |
|---|---|---|---|---|
| Pengunjung (tamu) | Mencari informasi barang hilang/temuan | Beranda / tautan katalog | Login untuk klaim/lapor | Ingin cepat menemukan informasi |
| Mahasiswa/Pelapor | Melaporkan barang hilang & memantau status | Beranda, detail lost, riwayat | Laporan tayang & mendapat rekomendasi | Cemas → lega saat ada kecocokan |
| Penemu | Melaporkan barang yang ditemukan | Beranda, detail lost “Menemukan barang ini?” | Laporan temuan tayang / disimpan | Ingin membantu dengan mudah |
| Pemilik/Pengklaim | Membuktikan kepemilikan & mengambil barang | Katalog → detail temuan | Klaim disetujui → serah terima | Berharap → puas setelah barang kembali |
| Security | Memverifikasi klaim & mencatat serah terima | Dasbor security | Barang diserahkan | Harus teliti & adil |
| Admin | Memoderasi laporan, rekap, audit | Ruang admin | Laporan tayang / laporan ekspor | Ingin tertib & terdokumentasi |

---

## 2. Journey Diagram (Mermaid `journey`)

### 2.1 Mahasiswa melaporkan barang hilang

```mermaid
journey
  title Mahasiswa melaporkan barang hilang
  section Menemukan masalah
    Barang hilang di kampus: 1: Mahasiswa
    Membuka beranda UNESA Find & Return: 3: Mahasiswa
    Mencari di katalog untuk memastikan belum ditemukan: 3: Mahasiswa
  section Melapor
    Klik Lapor hilang: 4: Mahasiswa
    Isi langkah 1 Barang (foto, kategori, deskripsi): 3: Mahasiswa
    Isi langkah 2 Lokasi & waktu: 3: Mahasiswa
    Isi langkah 3 Tinjau, ciri khusus & kontak: 3: Mahasiswa
    Kirim laporan: 4: Mahasiswa
  section Menunggu & memantau
    Laporan berstatus Menunggu moderasi: 2: Mahasiswa
    Membuka Riwayat aktivitas dari beranda: 4: Mahasiswa
    Laporan disetujui dan tayang: 5: Mahasiswa
    Melihat rekomendasi kecocokan: 5: Mahasiswa
```

**Peluang perbaikan:** tampilkan estimasi moderasi, tombol “Riwayat aktivitas” di beranda, dan notifikasi kecocokan dengan deep link ke halaman rekomendasi.

### 2.2 Penemu melaporkan barang temuan

```mermaid
journey
  title Penemu melaporkan barang temuan
  section Menemukan barang
    Menemukan barang di kampus: 3: Penemu
    Membuka katalog atau detail barang hilang: 3: Penemu
    Melihat keterangan Menemukan barang ini: 4: Penemu
  section Melaporkan
    Klik Laporkan sebagai temuan: 4: Penemu
    Unggah foto & isi data barang: 3: Penemu
    Pilih diserahkan ke pos atau masih di penemu: 3: Penemu
    Kirim laporan: 4: Penemu
  section Tindak lanjut
    Menunggu moderasi admin: 2: Penemu
    Laporan tayang di katalog: 5: Penemu
    Menerima notifikasi jika ada laporan hilang cocok: 4: Penemu
```

**Peluang perbaikan:** prefill lokasi/judul dari laporan hilang yang sedang dibuka (opsional), serta penjelasan kapan barang harus diserahkan ke Pos Security.

### 2.3 Pemilik mengklaim barang temuan

```mermaid
journey
  title Pemilik mengklaim barang temuan
  section Menemukan barang
    Melihat notifikasi kecocokan atau mencari di katalog: 4: Pemilik
    Membuka detail barang temuan: 4: Pemilik
    Membaca status & penyimpanan barang: 3: Pemilik
  section Mengajukan klaim
    Klik Ini barang saya: 4: Pemilik
    Login akun kampus bila belum masuk: 3: Pemilik
    Menjawab ciri khusus & mengunggah bukti kepemilikan: 2: Pemilik
    Mengirim pengajuan klaim: 3: Pemilik
  section Menunggu verifikasi
    Status Menunggu verifikasi di Riwayat aktivitas: 2: Pemilik
    Security memeriksa jawaban & bukti: 3: Pemilik
    Klaim disetujui & kontak penemu terbuka: 5: Pemilik
  section Pengambilan
    Datang ke Pos Security dengan KTM/KTP asli: 4: Pemilik
    Petugas mencatat serah terima: 5: Pemilik
    Barang kembali ke pemilik: 5: Pemilik
```

**Peluang perbaikan:** tampilkan checklist bukti yang dibutuhkan sebelum upload; tampilkan estimasi waktu verifikasi; status klaim bisa dipantau dari tombol Riwayat aktivitas.

### 2.4 Security memproses temuan & verifikasi klaim

```mermaid
journey
  title Security memproses barang dan klaim
  section Menerima barang
    Login ke ruang security: 3: Security
    Input temuan cepat atau terima barang dari penemu: 3: Security
    Tentukan lokasi rak penyimpanan: 4: Security
  section Verifikasi klaim
    Membuka antrean verifikasi klaim: 3: Security
    Membandingkan jawaban acuan dengan jawaban pengklaim: 2: Security
    Memeriksa penilaian otomatis ciri khusus & bukti: 4: Security
    Membuka bukti privat lewat signed URL: 3: Security
    Menolak dengan alasan atau menyetujui klaim: 4: Security
  section Serah terima
    Mencatat serah terima di inventaris: 4: Security
    Barang berstatus Diserahkan: 5: Security
    Audit log tercatat otomatis: 5: Security
```

**Peluang perbaikan:** penilaian otomatis (skor jawaban + dHash bukti) mengurangi false positive; template alasan penolakan mempercepat keputusan.

### 2.5 Admin memoderasi & mengekspor rekap

```mermaid
journey
  title Admin memoderasi laporan dan membuat rekap
  section Moderasi
    Login ke ruang admin: 3: Admin
    Membuka antrean laporan Menunggu moderasi: 3: Admin
    Memeriksa detail laporan & foto: 3: Admin
    Menyetujui laporan atau menolak dengan alasan: 4: Admin
    Sistem menghitung rekomendasi kecocokan otomatis: 5: Admin
  section Rekapitulasi
    Membuka Rekapitulasi & ekspor: 4: Admin
    Mengatur filter periode, jenis, kategori, status: 3: Admin
    Melihat pratinjau data & statistik: 4: Admin
    Ekspor PDF, CSV, atau Excel: 4: Admin
    Filter tidak valid ditolak dengan pesan jelas: 5: Admin
  section Audit
    Membuka Log audit: 3: Admin
    Memfilter aktivitas berdasarkan tanggal/aksi: 4: Admin
```

**Peluang perbaikan:** validasi rentang tanggal real-time, pembatasan tanggal masa depan, dan modal ekspor yang responsif.

### 2.6 Pengunjung (tamu) mencari barang

```mermaid
journey
  title Pengunjung mencari informasi barang
  section Eksplorasi
    Membuka beranda: 4: Pengunjung
    Membaca ringkasan layanan & statistik: 4: Pengunjung
    Membuka katalog barang: 4: Pengunjung
  section Pencarian
    Memakai pencarian kata kunci: 3: Pengunjung
    Memfilter kategori lokasi status tanggal: 3: Pengunjung
    Melihat detail barang: 4: Pengunjung
  section Tindak lanjut
    Melihat kontak yang disamarkan: 3: Pengunjung
    Diarahkan login untuk klaim atau lapor: 3: Pengunjung
```

---

## 3. Peta Perjalanan End-to-End (Flowchart)

```mermaid
flowchart LR
  subgraph Awal["1. Temu & Lapor"]
    A1[/Pengunjung membuka beranda/] --> A2[Lihat katalog & detail barang]
    A2 --> A3{Jenis barang?}
    A3 -- Hilang --> A4[Lihat keterangan penemu]
    A4 --> A5[Laporkan sebagai temuan]
    A3 -- Temuan --> A6[Lihat detail & klik Ini barang saya]
    A2 --> A7[Lapor barang hilang]
    A2 --> A8[Lapor barang temuan]
  end

  subgraph Moderasi["2. Moderasi Admin"]
    A7 --> B1[Laporan pending]
    A8 --> B1
    A5 --> B1
    B1 --> B2{Disetujui?}
    B2 -- Tidak --> B3[Ditolak + alasan] --> B4[Perbaiki & kirim ulang] --> B1
    B2 -- Ya --> B5[Tayang di katalog]
    B5 --> B6[Matching otomatis lost ↔ found]
  end

  subgraph Klaim["3. Klaim & Verifikasi"]
    A6 --> C1[Login akun kampus]
    C1 --> C2[Isi jawaban ciri khusus + bukti]
    C2 --> C3[Klaim pending]
    C3 --> C4[Security review: jawaban + bukti + kontak]
    C4 --> C5{Keputusan}
    C5 -- Tolak --> C6[Alasan dikirim + bisa perbaiki]
    C5 -- Setujui --> C7[Barang Diklaim + kontak penemu terbuka]
  end

  subgraph Serah["4. Serah Terima"]
    C7 --> D1[Pemilik datang dengan KTM/KTP]
    D1 --> D2[Security catat handover]
    D2 --> D3[Barang Diserahkan]
    B6 -. notifikasi kecocokan .-> A6
  end
```

---

## 4. Pain Point & Peluang (Ringkas)

| Tahap | Pain point | Solusi yang sudah ada / disarankan |
|---|---|---|
| Melapor | Bingung mengecek status laporan | Tombol **Riwayat aktivitas** di beranda + shortcut header desktop + menu Riwayat di mobile |
| Detail barang hilang | Salah mengira harus membuat laporan kehilangan lagi | Kartu **“Menemukan barang ini?”** + tombol **Laporkan sebagai temuan** |
| Klaim | Tidak tahu bukti apa yang harus disiapkan | Tetap tampilkan panduan ciri khusus; bisa ditambah checklist bukti |
| Verifikasi | Petugas harus membandingkan manual | Penilaian otomatis jawaban (token similarity) + bukti visual (dHash) dengan label hijau/kuning/merah |
| Rekap | Filter tanggal tidak valid tetap jalan / modal terpotong | Validasi rentang tanggal, tanggal masa depan dinonaktifkan, modal portal + scrollable |
| Notifikasi | Pengguna hanya tahu dari notifikasi | Riwayat aktivitas terpadu untuk laporan & klaim |

---

## 5. Cara Memakai Dokumen Ini

- Buka [Mermaid Live Editor](https://mermaid.live) lalu tempel blok `journey` atau `flowchart` untuk mengekspor ke PNG/SVG.
- Di Figma/FigJam, buat **journey map 6 kolom** (Tahap, Aksi, Sentuhan Sistem, Emosi, Pain Point, Peluang) memakai tabel di atas.
- Gunakan warna design system: emosi positif `green #18734E`, netral `primary #1E4FA3`, negatif/cemas `red #B83336`, penanda tahap `accent #F5B50A`.
