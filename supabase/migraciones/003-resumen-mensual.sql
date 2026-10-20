-- 003 · Resumen mensual del panel
--
-- Aplicar a mano, entero, en el SQL Editor de Supabase. Solo añade una
-- función nueva: no cambia nada de lo que ya hay.
--
-- resumen_mensual(p_meses) devuelve, para cada uno de los últimos p_meses
-- meses (el actual incluido, en hora de Canarias):
--   - entradas:   órdenes con fecha de entrada en ese mes;
--   - entregadas: órdenes entregadas con fecha de salida en ese mes;
--   - cobrado:    suma de lo cobrado en esas entregas.
-- Los meses sin movimiento salen con ceros. Solo para el admin.

begin;

create or replace function resumen_mensual(p_meses int default 12)
returns table (mes date, entradas bigint, entregadas bigint, cobrado numeric)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_mes_actual date := date_trunc('month', (now() at time zone 'Atlantic/Canary'))::date;
  v_meses int := least(greatest(coalesce(p_meses, 12), 1), 60);
begin
  if not es_admin() then
    raise exception 'No autorizado';
  end if;

  return query
  with meses as (
    select (v_mes_actual - make_interval(months => n))::date as mes
    from generate_series(0, v_meses - 1) as n
  ),
  entradas as (
    select date_trunc('month', o.fecha_entrada)::date as mes, count(*) as total
    from ordenes o
    where o.fecha_entrada >= (v_mes_actual - make_interval(months => v_meses - 1))::date
    group by 1
  ),
  entregas as (
    select
      date_trunc('month', o.fecha_salida)::date as mes,
      count(*) as total,
      coalesce(sum(o.monto_final), 0) as cobrado
    from ordenes o
    where o.estado = 'entregado'
      and o.fecha_salida >= (v_mes_actual - make_interval(months => v_meses - 1))::date
    group by 1
  )
  select
    m.mes,
    coalesce(e.total, 0),
    coalesce(s.total, 0),
    coalesce(s.cobrado, 0)
  from meses m
  left join entradas e on e.mes = m.mes
  left join entregas s on s.mes = m.mes
  order by m.mes desc;
end;
$$;

revoke execute on function resumen_mensual(int) from public, anon;
grant execute on function resumen_mensual(int) to authenticated;

commit;
