-- Alpha Electrónica — esquema de base de datos
--
-- Instalación desde cero: ejecutar entero en el SQL Editor de un proyecto
-- Supabase nuevo. Refleja el estado de producción, salvo las excepciones del
-- histórico importado de Excel, que solo existen allí (ver migraciones/).

-- ============================================================
-- Extensiones
-- ============================================================
create extension if not exists "pgcrypto";

-- ============================================================
-- Enums
-- ============================================================
create type rol_usuario as enum ('admin', 'cliente');

create type estado_orden as enum (
  'entrada',
  'presupuestado',
  'aceptado',
  'rechazado',
  'en_reparacion',
  'terminado',
  'entregado',
  'sin_reparacion',
  'devolucion',
  'punto_limpio'
);

create type estado_presupuesto as enum (
  'borrador',
  'pendiente',
  'aceptado',
  'rechazado'
);

-- ============================================================
-- Tablas
-- ============================================================

create table talleres (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  email text,
  telefono text,
  direccion text,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol rol_usuario not null default 'cliente',
  taller_id uuid references talleres (id),
  nombre text,
  creado_en timestamptz not null default now()
);

create table ordenes (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity,
  taller_id uuid not null references talleres (id),
  ref_cliente text,
  fecha_entrada date not null default current_date,
  descripcion text not null,
  num_serie text,
  averia text,
  reparacion text,
  estado estado_orden not null default 'entrada',
  fecha_salida date,
  monto_final numeric(10, 2),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create index idx_ordenes_taller_id on ordenes (taller_id);
create index idx_ordenes_estado on ordenes (estado);
create index idx_ordenes_num_serie on ordenes (num_serie);

-- Tabla aparte a propósito: ningún `select *` sobre `ordenes` puede filtrar
-- las notas internas a un cliente.
create table ordenes_notas (
  orden_id uuid primary key references ordenes (id) on delete cascade,
  nota text,
  actualizado_en timestamptz not null default now()
);

-- Contraseñas que genera el admin y entrega a mano a cada servicio técnico.
-- Los usuarios no pueden cambiarlas, así que el admin necesita consultarlas
-- cuando alguien la pierde. Tabla aparte y solo visible para el admin.
create table credenciales (
  perfil_id uuid primary key references perfiles (id) on delete cascade,
  password text not null,
  actualizado_en timestamptz not null default now()
);

create table precintos (
  id uuid primary key default gen_random_uuid(),
  orden_id uuid not null references ordenes (id) on delete cascade,
  codigo text not null,
  creado_en timestamptz not null default now()
);

create index idx_precintos_orden_id on precintos (orden_id);
create index idx_precintos_codigo on precintos (codigo);

create table presupuestos (
  id uuid primary key default gen_random_uuid(),
  orden_id uuid not null references ordenes (id) on delete cascade,
  version int not null default 1,
  estado estado_presupuesto not null default 'borrador',
  enviado_en timestamptz,
  respondido_en timestamptz,
  respondido_por uuid references auth.users (id),
  total_aceptado numeric(10, 2),
  creado_en timestamptz not null default now(),
  unique (orden_id, version)
);

-- Una línea es obligatoria, opcional o alternativa dentro de un grupo
-- (el cliente elige exactamente una por grupo). Nunca obligatoria y con
-- grupo a la vez.
create table presupuesto_lineas (
  id uuid primary key default gen_random_uuid(),
  presupuesto_id uuid not null references presupuestos (id) on delete cascade,
  concepto text not null,
  importe numeric(10, 2) not null default 0,
  grupo text,
  obligatoria boolean not null default false,
  seleccionada boolean not null default false,
  orden_visual int not null default 0
);

create table orden_eventos (
  id uuid primary key default gen_random_uuid(),
  orden_id uuid not null references ordenes (id) on delete cascade,
  estado estado_orden not null,
  nota text,
  creado_por uuid references auth.users (id),
  creado_en timestamptz not null default now()
);

create index idx_orden_eventos_orden_id on orden_eventos (orden_id);

-- ============================================================
-- Funciones auxiliares para RLS
-- (security definer para no entrar en recursión al consultar `perfiles`
-- desde sus propias políticas)
-- ============================================================

create function es_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from perfiles
    where id = auth.uid() and rol = 'admin'
  );
