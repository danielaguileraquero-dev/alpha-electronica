-- 002 · Funciones atómicas del panel y correcciones de seguridad
--
-- Aplicar a mano, entero, en el SQL Editor de Supabase. Va dentro de una
-- transacción: si algo falla, no se aplica nada.
--
-- Compatible con el código que hay ahora en producción: solo añade funciones
-- nuevas y reemplaza dos existentes sin cambiar su firma.
--
-- 1. responder_presupuesto: al aceptar, exige en la propia base de datos
--    exactamente una línea elegida por grupo de alternativas (hasta ahora
--    solo lo comprobaba la Server Action).
-- 2. set_actualizado_en: search_path fijo, como el resto de funciones.
-- 3. RPC nuevas del panel: guardar_lineas_presupuesto, enviar_presupuesto,
--    retirar_presupuesto y reabrir_orden.

begin;

create or replace function responder_presupuesto(
  p_presupuesto_id uuid,
  p_aceptado boolean,
  p_lineas uuid[]
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_presupuesto presupuestos%rowtype;
  v_orden ordenes%rowtype;
  v_total numeric(10, 2);
  v_grupo_incompleto text;
  v_nuevo_estado_presupuesto estado_presupuesto;
  v_nuevo_estado_orden estado_orden;
begin
  if auth.uid() is null then
    raise exception 'Sin sesión';
  end if;

  select * into v_presupuesto from presupuestos where id = p_presupuesto_id;

  if not found then
    raise exception 'Presupuesto % no encontrado', p_presupuesto_id;
  end if;

  if v_presupuesto.estado <> 'pendiente' then
    raise exception 'El presupuesto no está pendiente de respuesta';
  end if;

  select * into v_orden from ordenes where id = v_presupuesto.orden_id;

  if not es_admin() and mi_taller() is distinct from v_orden.taller_id then
    raise exception 'No autorizado';
  end if;

  -- Al aceptar, cada grupo de alternativas tiene que tener exactamente una
  -- línea elegida. La Server Action ya lo comprueba, pero la RPC se puede
  -- llamar directamente con cualquier sesión de cliente.
  if p_aceptado then
    select grupo into v_grupo_incompleto
    from presupuesto_lineas
    where presupuesto_id = p_presupuesto_id and grupo is not null
    group by grupo
    having count(*) filter (where id = any (coalesce(p_lineas, '{}'))) <> 1
    limit 1;

    if found then
      raise exception 'Hay que elegir exactamente una opción del grupo "%"', v_grupo_incompleto;
    end if;
  end if;

  update presupuesto_lineas
  set seleccionada = (p_aceptado and (obligatoria or id = any (p_lineas)))
  where presupuesto_id = p_presupuesto_id;

  select coalesce(sum(importe), 0) into v_total
  from presupuesto_lineas
  where presupuesto_id = p_presupuesto_id and seleccionada;

  if p_aceptado then
    v_nuevo_estado_presupuesto := 'aceptado';
    v_nuevo_estado_orden := 'aceptado';
  else
    v_nuevo_estado_presupuesto := 'rechazado';
    v_nuevo_estado_orden := 'rechazado';
  end if;

  update presupuestos
  set estado = v_nuevo_estado_presupuesto,
      respondido_en = now(),
      respondido_por = auth.uid(),
      total_aceptado = v_total
  where id = p_presupuesto_id;

  update ordenes
  set estado = v_nuevo_estado_orden
  where id = v_orden.id;
end;
$$;

create or replace function set_actualizado_en()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

-- ============================================================
-- RPC del panel del admin
-- Cada operación que toca varias filas va en una sola función: se aplica
-- entera o no se aplica, sin dejar presupuestos u órdenes a medias.
-- ============================================================

-- Reemplaza todas las líneas de un presupuesto en borrador por las recibidas,
-- en el mismo orden (orden_visual). p_lineas es un array de objetos
-- {concepto, importe, obligatoria, grupo}. Una línea obligatoria nunca tiene
-- grupo.
create or replace function guardar_lineas_presupuesto(p_presupuesto_id uuid, p_lineas jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_estado estado_presupuesto;
begin
  if not es_admin() then
    raise exception 'No autorizado';
  end if;

  if jsonb_typeof(p_lineas) is distinct from 'array' then
    raise exception 'Las líneas tienen que llegar como una lista';
  end if;

  select estado into v_estado
  from presupuestos
  where id = p_presupuesto_id
  for update;

  if not found then
    raise exception 'Presupuesto no encontrado';
  end if;

  if v_estado <> 'borrador' then
    raise exception 'Este presupuesto ya no se puede editar';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_lineas) as l(concepto text)
    where coalesce(trim(l.concepto), '') = ''
  ) then
    raise exception 'Todas las líneas necesitan un concepto';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_lineas) as l(importe numeric)
    where l.importe is null or l.importe < 0
  ) then
    raise exception 'El importe tiene que ser un número igual o mayor que 0';
  end if;

  delete from presupuesto_lineas where presupuesto_id = p_presupuesto_id;

  insert into presupuesto_lineas (
    presupuesto_id, concepto, importe, obligatoria, grupo, orden_visual
  )
  select
    p_presupuesto_id,
    trim(l.concepto),
    l.importe,
    coalesce(l.obligatoria, false),
    case when coalesce(l.obligatoria, false) then null else nullif(trim(l.grupo), '') end,
    (t.posicion - 1)::int
  from jsonb_array_elements(p_lineas) with ordinality as t(linea, posicion)
  cross join lateral jsonb_to_record(t.linea)
    as l(concepto text, importe numeric, obligatoria boolean, grupo text);
