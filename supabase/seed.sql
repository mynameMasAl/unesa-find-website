-- ============================================================
-- Seed demo — UNESA Find & Return
-- Akun demo (password semua: Demo123!)
--   rina@mhs.unesa.ac.id       (mahasiswa)
--   dimas@mhs.unesa.ac.id      (mahasiswa)
--   sari@mhs.unesa.ac.id       (mahasiswa)
--   dosen@unesa.ac.id          (dosen)
--   security@unesa.ac.id       (security)
--   admin@unesa.ac.id          (admin)
-- ============================================================

-- ---------- AUTH USERS ----------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
) values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated',
   'rina@mhs.unesa.ac.id', crypt('Demo123!', gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Rina Amelia","role":"mahasiswa"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated',
   'dimas@mhs.unesa.ac.id', crypt('Demo123!', gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Dimas Prakoso","role":"mahasiswa"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '33333333-3333-4333-8333-333333333333', 'authenticated', 'authenticated',
   'sari@mhs.unesa.ac.id', crypt('Demo123!', gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Sari Rahmawati","role":"mahasiswa"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '66666666-6666-4666-8666-666666666666', 'authenticated', 'authenticated',
   'dosen@unesa.ac.id', crypt('Demo123!', gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Bagus Wicaksono","role":"dosen"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '44444444-4444-4444-8444-444444444444', 'authenticated', 'authenticated',
   'security@unesa.ac.id', crypt('Demo123!', gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Petugas Shift Pagi","role":"security"}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '55555555-5555-4555-8555-555555555555', 'authenticated', 'authenticated',
   'admin@unesa.ac.id', crypt('Demo123!', gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Admin Kampus","role":"admin"}', now(), now(), '', '', '', '')
on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
)
select
  gen_random_uuid(), u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email', u.id::text, now(), now(), now()
from auth.users u
where u.email like '%@unesa.ac.id' or u.email like '%@mhs.unesa.ac.id'
on conflict do nothing;

update public.profiles set role = 'security', phone = '081234500001' where id = '44444444-4444-4444-8444-444444444444';
update public.profiles set role = 'admin', phone = '081234500002' where id = '55555555-5555-4555-8555-555555555555';
update public.profiles set phone = '081234567123' where id = '11111111-1111-4111-8111-111111111111';
update public.profiles set phone = '081234567456' where id = '22222222-2222-4222-8222-222222222222';
update public.profiles set phone = '081234567789' where id = '33333333-3333-4333-8333-333333333333';

-- ---------- LAPORAN ----------
insert into public.reports (
  id, code, reporter_id, reporter_display, type, title, brand, description, category_id,
  campus, location_id, location_detail, event_date, event_time, photo_url,
  moderation_status, item_status, storage_location, verification_question,
  published_at, created_at, updated_at
) values
  ('00000000-0000-4000-8000-000000000261', 'TM-0261', '22222222-2222-4222-8222-222222222222', 'D. P.',
   'found', 'Dompet kulit hitam', 'Tidak diketahui',
   'Dompet lipat berwarna hitam. Ditemukan di area meja baca perpustakaan.',
   1, 'Kampus Ketintang', 1, 'Area meja baca lantai 1', '2026-12-03', '09:15',
   '/images/items/wallet.jpg',
   'published', 'stored', 'Pos Security Ketintang • Lemari A-03',
   'Apa isi atau tanda khusus pada dompet?', now() - interval '7 days', now() - interval '7 days', now() - interval '7 days'),

  ('00000000-0000-4000-8000-000000000260', 'TM-0260', '33333333-3333-4333-8333-333333333333', 'S. R.',
   'found', 'Botol minum biru', 'Tidak diketahui',
   'Botol minum stainless warna biru dengan tutup ulir. Ditemukan di meja kantin.',
   2, 'Kampus Ketintang', 2, 'Meja dekat jendela', '2026-12-03', '09:05',
   '/images/items/bottle.jpg',
   'published', 'stored', 'Pos Security Ketintang • Rak B-02',
   'Apa warna dan tanda pada botol?', now() - interval '7 days', now() - interval '7 days', now() - interval '7 days'),

  ('00000000-0000-4000-8000-000000000259', 'TM-0259', '44444444-4444-4444-8444-444444444444', 'P. S.',
   'found', 'Kunci motor', 'Honda',
   'Kunci motor dengan gantungan kain. Ditemukan di area parkir teknik.',
   4, 'Kampus Ketintang', 4, 'Dekat gerbang parkir', '2026-12-03', '08:40',
   '/images/items/keys.jpg',
   'published', 'stored', 'Pos Security Ketintang • Lemari A-05',
   'Apa ciri gantungan kunci?', now() - interval '7 days', now() - interval '7 days', now() - interval '7 days'),

  ('00000000-0000-4000-8000-000000000258', 'TM-0258', '44444444-4444-4444-8444-444444444444', 'P. S.',
   'found', 'Earphone putih', 'Tidak diketahui',
   'Earphone TWS putih dengan case. Ditemukan di area wudu masjid kampus.',
   3, 'Kampus Ketintang', 3, 'Area wudu', '2026-12-02', '08:30',
   '/images/items/earbuds.jpg',
   'published', 'returned', 'Pos Security Ketintang • Lemari A-02',
   'Apa merek dan warna case earphone?', now() - interval '8 days', now() - interval '8 days', now() - interval '5 days'),

  ('00000000-0000-4000-8000-000000000257', 'TM-0257', '33333333-3333-4333-8333-333333333333', 'S. R.',
   'found', 'Dompet coklat', 'Tidak diketahui',
   'Dompet coklat berbahan kulit sintetis, ditemukan di kursi kantin FT.',
   1, 'Kampus Ketintang', 2, 'Kursi pojok kantin', '2026-12-02', '12:20',
   '/images/items/wallet.jpg',
   'published', 'stored', 'Pos Security Ketintang • Lemari A-04',
   'Apa isi dompet yang paling khas?', now() - interval '8 days', now() - interval '8 days', now() - interval '8 days'),

  ('00000000-0000-4000-8000-000000000256', 'TM-0256', '44444444-4444-4444-8444-444444444444', 'P. S.',
   'found', 'Tas ransel hitam', 'Tidak diketahui',
   'Tas ransel hitam berisi buku dan alat tulis. Ditemukan di Gedung A1.',
   5, 'Kampus Ketintang', 5, 'Lobi lantai 1', '2026-12-01', '15:10',
   '/images/items/backpack.jpg',
   'published', 'claimed', 'Pos Security Ketintang • Rak C-01',
   'Apa isi tas bagian depan?', now() - interval '9 days', now() - interval '9 days', now() - interval '6 days'),

  ('00000000-0000-4000-8000-000000000255', 'TM-0255', '44444444-4444-4444-8444-444444444444', 'P. S.',
   'found', 'Kacamata hitam', 'Tidak diketahui',
   'Kacamata hitam dengan frame tebal, ditemukan di meja perpustakaan.',
   9, 'Kampus Ketintang', 1, 'Meja lantai 2', '2026-11-30', '10:40',
   '/images/items/glasses.jpg',
   'published', 'stored', 'Pos Security Ketintang • Lemari A-01',
   'Apa warna lensa dan frame kacamata?', now() - interval '10 days', now() - interval '10 days', now() - interval '10 days'),

  ('00000000-0000-4000-8000-000000000254', 'TM-0254', '44444444-4444-4444-8444-444444444444', 'P. S.',
   'found', 'Payung lipat biru', 'Tidak diketahui',
   'Payung lipat biru tua dengan pegangan hitam, ditemukan di lobi rektorat.',
   10, 'Kampus Ketintang', 7, 'Lobi rektorat', '2026-11-29', '16:00',
   '/images/items/umbrella.svg',
   'published', 'returned', 'Pos Security Ketintang • Rak D-02',
   'Apa warna dan motif payung?', now() - interval '11 days', now() - interval '11 days', now() - interval '4 days'),

  ('00000000-0000-4000-8000-000000000358', 'LP-0258', '11111111-1111-4111-8111-111111111111', 'R. A.',
   'lost', 'KTM atas nama R. A.', null,
   'Kartu tanda mahasiswa hilang saat belajar di perpustakaan pusat. Mohon dibantu.',
   8, 'Kampus Ketintang', 1, 'Meja baca lantai 1', '2026-12-03', '11:00',
   '/images/items/card.svg',
   'published', null, null,
   'Apa nomor induk mahasiswa pada kartu?', now() - interval '6 days', now() - interval '6 days', now() - interval '6 days'),

  ('00000000-0000-4000-8000-000000000359', 'LP-0259', '22222222-2222-4222-8222-222222222222', 'D. P.',
   'lost', 'Botol minum biru', 'Tidak diketahui',
   'Botol minum biru tertinggal di kantin FT setelah makan siang. Ada stiker kecil di bagian bawah.',
   2, 'Kampus Ketintang', 2, 'Meja dekat jendela', '2026-12-03', '12:10',
   '/images/items/bottle.jpg',
   'published', null, null,
   'Stiker apa yang ada di botol?', now() - interval '6 days', now() - interval '6 days', now() - interval '6 days'),

  ('00000000-0000-4000-8000-000000000360', 'LP-0260', '33333333-3333-4333-8333-333333333333', 'S. R.',
   'lost', 'Payung lipat biru', null,
   'Payung lipat biru tertinggal di Gedung A5 saat kuliah sore.',
   10, 'Kampus Ketintang', 6, 'Ruang A5-201', '2026-12-01', '15:30',
   '/images/items/umbrella.svg',
   'published', null, null,
   'Apa warna gagang payung?', now() - interval '8 days', now() - interval '8 days', now() - interval '8 days'),

  ('00000000-0000-4000-8000-000000000357', 'LP-0257', '33333333-3333-4333-8333-333333333333', 'S. R.',
   'lost', 'Kunci motor Honda', 'Honda',
   'Kunci motor Honda dengan gantungan kain hilang di area parkir teknik.',
   4, 'Kampus Ketintang', 4, 'Parkir motor baris kedua', '2026-12-03', '08:20',
   '/images/items/keys.jpg',
   'published', null, null,
   'Apa tulisan pada gantungan kunci?', now() - interval '6 days', now() - interval '6 days', now() - interval '6 days'),

  ('00000000-0000-4000-8000-000000000356', 'LP-0256', '11111111-1111-4111-8111-111111111111', 'R. A.',
   'lost', 'Earphone putih', 'Tidak diketahui',
   'Earphone TWS putih hilang setelah salat di masjid kampus.',
   3, 'Kampus Ketintang', 3, 'Rak sepatu', '2026-12-02', '08:45',
   '/images/items/earbuds.jpg',
   'published', null, null,
   'Apa nama perangkat yang muncul saat pairing?', now() - interval '7 days', now() - interval '7 days', now() - interval '7 days'),

  ('00000000-0000-4000-8000-000000000355', 'LP-0255', '33333333-3333-4333-8333-333333333333', 'S. R.',
   'lost', 'Dompet coklat', null,
   'Dompet coklat berisi kartu mahasiswa dan uang jajan hilang di kantin FT.',
   1, 'Kampus Ketintang', 2, 'Kursi pojok kantin', '2026-12-02', '12:00',
   '/images/items/backpack.jpg',
   'published', null, null,
   'Apa nama pada kartu di dalam dompet?', now() - interval '7 days', now() - interval '7 days', now() - interval '7 days'),

  -- LP-0262: laporan utama demo, sudah tayang + match
  ('00000000-0000-4000-8000-000000000262', 'LP-0262', '11111111-1111-4111-8111-111111111111', 'R. A.',
   'lost', 'Dompet kulit hitam', 'Tidak diketahui',
   'Dompet lipat berwarna hitam hilang di area meja baca perpustakaan. Ada jahitan kecil di bagian dalam.',
   1, 'Kampus Ketintang', 1, 'Area meja baca lantai 1', '2026-12-03', '09:00',
   '/images/items/wallet.jpg',
   'published', null, null,
   'Apa tanda khusus di bagian dalam dompet?', now() - interval '6 days', now() - interval '6 days', now() - interval '6 days'),

  -- Antrian moderasi
  ('00000000-0000-4000-8000-000000000270', 'LP-0270', '22222222-2222-4222-8222-222222222222', 'D. P.',
   'lost', 'Dompet kulit coklat', null,
   'Dompet lipat kulit coklat hilang di sekitar perpustakaan pusat saat membaca.',
   1, 'Kampus Ketintang', 1, 'Meja baca lantai 2', '2026-12-09', '13:30',
   '/images/items/backpack.jpg',
   'pending', null, null,
   'Apa warna jahitan pada dompet?', null, now() - interval '3 minutes', now() - interval '3 minutes'),

  ('00000000-0000-4000-8000-000000000271', 'TM-0271', '44444444-4444-4444-8444-444444444444', 'P. S.',
   'found', 'Botol minum biru', 'Tidak diketahui',
   'Botol minum biru ditemukan di meja kantin FT, sudah diserahkan ke pos security.',
   2, 'Kampus Ketintang', 2, 'Meja dekat jendela', '2026-12-09', '18:20',
   '/images/items/bottle.jpg',
   'pending', 'stored', 'Pos Security Ketintang • Rak B-03',
   'Apa warna tutup botol?', null, now() - interval '18 minutes', now() - interval '18 minutes'),

  ('00000000-0000-4000-8000-000000000272', 'TM-0272', '44444444-4444-4444-8444-444444444444', 'P. S.',
   'found', 'Kunci motor', 'Honda',
   'Kunci motor dengan gantungan karet ditemukan di parkir teknik.',
   4, 'Kampus Ketintang', 4, 'Dekat gerbang', '2026-12-09', '17:05',
   '/images/items/keys.jpg',
   'pending', 'stored', 'Pos Security Ketintang • Lemari A-06',
   'Apa bentuk gantungan kunci?', null, now() - interval '45 minutes', now() - interval '45 minutes')

on conflict (id) do nothing;

select setval('public.report_code_seq', 300, true);

-- Jawaban verifikasi + data penemu (privat)
insert into public.report_secrets (report_id, verification_answer, finder_name, finder_phone) values
  ('00000000-0000-4000-8000-000000000261', 'Ada jahitan kecil di bagian dalam dan kartu dengan nama saya, R. A.', 'R. A.', '081234567123'),
  ('00000000-0000-4000-8000-000000000260', 'Tutupnya biru tua dan ada stiker kecil di bagian bawah.', 'Sari', '081234567789'),
  ('00000000-0000-4000-8000-000000000259', 'Gantungannya kain warna merah dengan tulisan UNESA.', 'Petugas parkir', '081234567001'),
  ('00000000-0000-4000-8000-000000000258', 'Mereknya putih, case persegi, ada goresan di sudut.', 'Petugas masjid', '081234567002'),
  ('00000000-0000-4000-8000-000000000257', 'Ada foto keluarga kecil di bagian dalam.', 'Sari', '081234567789'),
  ('00000000-0000-4000-8000-000000000256', 'Ada buku catatan biru dan pulpen hitam.', 'Petugas security', '081234567001'),
  ('00000000-0000-4000-8000-000000000255', 'Frame hitam tebal, lensa coklat.', 'Petugas security', '081234567001'),
  ('00000000-0000-4000-8000-000000000254', 'Biru tua, gagang hitam, ada nama di label.', 'Petugas security', '081234567001'),
  ('00000000-0000-4000-8000-000000000358', 'NIM 2205012345', null, null),
  ('00000000-0000-4000-8000-000000000359', 'Stiker bintang kuning di bagian bawah.', null, null),
  ('00000000-0000-4000-8000-000000000360', 'Gagangnya hitam dan ada resleting kecil.', null, null),
  ('00000000-0000-4000-8000-000000000357', 'Tulisan "Honda" di gantungan kain merah.', null, null),
  ('00000000-0000-4000-8000-000000000356', 'Namanya "TWS-Rina".', null, null),
  ('00000000-0000-4000-8000-000000000355', 'Kartu atas nama Sari Rahmawati.', null, null),
  ('00000000-0000-4000-8000-000000000262', 'Ada jahitan kecil di bagian dalam dan kartu dengan nama saya, R. A.', null, null),
  ('00000000-0000-4000-8000-000000000270', 'Jahitannya warna coklat muda.', null, null),
  ('00000000-0000-4000-8000-000000000271', 'Tutupnya biru tua.', 'Petugas kantin', '081234567003'),
  ('00000000-0000-4000-8000-000000000272', 'Gantungan karet berbentuk bulat.', 'Petugas parkir', '081234567001')
on conflict (report_id) do nothing;

-- ---------- MATCH ----------
insert into public.matches (lost_report_id, found_report_id, score, reasons) values
  ('00000000-0000-4000-8000-000000000262', '00000000-0000-4000-8000-000000000261', 92,
   array['Kategori sama', 'Lokasi sama', 'Waktu berdekatan', 'Deskripsi mirip']),
  ('00000000-0000-4000-8000-000000000359', '00000000-0000-4000-8000-000000000260', 84,
   array['Kategori sama', 'Lokasi sama', 'Waktu berdekatan']),
  ('00000000-0000-4000-8000-000000000358', '00000000-0000-4000-8000-000000000258', 76,
   array['Kategori sama', 'Lokasi sama', 'Waktu berdekatan'])
on conflict do nothing;

-- ---------- KLAIM ----------
insert into public.claims (
  id, code, report_id, claimant_id, answer, evidence_url, evidence_name, note,
  status, rejection_reason, decided_by, decided_at, created_at, updated_at
) values
  ('00000000-0000-4000-9000-000000000048', 'KL-0048',
   '00000000-0000-4000-8000-000000000261', '11111111-1111-4111-8111-111111111111',
   'Ada jahitan kecil di bagian dalam dan kartu dengan nama saya, R. A.',
   '/images/items/wallet.jpg',
   'foto-dompet-lama.jpg', 'Dompet ini milik saya, ada kartu KTM di dalamnya.',
   'pending', null, null, null, now() - interval '6 days' + interval '22 minutes', now() - interval '6 days' + interval '22 minutes'),

  ('00000000-0000-4000-9000-000000000047', 'KL-0047',
   '00000000-0000-4000-8000-000000000259', '22222222-2222-4222-8222-222222222222',
   'Gantungannya kain merah dengan tulisan UNESA.',
   '/images/items/keys.jpg',
   'foto-kunci.jpg', 'Kunci motor saya, gantungan dari BEM.',
   'pending', null, null, null, now() - interval '6 days' + interval '29 minutes', now() - interval '6 days' + interval '29 minutes'),

  ('00000000-0000-4000-9000-000000000046', 'KL-0046',
   '00000000-0000-4000-8000-000000000260', '66666666-6666-4666-8666-666666666666',
   'Tutupnya biru tua dan ada stiker kecil di bagian bawah.',
   '/images/items/bottle.jpg',
   'foto-botol.jpg', 'Botol ini saya beli tahun lalu.',
   'pending', null, null, null, now() - interval '6 days' + interval '35 minutes', now() - interval '6 days' + interval '35 minutes'),

  ('00000000-0000-4000-9000-000000000043', 'KL-0043',
   '00000000-0000-4000-8000-000000000256', '22222222-2222-4222-8222-222222222222',
   'Ada buku catatan biru dan pulpen hitam.',
   '/images/items/backpack.jpg',
   'bukti-tas.jpg', 'Tas ini milik saya, isinya buku catatan biru.',
   'approved', null, '44444444-4444-4444-8444-444444444444', now() - interval '6 days',
   now() - interval '7 days', now() - interval '6 days'),

  ('00000000-0000-4000-9000-000000000044', 'KL-0044',
   '00000000-0000-4000-8000-000000000257', '22222222-2222-4222-8222-222222222222',
   'Ada foto keluarga kecil di bagian dalam.',
   '/images/items/wallet.jpg',
   'bukti-dompet.jpg', null,
   'rejected', 'Bukti belum menunjukkan ciri khusus dompet.', '44444444-4444-4444-8444-444444444444',
   now() - interval '6 days', now() - interval '6 days', now() - interval '6 days'),

  ('00000000-0000-4000-9000-000000000045', 'KL-0045',
   '00000000-0000-4000-8000-000000000258', '33333333-3333-4333-8333-333333333333',
   'Mereknya putih, case persegi, ada goresan di sudut.',
   '/images/items/earbuds.jpg',
   'bukti-earphone.jpg', 'Sudah saya ambil di pos.',
   'approved', null, '44444444-4444-4444-8444-444444444444', now() - interval '5 days',
   now() - interval '5 days', now() - interval '5 days')
on conflict (id) do nothing;

select setval('public.claim_code_seq', 100, true);

insert into public.handovers (report_id, claim_id, receiver_name, note, officer_id, created_at) values
  ('00000000-0000-4000-8000-000000000258', '00000000-0000-4000-9000-000000000045', 'Sari Rahmawati',
   'Diambil langsung di Pos Ketintang. KTM diperiksa.', '44444444-4444-4444-8444-444444444444', now() - interval '5 days'),
  ('00000000-0000-4000-8000-000000000254', null, 'Bagus Wicaksono',
   'Diambil langsung di Pos Ketintang.', '44444444-4444-4444-8444-444444444444', now() - interval '4 days');

-- ---------- NOTIFIKASI ----------
insert into public.notifications (user_id, type, title, body, href, is_read, created_at) values
  ('11111111-1111-4111-8111-111111111111', 'match', 'Ada barang yang sangat mirip!',
   'Dompet kulit hitam cocok 92% dengan laporanmu.', '/laporan/00000000-0000-4000-8000-000000000262/rekomendasi',
   false, now() - interval '5 days'),
  ('11111111-1111-4111-8111-111111111111', 'report_approved', 'Laporan sudah tayang',
   'Laporan LP-0262 telah disetujui moderator dan tampil di katalog.',
   '/laporan/00000000-0000-4000-8000-000000000262/rekomendasi', false, now() - interval '5 days' + interval '10 minutes'),
  ('11111111-1111-4111-8111-111111111111', 'system', 'Notifikasi kecocokan aktif',
   'Target notifikasi kecocokan maksimal 5 menit. Waktu pada data demo adalah simulasi.',
   '/cara-kerja', true, now() - interval '5 days' + interval '11 minutes'),
  ('44444444-4444-4444-8444-444444444444', 'claim_submitted', 'Klaim baru menunggu verifikasi',
   'Rina Amelia mengklaim Dompet kulit hitam.', '/security/klaim/00000000-0000-4000-9000-000000000048',
   false, now() - interval '6 days' + interval '22 minutes'),
  ('44444444-4444-4444-8444-444444444444', 'claim_submitted', 'Klaim baru menunggu verifikasi',
   'Dimas Prakoso mengklaim Kunci motor.', '/security/klaim/00000000-0000-4000-9000-000000000047',
   false, now() - interval '6 days' + interval '29 minutes'),
  ('44444444-4444-4444-8444-444444444444', 'claim_submitted', 'Klaim baru menunggu verifikasi',
   'Bagus Wicaksono mengklaim Botol minum biru.', '/security/klaim/00000000-0000-4000-9000-000000000046',
   false, now() - interval '6 days' + interval '35 minutes'),
  ('55555555-5555-4555-8555-555555555555', 'system', '3 laporan menunggu moderasi',
   'Antrian moderasi berisi 3 laporan baru.', '/admin', false, now() - interval '3 minutes'),
  ('33333333-3333-4333-8333-333333333333', 'match', 'Ada barang yang mirip',
   'Botol minum biru cocok 84% dengan laporanmu.', '/laporan/00000000-0000-4000-8000-000000000359/rekomendasi',
   true, now() - interval '5 days');

-- ---------- AUDIT LOG ----------
insert into public.audit_logs (actor_id, actor_name, actor_role, action, entity_type, entity_id, before_data, after_data, metadata, created_at) values
  ('44444444-4444-4444-8444-444444444444', 'Petugas Shift Pagi', 'security', 'Serah terima barang', 'barang', 'TM-0261',
   '{"status":"Diklaim"}', '{"status":"Diserahkan"}', '{"penerima":"R. A."}', now() - interval '7 hours'),
  ('44444444-4444-4444-8444-444444444444', 'Petugas Shift Pagi', 'security', 'Setujui klaim', 'klaim', 'KL-0048',
   '{"status":"Menunggu verifikasi"}', '{"status":"Disetujui"}', '{"catatan":"Ciri khusus cocok."}', now() - interval '8 hours'),
  ('11111111-1111-4111-8111-111111111111', 'Rina Amelia', 'mahasiswa', 'Ajukan klaim', 'klaim', 'KL-0048',
   null, '{"status":"Menunggu verifikasi"}', '{}', now() - interval '8 hours 20 minutes'),
  ('55555555-5555-4555-8555-555555555555', 'Admin Kampus', 'admin', 'Setujui moderasi', 'laporan', 'LP-0262',
   '{"status":"Menunggu moderasi"}', '{"status":"Tayang","match":1}', '{}', now() - interval '9 hours'),
  ('11111111-1111-4111-8111-111111111111', 'Rina Amelia', 'mahasiswa', 'Buat laporan', 'laporan', 'LP-0262',
   null, '{"status":"Menunggu moderasi"}', '{}', now() - interval '9 hours 10 minutes'),
  ('55555555-5555-4555-8555-555555555555', 'Admin Kampus', 'admin', 'Ekspor laporan', 'rekap', 'PDF',
   null, null, '{"periode":"01 Nov – 03 Des 2026","jumlah":128}', now() - interval '10 hours'),
  ('44444444-4444-4444-8444-444444444444', 'Petugas Shift Pagi', 'security', 'Masuk aplikasi', 'sesi', null,
   null, null, '{"perangkat":"Chrome / PC"}', now() - interval '10 hours 30 minutes');
