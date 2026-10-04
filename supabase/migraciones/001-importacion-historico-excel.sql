-- 001 · Importación del histórico de Excel (ya aplicada en producción)
--
-- Al pasar a la aplicación las reparaciones antiguas, que se llevaban en un
-- Excel, unas pocas filas no tenían fecha. Para no inventarlas:
--   - `ordenes.fecha_entrada` y `orden_eventos.creado_en` dejan de ser
--     NOT NULL;
--   - un CHECK obliga a que sigan teniendo valor todas las filas excepto esas,
--     identificadas por su id.
-- Los CHECK son NOT VALID: se aplican a las filas nuevas y modificadas sin
-- revalidar la tabla entera.
--
-- Una instalación desde cero (schema.sql) no necesita esta migración: allí
-- las dos columnas siguen siendo NOT NULL.

alter table ordenes
  alter column fecha_entrada drop not null;

alter table ordenes
  add constraint ordenes_fecha_entrada_obligatoria_salvo_historico
  check (
    fecha_entrada is not null
    or id = any (array[
      '86ee6a4d-25a5-52b1-83d6-12fceee159d2',
      '0349e1f0-5da0-5dd7-8b8d-1a5e2cefe26e',
      '68cc150a-6afd-5684-a3de-b2592fe507a7',
      'e6eb0d48-8e6f-5c14-9826-afd0952f0b74',
      '934e7e6a-fbaa-50a8-9a6e-d0a6f9641f00'
    ]::uuid[])
  ) not valid;

alter table orden_eventos
  alter column creado_en drop not null;

alter table orden_eventos
  add constraint orden_eventos_fecha_obligatoria_salvo_historico
  check (
    creado_en is not null
    or id = any (array[
      '992c4df3-759f-50a5-b430-0814a94c2641',
      'fcf51a5a-e979-5e8b-a682-5b25d027816e',
      'a112e1a2-3a21-5315-a30d-bc4f9c0f716d',
      '5743e107-55b1-5633-ab82-c1297884f46f',
      '5c26e659-7efd-50ed-8209-a661e050a291',
      '21445417-44f3-5e14-957c-55126fee51ec',
      '6e44ee13-fec7-5649-96d3-16c64918d2e4',
      '9542be53-f834-55e9-bea9-d69db39b465a',
      'f1a5e34b-36f8-583c-b50e-60314a25bf86',
      '3a21a6f1-10fd-545a-89e0-ac58a345b9b3',
      'e2777e57-9990-5cad-a830-77fa56080c31',
      '4c606921-b6f4-551e-8665-a06fc6fbc877',
      'e1c191bd-9a2a-5774-8ca6-59a7618093d7'
    ]::uuid[])
  ) not valid;
