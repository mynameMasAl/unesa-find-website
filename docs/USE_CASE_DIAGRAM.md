# Use Case Diagram — UNESA Find & Return

Dokumen ini berisi **use case diagram** aplikasi UNESA Find & Return dalam dua format siap render:

1. **PlantUML** — standar UML use case diagram (aktor stick figure + ellipse use case + relasi `include`/`extend`).
2. **Mermaid flowchart** — alternatif yang bisa langsung dirender di GitHub/Notion/Mermaid Live Editor.

Dokumen juga memuat daftar use case, skenario utama, dan matriks hak akses.

---

## 1. Aktor

| Aktor | Tipe | Deskripsi |
|---|---|---|
| **Pengunjung** | Primer | Tamu yang belum login; dapat melihat informasi publik |
| **Pengguna Kampus** | Primer | Mahasiswa, dosen, atau staf dengan akun email UNESA yang sudah terdaftar |
| **Security** | Primer | Petugas keamanan/pos yang memverifikasi klaim dan mencatat serah terima |
| **Admin Kampus** | Primer | Pengelola yang memoderasi laporan, mengekspor rekap, dan melihat audit |
| **Sistem / Supabase** | Sekunder | Layanan pendukung: autentikasi, storage, matching otomatis, notifikasi, audit |

> Catatan: secara hak akses, **Admin juga dapat membuka dasbor security** (`is_staff()` mencakup `security` dan `admin`), sehingga Admin mewarisi kemampuan Security.

---

## 2. Diagram Use Case — PlantUML (UML Resmi)

