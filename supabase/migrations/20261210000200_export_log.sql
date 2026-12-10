create or replace function public.log_export(
  p_format text,
  p_count int,
  p_filters jsonb default '{}'::jsonb
)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang dapat mengekspor rekap';
  end if;
  perform public.write_audit(
    'Ekspor laporan', 'rekap', upper(p_format),
    null, null,
    jsonb_build_object('format', upper(p_format), 'jumlah', p_count, 'filter', p_filters)
  );
end;
$$;

grant execute on function public.log_export(text, int, jsonb) to authenticated;
