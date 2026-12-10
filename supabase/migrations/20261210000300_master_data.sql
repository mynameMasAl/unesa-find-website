-- Master data wajib untuk production (dijalankan via supabase db push).
insert into public.categories (id, name, slug, icon, sort_order) overriding system value values
  (1, 'Dompet / uang tunai', 'dompet', 'wallet', 1),
  (2, 'Botol / tumbler', 'botol', 'bottle', 2),
  (3, 'Elektronik', 'elektronik', 'device', 3),
  (4, 'Kunci', 'kunci', 'key', 4),
  (5, 'Tas & ransel', 'tas', 'bag', 5),
  (6, 'Pakaian', 'pakaian', 'shirt', 6),
  (7, 'Buku & alat tulis', 'buku', 'book', 7),
  (8, 'Kartu identitas', 'kartu', 'card', 8),
  (9, 'Aksesori', 'aksesori', 'glasses', 9),
  (10, 'Lainnya', 'lainnya', 'package', 10)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  icon = excluded.icon,
  sort_order = excluded.sort_order;
select setval(pg_get_serial_sequence('public.categories', 'id'), 10, true);

insert into public.locations (id, campus, name, kind) overriding system value values
  (1, 'Kampus Ketintang', 'Perpustakaan Pusat', 'gedung'),
  (2, 'Kampus Ketintang', 'Kantin FT', 'kantin'),
  (3, 'Kampus Ketintang', 'Masjid Kampus', 'masjid'),
  (4, 'Kampus Ketintang', 'Parkir Teknik', 'parkir'),
  (5, 'Kampus Ketintang', 'Gedung A1', 'gedung'),
  (6, 'Kampus Ketintang', 'Gedung A5', 'gedung'),
  (7, 'Kampus Ketintang', 'Rektorat', 'gedung'),
  (8, 'Kampus Ketintang', 'Lapangan Basket', 'lapangan'),
  (9, 'Kampus Lidah Wetan', 'Gedung Olahraga', 'gedung'),
  (10, 'Kampus Lidah Wetan', 'Perpustakaan Lidah Wetan', 'gedung'),
  (11, 'Kampus Lidah Wetan', 'Kantin Lidah Wetan', 'kantin'),
  (12, 'Kampus Lidah Wetan', 'Parkir Utama', 'parkir')
on conflict (id) do update set
  campus = excluded.campus,
  name = excluded.name,
  kind = excluded.kind;
select setval(pg_get_serial_sequence('public.locations', 'id'), 12, true);

insert into public.app_settings (key, value, description) values
  ('matching', '{"threshold": 50, "high": 70}', 'Ambang skor matching dan label kemiripan tinggi'),
  ('archive', '{"days": 30}', 'Arsip otomatis barang Diserahkan'),
  ('report_limit', '{"per_day": 10}', 'Batas laporan per pengguna per hari')
on conflict (key) do update set value = excluded.value, description = excluded.description;