Tempel ke [PlantText](https://www.planttext.com) atau VS Code PlantUML untuk menghasilkan gambar UML.

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome
skinparam usecase {
  BackgroundColor #EAF1FC
  BorderColor #1E4FA3
  ArrowColor #122C52
  FontColor #122C52
}
skinparam actor {
  BackgroundColor #F5F7FA
  BorderColor #122C52
}

actor "Pengunjung" as Guest
actor "Pengguna Kampus\n(Mahasiswa/Dosen/Staf)" as User
actor "Security" as Security
actor "Admin Kampus" as Admin
actor "Sistem / Supabase" as System

rectangle "UNESA Find & Return" {
  ' --- Publik ---
  usecase "UC-01\nMelihat beranda & informasi" as UC01
  usecase "UC-02\nMencari & memfilter katalog" as UC02
  usecase "UC-03\nMelihat detail barang" as UC03
  usecase "UC-04\nMelihat halaman cara kerja,\nprivasi & syarat" as UC04

  ' --- Autentikasi ---
  usecase "UC-05\nMendaftar akun email kampus" as UC05
  usecase "UC-06\nMasuk (email kampus / Google)" as UC06
  usecase "UC-07\nKeluar akun" as UC07
  usecase "UC-08\nMengelola profil" as UC08

  ' --- Pelaporan ---
  usecase "UC-09\nMelaporkan barang hilang" as UC09
  usecase "UC-10\nMelaporkan barang temuan" as UC10
  usecase "UC-11\nMengunggah foto barang" as UC11
  usecase "UC-12\nMelihat riwayat aktivitas\n(laporan & klaim)" as UC12
  usecase "UC-13\nMelihat rekomendasi kecocokan" as UC13
  usecase "UC-14\nMengelola notifikasi" as UC14

  ' --- Klaim ---
  usecase "UC-15\nMengajukan klaim barang temuan" as UC15
  usecase "UC-16\nMengunggah bukti kepemilikan" as UC16
  usecase "UC-17\nMelihat status klaim & kontak penemu\nsetelah disetujui" as UC17

  ' --- Security ---
  usecase "UC-18\nMelihat dasbor security" as UC18
  usecase "UC-19\nInput temuan cepat" as UC19
  usecase "UC-20\nMengelola inventaris barang" as UC20
  usecase "UC-21\nMenerima barang dari penemu" as UC21
  usecase "UC-22\nMemverifikasi klaim\n(jawaban, bukti, penilaian otomatis)" as UC22
  usecase "UC-23\nMenyetujui / menolak klaim" as UC23
  usecase "UC-24\nMencatat serah terima barang" as UC24

  ' --- Admin ---
  usecase "UC-25\nMemoderasi laporan\n(setujui / tolak)" as UC25
  usecase "UC-26\nMelihat rekapitulasi & filter periode" as UC26
  usecase "UC-27\nMengekspor rekap (PDF, CSV, Excel)" as UC27
  usecase "UC-28\nMelihat log audit" as UC28

  ' --- Sistem ---
  usecase "UC-S1\nValidasi domain & akun email kampus" as UCS1
  usecase "UC-S2\nMatching otomatis lost ↔ found" as UCS2
  usecase "UC-S3\nMengirim notifikasi in-app" as UCS3
  usecase "UC-S4\nMencatat audit log" as UCS4
  usecase "UC-S5\nMenyimpan foto & bukti di storage" as UCS5
}

' --- Relasi aktor ---
Guest --> UC01
Guest --> UC02
Guest --> UC03
Guest --> UC04
Guest --> UC05
Guest --> UC06

User --> UC02
User --> UC03
User --> UC06
User --> UC07
User --> UC08
User --> UC09
User --> UC10
User --> UC12
User --> UC13
User --> UC14
User --> UC15
User --> UC17

Security --> UC06
Security --> UC18
Security --> UC19
Security --> UC20
Security --> UC21
Security --> UC22
Security --> UC23
Security --> UC24

Admin --> UC06
Admin --> UC18
Admin --> UC25
Admin --> UC26
Admin --> UC27
Admin --> UC28

' --- Include / extend ---
UC09 ..> UC11 : <<include>>
UC10 ..> UC11 : <<include>>
UC15 ..> UC16 : <<include>>
UC15 ..> UC06 : <<include>>\n(wajib login)
UC09 ..> UC06 : <<include>>
UC10 ..> UC06 : <<include>>
UC22 ..> UC21 : <<extend>>\n(jika barang masih di penemu)
UC25 ..> UCS2 : <<include>>
UC27 ..> UC26 : <<extend>>
UC05 ..> UCS1 : <<include>>
UC06 ..> UCS1 : <<include>>
UC15 ..> UCS3 : <<include>>
UC23 ..> UCS3 : <<include>>
UC25 ..> UCS3 : <<include>>
UC24 ..> UCS3 : <<include>>
UC27 ..> UCS4 : <<include>>
UC22 ..> UCS4 : <<extend>>

' --- Sistem ---
UCS1 --> System
UCS2 --> System
UCS3 --> System
UCS4 --> System
UCS5 --> System
UC11 ..> UCS5 : <<include>>
UC16 ..> UCS5 : <<include>>

note right of UC22
  Petugas melihat:
  - jawaban acuan penemu (rahasia)
  - jawaban pengklaim
  - bukti kepemilikan (signed URL)
  - penilaian otomatis kecocokan
end note

note bottom of Admin
  Admin juga memiliki akses
  ke use case Security
  (is_staff = security/admin)
end note
@enduml
```

---

## 3. Diagram Use Case — Mermaid Flowchart

Gunakan ini jika tool kamu hanya mendukung Mermaid.

```mermaid
flowchart LR
  classDef actor fill:#F5F7FA,stroke:#122C52,stroke-width:2px,color:#122C52,font-weight:bold;
  classDef uc fill:#EAF1FC,stroke:#1E4FA3,color:#122C52,rx:18,ry:18;
  classDef sys fill:#FFF5D6,stroke:#8A5B00,color:#122C52,rx:8,ry:8;

  subgraph Aktor["Aktor"]
    G["👤 Pengunjung"]:::actor
    U["👤 Pengguna Kampus\n(Mahasiswa/Dosen/Staf)"]:::actor
    S["🛡 Security"]:::actor
    A["⚙ Admin Kampus"]:::actor
    SY["🖥 Sistem / Supabase"]:::actor
  end

  subgraph App["UNESA Find & Return"]
    subgraph Publik["Publik"]
      UC1(("UC-01\nLihat beranda & info")):::uc
      UC2(("UC-02\nCari & filter katalog")):::uc
      UC3(("UC-03\nLihat detail barang")):::uc
      UC4(("UC-04\nCara kerja, privasi, syarat")):::uc
    end

    subgraph Auth["Akun"]
      UC5(("UC-05\nDaftar akun kampus")):::uc
      UC6(("UC-06\nMasuk / login")):::uc
      UC7(("UC-07\nKeluar akun")):::uc
      UC8(("UC-08\nKelola profil")):::uc
    end

    subgraph Lapor["Pelaporan"]
      UC9(("UC-09\nLapor barang hilang")):::uc
      UC10(("UC-10\nLapor barang temuan")):::uc
      UC11(("UC-11\nUnggah foto barang")):::uc
      UC12(("UC-12\nRiwayat aktivitas")):::uc
      UC13(("UC-13\nRekomendasi kecocokan")):::uc
      UC14(("UC-14\nKelola notifikasi")):::uc
    end

    subgraph Klaim["Klaim"]
      UC15(("UC-15\nAjukan klaim")):::uc
      UC16(("UC-16\nUnggah bukti klaim")):::uc
      UC17(("UC-17\nStatus klaim & kontak\npenemu (jika disetujui)")):::uc
    end

    subgraph Security["Ruang Security"]
      UC18(("UC-18\nDasbor security")):::uc
      UC19(("UC-19\nInput temuan cepat")):::uc
      UC20(("UC-20\nKelola inventaris")):::uc
      UC21(("UC-21\nTerima barang dari penemu")):::uc
      UC22(("UC-22\nVerifikasi klaim")):::uc
      UC23(("UC-23\nSetujui / tolak klaim")):::uc
      UC24(("UC-24\nCatat serah terima")):::uc
    end

    subgraph Admin["Ruang Admin"]
      UC25(("UC-25\nModerasi laporan")):::uc
      UC26(("UC-26\nRekap & filter periode")):::uc
      UC27(("UC-27\nEkspor PDF/CSV/Excel")):::uc
      UC28(("UC-28\nLihat log audit")):::uc
    end

    subgraph Sistem["Layanan Sistem"]
      S1["Validasi domain email kampus"]:::sys
      S2["Matching otomatis lost ↔ found"]:::sys
      S3["Notifikasi in-app"]:::sys
      S4["Audit log"]:::sys
      S5["Storage foto & bukti"]:::sys
    end
  end

  G --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6
  U --> UC2 & UC3 & UC6 & UC7 & UC8 & UC9 & UC10 & UC12 & UC13 & UC14 & UC15 & UC17
  S --> UC6 & UC18 & UC19 & UC20 & UC21 & UC22 & UC23 & UC24
  A --> UC6 & UC18 & UC25 & UC26 & UC27 & UC28

  UC9 -. include .-> UC11
  UC10 -. include .-> UC11
  UC15 -. include .-> UC16
  UC9 -. include .-> UC6
  UC10 -. include .-> UC6
  UC15 -. include .-> UC6
  UC11 -. include .-> S5
  UC16 -. include .-> S5
  UC22 -. include .-> S2
  UC25 -. include .-> S2
  UC27 -. extend .-> UC26
  UC25 -. include .-> S3
  UC23 -. include .-> S3
  UC24 -. include .-> S3
  UC27 -. include .-> S4
  UC5 -. include .-> S1
  UC6 -. include .-> S1
```

---

## 4. Daftar Use Case & Skenario Ringkas

| ID | Use Case | Aktor utama | Pra-kondisi | Alur utama | Hasil |
|---|---|---|---|---|---|
| UC-01 | Melihat beranda & informasi | Pengunjung | — | Buka `/` → lihat hero, statistik, temuan terbaru, tombol Lapor & Riwayat aktivitas | Informasi publik tampil |
| UC-02 | Mencari & memfilter katalog | Pengunjung, Pengguna | — | Buka `/katalog` → isi kata kunci / kategori / lokasi / status / tanggal / kampus → klik Cari / reset | Daftar barang sesuai filter |
| UC-03 | Melihat detail barang | Pengunjung, Pengguna | Barang tayang | Buka `/katalog/[id]` → lihat foto, metadata, status; found → tombol klaim, lost → info penemu | Detail barang & aksi sesuai jenis |
| UC-04 | Melihat cara kerja, privasi, syarat | Pengunjung | — | Buka `/cara-kerja`, `/privasi`, `/syarat` | Informasi kebijakan tampil |
| UC-05 | Mendaftar akun email kampus | Pengunjung | Email `@unesa.ac.id` / `@mhs.unesa.ac.id`, belum terdaftar | Isi form daftar → validasi domain & duplikat → buat akun → sign out → redirect `/login?registered=1` | Akun dibuat, diarahkan ke login |
| UC-06 | Masuk (login) | Pengunjung, Pengguna, Security, Admin | Punya akun | Isi email & password atau Google SSO → validasi domain, keberadaan email, password, profil role | Sesi aktif, diarahkan ke home/role |
| UC-07 | Keluar akun | Pengguna | Login | Klik keluar → hapus sesi | Kembali sebagai tamu |
| UC-08 | Mengelola profil | Pengguna | Login | Buka `/akun` → ubah nama/HP → simpan → RPC `update_profile` | Profil diperbarui + audit |
| UC-09 | Melaporkan barang hilang | Pengguna | Login | `/lapor/hilang` → wizard 3 langkah (barang, lokasi, tinjau) → unggah foto → kirim | Laporan `pending` + `LP-xxxx` |
| UC-10 | Melaporkan barang temuan | Pengguna | Login | `/lapor/temuan` → wizard → tentukan diserahkan ke pos / masih di penemu → kirim | Laporan `pending` + `TM-xxxx` + status barang |
| UC-11 | Mengunggah foto barang | Pengguna | Login | Pilih file gambar → validasi magic bytes & ukuran ≤5 MB → upload ke `report-photos` | URL foto tersimpan |
| UC-12 | Melihat riwayat aktivitas | Pengguna | Login | Buka `/riwayat` (dari beranda/header/notifikasi) → tab Laporan saya / Klaim saya | Status laporan & klaim terlihat |
| UC-13 | Melihat rekomendasi kecocokan | Pengguna | Laporan hilang tayang | Buka `/laporan/[id]/rekomendasi` → lihat daftar temuan cocok + skor & alasan | Rekomendasi kecocokan tampil |
| UC-14 | Mengelola notifikasi | Pengguna | Login | Buka `/notifikasi` → tandai satu/tandai semua dibaca → klik deep link | Notifikasi terbaca |
| UC-15 | Mengajukan klaim barang temuan | Pengguna | Login, barang found `stored`/`with_finder`, belum ada klaim aktif | Detail temuan → “Ini barang saya” → isi jawaban ciri khusus + unggah bukti + catatan → kirim | Klaim `pending` + `KL-xxxx` |
| UC-16 | Mengunggah bukti kepemilikan | Pengguna | Login, sedang klaim | Pilih gambar bukti → validasi → upload ke bucket privat `claim-evidence` | URL bukti privat tersimpan |
| UC-17 | Melihat status klaim & kontak penemu | Pengguna (pengklaim) | Punya klaim | Buka detail/riwayat klaim → jika `approved`/`returned` lihat kontak & lokasi pengambilan | Status & kontak sesuai izin |
| UC-18 | Melihat dasbor security | Security, Admin | Login role staff | Buka `/security` → statistik, antrean klaim, aktivitas | Ringkasan operasional tampil |
| UC-19 | Input temuan cepat | Security, Admin | Login role staff | `/security/input` → isi data temuan + foto + jawaban rahasia → simpan & ajukan moderasi | Laporan `pending` dengan status `stored` |
| UC-20 | Mengelola inventaris barang | Security, Admin | Login role staff | Buka `/security/inventaris` → filter status → buka detail barang | Daftar & detail inventaris tampil |
| UC-21 | Menerima barang dari penemu | Security, Admin | Barang `with_finder` | Detail inventaris → pilih “Terima barang di pos” → isi lokasi rak → konfirmasi | Status `stored` + audit |
| UC-22 | Memverifikasi klaim | Security, Admin | Ada klaim `pending` | Buka `/security/klaim/[id]` → bandingkan jawaban acuan vs pengklaim, lihat bukti & penilaian otomatis | Data lengkap untuk keputusan |
| UC-23 | Menyetujui / menolak klaim | Security, Admin | Klaim `pending` | Klik Setujui (catatan) atau Tolak (alasan wajib) → `decide_claim` | Klaim diputuskan, status barang & notifikasi update |
| UC-24 | Mencatat serah terima | Security, Admin | Barang `claimed` | Detail inventaris → konfirmasi serah terima → isi penerima & checklist → simpan | Status `returned` + `handovers` + notifikasi |
| UC-25 | Memoderasi laporan | Admin | Ada laporan `pending` | `/admin` → buka laporan → Setujui & tayangkan / Tolak dengan alasan → `approve_report`/`reject_report` + matching | Laporan `published`/`rejected` + notifikasi |
| UC-26 | Melihat rekapitulasi & filter | Admin | Login role admin | `/admin/rekap` → atur periode & filter lain → Terapkan filter → validasi rentang tanggal | Statistik & tabel pratinjau |
| UC-27 | Mengekspor rekap | Admin | Login role admin, rentang valid | Klik Ekspor PDF / CSV / Excel → modal konfirmasi → buka tampilan cetak / unduh berkas | File rekap terunduh + audit ekspor |
| UC-28 | Melihat log audit | Admin | Login role admin | `/admin/audit` → filter tanggal/aksi/entitas → buka detail entri | Riwayat audit tampil |

### Use case sistem (otomatis)

| ID | Proses | Pemicu | Efek |
|---|---|---|---|
| UC-S1 | Validasi domain & akun email kampus | Register/login | Hanya `@unesa.ac.id` / `@mhs.unesa.ac.id`; pesan error spesifik |
| UC-S2 | Matching otomatis lost ↔ found | Laporan tayang / approve moderasi | Hitung skor (kategori 30, lokasi 25/10, tanggal 15, deskripsi 30), simpan `matches` & notifikasi |
| UC-S3 | Notifikasi in-app | Perubahan status laporan/klaim/serah terima | Insert `notifications` untuk pengguna terkait |
| UC-S4 | Audit log | RPC aksi penting | Insert `audit_logs` (aktor, aksi, before/after, metadata) |
| UC-S5 | Storage foto & bukti | Upload foto laporan / bukti klaim | Simpan file di bucket sesuai policy |

---

## 5. Matriks Hak Akses Use Case

Keterangan: ✅ = boleh, ◐ = terbatas (hanya milik sendiri / kondisi tertentu), — = tidak boleh.

| Use Case | Pengunjung | Pengguna Kampus | Security | Admin |
|---|---|---|---|---|
| Lihat beranda, katalog, detail publik | ✅ | ✅ | ✅ | ✅ |
| Daftar / Login | ✅ | ✅ (login) | ✅ (login) | ✅ (login) |
| Lapor barang hilang / temuan | — | ✅ | ✅ (input temuan cepat) | ✅ (input temuan cepat) |
| Riwayat laporan & klaim | — | ◐ milik sendiri | — | — |
| Ajukan klaim | — | ✅ | — | — |
| Lihat kontak penemu | — | ◐ setelah klaim disetujui | ✅ | ✅ |
| Dasbor & inventaris security | — | — | ✅ | ✅ |
| Verifikasi & putuskan klaim | — | — | ✅ | ✅ |
| Serah terima barang | — | — | ✅ | ✅ |
| Moderasi laporan | — | — | — | ✅ |
| Rekap & ekspor | — | — | — | ✅ |
| Log audit | — | — | — | ✅ |

---

## 6. Relasi Include & Extend Penting

| Relasi | Jenis | Penjelasan |
|---|---|---|
| Lapor barang → Unggah foto | `<<include>>` | Foto barang wajib sebelum laporan dikirim |
| Lapor barang → Login | `<<include>>` | Laporan hanya untuk pengguna terautentikasi |
| Ajukan klaim → Login | `<<include>>` | Klaim butuh identitas akun kampus |
| Ajukan klaim → Unggah bukti | `<<include>>` | Bukti kepemilikan wajib |
| Verifikasi klaim → Lihat penilaian otomatis | `<<include>>` | Petugas melihat hasil penilaian jawaban & bukti |
| Verifikasi klaim → Terima barang dari penemu | `<<extend>>` | Terjadi bila barang masih di penemu (`with_finder`) |
| Moderasi laporan → Matching otomatis | `<<include>>` | Setelah laporan tayang, sistem menghitung kecocokan |
| Ekspor rekap → Rekap & filter | `<<extend>>` | Ekspor mengikuti filter aktif di halaman rekap |
| Daftar/Login → Validasi email kampus | `<<include>>` | Hanya domain UNESA yang diterima |
| Aksi penting → Audit log | `<<include>>` | Setiap keputusan tercatat otomatis |

---

## 7. Cara Render

- **PlantUML**: buka [planttext.com](https://www.planttext.com) atau install ekstensi PlantUML di VS Code, tempel blok `@startuml ... @enduml`.
- **Mermaid**: buka [mermaid.live](https://mermaid.live), tempel blok ```mermaid flowchart```, ekspor PNG/SVG.
- Untuk diagram UML formal di Figma, gunakan blok PlantUML sebagai acuan tata letak: aktor di kiri/kanan, use case di dalam boundary persegi, garis `<<include>>` putus-putus bertanda panah.