$$;

create function mi_taller()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select taller_id from perfiles where id = auth.uid();
$$;

-- ============================================================
-- Triggers
-- ============================================================

create function set_actualizado_en()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

create trigger trg_ordenes_actualizado_en
before update on ordenes
for each row
execute function set_actualizado_en();

create function registrar_evento_orden()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') or (new.estado is distinct from old.estado) then
    insert into orden_eventos (orden_id, estado, creado_por)
    values (new.id, new.estado, auth.uid());
  end if;
  return new;
end;
$$;

create trigger trg_ordenes_evento
after insert or update of estado on ordenes
for each row
execute function registrar_evento_orden();

-- ============================================================
-- RPC: responder_presupuesto
-- Única vía por la que un cliente acepta o rechaza un presupuesto. Deja
-- constancia de quién respondió y cuándo: la cuenta del taller es
-- compartida y esto es el respaldo si luego se discute la factura.
-- ============================================================

create function responder_presupuesto(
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

-- ============================================================
-- RPC: decidir_destino
-- Tras rechazar un presupuesto, el cliente decide si recoge el aparato
-- (devolucion) o lo deja para reciclar (punto_limpio).
-- ============================================================

create function decidir_destino(p_orden_id uuid, p_recoge boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_orden ordenes%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Sin sesión';
  end if;

  select * into v_orden from ordenes where id = p_orden_id;

  if not found then
    raise exception 'Orden no encontrada';
  end if;

  if v_orden.estado <> 'rechazado' then
    raise exception 'Esta orden no está pendiente de decidir destino';
  end if;

  if not es_admin() and mi_taller() is distinct from v_orden.taller_id then
    raise exception 'No autorizado';
  end if;

  update ordenes
  set estado = case when p_recoge then 'devolucion' else 'punto_limpio' end::estado_orden
  where id = p_orden_id;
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
create function guardar_lineas_presupuesto(p_presupuesto_id uuid, p_lineas jsonb)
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
create function enviar_presupuesto(p_presupuesto_id uuid)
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
create function retirar_presupuesto(p_presupuesto_id uuid)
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
create function reabrir_orden(p_orden_id uuid, p_motivo text)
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

-- Resumen mensual del panel: entradas, entregas y cobrado de los últimos
-- p_meses meses (hora de Canarias), con ceros en los meses sin movimiento.
create function resumen_mensual(p_meses int default 12)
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

-- Las RPC solo pueden llamarlas usuarios con sesión; las del panel, además,
-- comprueban dentro que quien llama es admin.
revoke execute on function responder_presupuesto(uuid, boolean, uuid[]) from public, anon;
revoke execute on function decidir_destino(uuid, boolean) from public, anon;
revoke execute on function guardar_lineas_presupuesto(uuid, jsonb) from public, anon;
revoke execute on function enviar_presupuesto(uuid) from public, anon;
revoke execute on function retirar_presupuesto(uuid) from public, anon;
revoke execute on function reabrir_orden(uuid, text) from public, anon;
revoke execute on function resumen_mensual(int) from public, anon;

grant execute on function responder_presupuesto(uuid, boolean, uuid[]) to authenticated;
grant execute on function decidir_destino(uuid, boolean) to authenticated;
grant execute on function guardar_lineas_presupuesto(uuid, jsonb) to authenticated;
grant execute on function enviar_presupuesto(uuid) to authenticated;
grant execute on function retirar_presupuesto(uuid) to authenticated;
grant execute on function reabrir_orden(uuid, text) to authenticated;
grant execute on function resumen_mensual(int) to authenticated;

-- ============================================================
-- RLS
-- ============================================================

alter table talleres enable row level security;
alter table perfiles enable row level security;
alter table ordenes enable row level security;
alter table ordenes_notas enable row level security;
alter table credenciales enable row level security;
alter table precintos enable row level security;
alter table presupuestos enable row level security;
alter table presupuesto_lineas enable row level security;
alter table orden_eventos enable row level security;

-- talleres
create policy talleres_admin_all on talleres
  for all using (es_admin()) with check (es_admin());

create policy talleres_cliente_select on talleres
  for select using (id = mi_taller());

-- perfiles
create policy perfiles_admin_all on perfiles
  for all using (es_admin()) with check (es_admin());

create policy perfiles_propio_select on perfiles
  for select using (id = auth.uid());

create policy "cliente ve perfiles de su taller" on perfiles
  for select using (taller_id is not null and taller_id = mi_taller());

-- ordenes
create policy ordenes_admin_all on ordenes
  for all using (es_admin()) with check (es_admin());

create policy ordenes_cliente_select on ordenes
  for select using (taller_id = mi_taller());

-- ordenes_notas: solo admin
create policy ordenes_notas_admin_all on ordenes_notas
  for all using (es_admin()) with check (es_admin());

-- credenciales: solo admin
create policy "admin gestiona credenciales" on credenciales
  for all using (es_admin()) with check (es_admin());

-- precintos
create policy precintos_admin_all on precintos
  for all using (es_admin()) with check (es_admin());

create policy precintos_cliente_select on precintos
  for select using (
    exists (
      select 1 from ordenes
      where ordenes.id = precintos.orden_id
      and ordenes.taller_id = mi_taller()
    )
  );

-- orden_eventos
create policy orden_eventos_admin_all on orden_eventos
  for all using (es_admin()) with check (es_admin());

create policy orden_eventos_cliente_select on orden_eventos
  for select using (
    exists (
      select 1 from ordenes
      where ordenes.id = orden_eventos.orden_id
      and ordenes.taller_id = mi_taller()
    )
  );

-- presupuestos: el cliente no ve los borradores
create policy presupuestos_admin_all on presupuestos
  for all using (es_admin()) with check (es_admin());

create policy presupuestos_cliente_select on presupuestos
  for select using (
    estado <> 'borrador'
    and exists (
      select 1 from ordenes
      where ordenes.id = presupuestos.orden_id
      and ordenes.taller_id = mi_taller()
    )
  );

-- presupuesto_lineas: mismo criterio, a través del presupuesto
create policy presupuesto_lineas_admin_all on presupuesto_lineas
  for all using (es_admin()) with check (es_admin());

create policy presupuesto_lineas_cliente_select on presupuesto_lineas
  for select using (
    exists (
      select 1 from presupuestos
      join ordenes on ordenes.id = presupuestos.orden_id
      where presupuestos.id = presupuesto_lineas.presupuesto_id
      and presupuestos.estado <> 'borrador'
      and ordenes.taller_id = mi_taller()
    )
  );

-- ============================================================
-- Fotos del aparato (Storage)
-- Bucket privado `fotos-ordenes` con una carpeta por orden, la tabla que las
-- registra y sus permisos: el admin todo; cada servicio técnico solo ve las
-- de sus órdenes.
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'fotos-ordenes',
  'fotos-ordenes',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create table ordenes_fotos (
  id uuid primary key default gen_random_uuid(),
  orden_id uuid not null references ordenes (id) on delete cascade,
  ruta text not null unique,
  creado_en timestamptz not null default now(),
  creado_por uuid references auth.users (id) default auth.uid()
);

create index idx_ordenes_fotos_orden_id on ordenes_fotos (orden_id);

alter table ordenes_fotos enable row level security;

create policy ordenes_fotos_admin_all on ordenes_fotos
  for all using (es_admin()) with check (es_admin());

create policy ordenes_fotos_cliente_select on ordenes_fotos
  for select using (
    exists (
      select 1 from ordenes
      where ordenes.id = ordenes_fotos.orden_id
      and ordenes.taller_id = mi_taller()
    )
  );

-- Los archivos del bucket, con el mismo criterio que la tabla. El primer
-- tramo de la ruta es el id de la orden.
create policy fotos_ordenes_admin_all on storage.objects
  for all to authenticated
  using (bucket_id = 'fotos-ordenes' and public.es_admin())
  with check (bucket_id = 'fotos-ordenes' and public.es_admin());

create policy fotos_ordenes_cliente_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'fotos-ordenes'
    and exists (
      select 1 from public.ordenes o
      where o.id::text = (storage.foldername(name))[1]
      and o.taller_id = public.mi_taller()
    )
  );