end;
$$;

-- Envía un borrador al servicio técnico: pasa a pendiente y la orden a
-- presupuestado.
create or replace function enviar_presupuesto(p_presupuesto_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_presupuesto presupuestos%rowtype;
begin
  if not es_admin() then
    raise exception 'No autorizado';
  end if;

  select * into v_presupuesto
  from presupuestos
  where id = p_presupuesto_id
  for update;

  if not found then
    raise exception 'Presupuesto no encontrado';
  end if;

  if v_presupuesto.estado <> 'borrador' then
    raise exception 'Solo se puede enviar un presupuesto en borrador';
  end if;

  if not exists (
    select 1 from presupuesto_lineas where presupuesto_id = p_presupuesto_id
  ) then
    raise exception 'El presupuesto no tiene ninguna línea';
  end if;

  update presupuestos
  set estado = 'pendiente',
      enviado_en = now()
  where id = p_presupuesto_id;

  update ordenes
  set estado = 'presupuestado'
  where id = v_presupuesto.orden_id;
end;
$$;

-- Retira un presupuesto pendiente: vuelve a borrador y la orden a entrada.
create or replace function retirar_presupuesto(p_presupuesto_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_presupuesto presupuestos%rowtype;
begin
  if not es_admin() then
    raise exception 'No autorizado';
  end if;

  select * into v_presupuesto
  from presupuestos
  where id = p_presupuesto_id
  for update;

  if not found then
    raise exception 'Presupuesto no encontrado';
  end if;

  if v_presupuesto.estado <> 'pendiente' then
    raise exception 'Solo se puede retirar un presupuesto pendiente';
  end if;

  update presupuestos
  set estado = 'borrador',
      enviado_en = null
  where id = p_presupuesto_id;

  update ordenes
  set estado = 'entrada'
  where id = v_presupuesto.orden_id;
end;
$$;

-- Reabre una orden que se quedó parada sin entregarse ni destruirse.
-- - Desde 'entregado' nunca: si el aparato vuelve, es una orden nueva.
-- - Desde 'punto_limpio' tampoco: el aparato ya no existe.
-- El motivo se guarda en el evento que crea el trigger del historial. Si el
-- último presupuesto quedó rechazado, sus líneas se copian a una versión
-- nueva en borrador; el rechazado se conserva como histórico.
create or replace function reabrir_orden(p_orden_id uuid, p_motivo text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_orden ordenes%rowtype;
  v_ultimo presupuestos%rowtype;
  v_nuevo_presupuesto_id uuid;
begin
  if not es_admin() then
    raise exception 'No autorizado';
  end if;

  if coalesce(trim(p_motivo), '') = '' then
    raise exception 'El motivo es obligatorio';
  end if;

  select * into v_orden
  from ordenes
  where id = p_orden_id
  for update;

  if not found then
    raise exception 'Orden no encontrada';
  end if;

  if v_orden.estado = 'entregado' then
    raise exception 'No se puede reabrir una orden entregada: si el aparato vuelve, crea una orden nueva';
  end if;

  if v_orden.estado not in ('rechazado', 'sin_reparacion', 'devolucion') then
    raise exception 'Esta orden no se puede reabrir desde su estado actual';
  end if;

  update ordenes
  set estado = 'entrada',
      fecha_entrada = (now() at time zone 'Atlantic/Canary')::date,
      fecha_salida = null
  where id = p_orden_id;

  update orden_eventos
  set nota = trim(p_motivo)
  where id = (
    select id
    from orden_eventos
    where orden_id = p_orden_id
    order by creado_en desc nulls last
    limit 1
  );

  select * into v_ultimo
  from presupuestos
  where orden_id = p_orden_id
  order by version desc
  limit 1;

  if v_ultimo.estado = 'rechazado' then
    insert into presupuestos (orden_id, version, estado)
    values (p_orden_id, v_ultimo.version + 1, 'borrador')
    returning id into v_nuevo_presupuesto_id;

    insert into presupuesto_lineas (
      presupuesto_id, concepto, importe, grupo, obligatoria, orden_visual
    )
    select v_nuevo_presupuesto_id, concepto, importe, grupo, obligatoria, orden_visual
    from presupuesto_lineas
    where presupuesto_id = v_ultimo.id;
  end if;
end;
$$;

-- Las RPC solo pueden llamarlas usuarios con sesión; las del panel, además,
-- comprueban dentro que quien llama es admin.
revoke execute on function responder_presupuesto(uuid, boolean, uuid[]) from public, anon;
revoke execute on function decidir_destino(uuid, boolean) from public, anon;
revoke execute on function guardar_lineas_presupuesto(uuid, jsonb) from public, anon;
revoke execute on function enviar_presupuesto(uuid) from public, anon;
revoke execute on function retirar_presupuesto(uuid) from public, anon;
revoke execute on function reabrir_orden(uuid, text) from public, anon;

grant execute on function responder_presupuesto(uuid, boolean, uuid[]) to authenticated;
grant execute on function decidir_destino(uuid, boolean) to authenticated;
grant execute on function guardar_lineas_presupuesto(uuid, jsonb) to authenticated;
grant execute on function enviar_presupuesto(uuid) to authenticated;
grant execute on function retirar_presupuesto(uuid) to authenticated;
grant execute on function reabrir_orden(uuid, text) to authenticated;

commit;
