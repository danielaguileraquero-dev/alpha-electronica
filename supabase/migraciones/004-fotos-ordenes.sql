-- 004 · Fotos del aparato a la entrada
--
-- Aplicar a mano, entero, en el SQL Editor de Supabase. Solo añade cosas
-- nuevas: no cambia nada de lo que ya hay.
--
-- - Bucket privado `fotos-ordenes` en Storage (máx. 8 MB por foto; JPEG,
--   PNG o WebP). Cada foto se guarda en "<id de la orden>/<archivo>".
-- - Tabla `ordenes_fotos` con una fila por foto.
-- - Permisos: el admin puede todo; cada servicio técnico solo puede VER las
--   fotos de las órdenes de su taller. Nadie más.

begin;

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

commit;
