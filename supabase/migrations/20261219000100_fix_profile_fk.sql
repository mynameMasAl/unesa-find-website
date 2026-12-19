-- Perbaiki FK ke profiles agar user bisa dihapus tanpa gagal.
-- Riwayat keputusan klaim & serah terima tetap tersimpan; referensi petugas di-null-kan.

alter table public.claims drop constraint if exists claims_decided_by_fkey;
alter table public.claims
  add constraint claims_decided_by_fkey
  foreign key (decided_by) references public.profiles(id) on delete set null;

alter table public.handovers alter column officer_id drop not null;
alter table public.handovers drop constraint if exists handovers_officer_id_fkey;
alter table public.handovers
  add constraint handovers_officer_id_fkey
  foreign key (officer_id) references public.profiles(id) on delete set null;
