# Alpha Electrónica

Web y sistema de gestión de reparaciones para un taller de electrónica real de Santa Cruz de Tenerife: web pública, panel de administración para el taller y portal privado para los servicios técnicos que le envían aparatos.

![CI](https://github.com/danielaguileraquerodev-ctrl/alpha-electronica/actions/workflows/ci.yml/badge.svg) ![Test e2e](https://github.com/danielaguileraquerodev-ctrl/alpha-electronica/actions/workflows/e2e.yml/badge.svg)

## Estado

**Terminada y funcionando en local**, pendiente de publicar en el hosting y el dominio del cliente.

Próximos pasos:

- **Avisos por email**: ya están programados (presupuesto enviado y aparato listo para recoger), pero desactivados hasta verificar el dominio del cliente en Resend. Para activarlos basta con definir `RESEND_API_KEY` y `EMAIL_REMITENTE` en el servidor y mencionar Resend en la política de privacidad.
- **Consulta pública para particulares**: hoy las órdenes pertenecen solo a servicios técnicos; los particulares preguntan por WhatsApp. Falta definir cómo se registrarían sus reparaciones.
- **Monitorización de errores con Sentry**: ya está integrada (errores del servidor, del navegador y todo lo que pasa por `registrarError`), pero desactivada hasta definir `NEXT_PUBLIC_SENTRY_DSN`. Al activarla hay que mencionar Sentry en la política de privacidad.

## Funcionalidades

**Web pública**

- Páginas de inicio, servicios, restauración arcade, servicios técnicos y contacto.
- Aviso de cookies con aceptar, rechazar y configurar: el mapa de Google solo se carga con consentimiento.
- Aviso legal y políticas de privacidad y cookies.
- SEO: metadatos por página, Open Graph, sitemap, robots y datos estructurados (schema.org) del negocio.

**Panel del taller (admin)**

- Listado de órdenes con indicadores, filtros por estado y servicio técnico, buscador (descripción, nº de serie, referencia, nº de orden o precinto) y paginación.
- Alta de órdenes con aviso si el número de serie ya pasó por el taller (posible garantía).
- Ficha de la orden: datos del aparato, cambio de estado con historial, precintos, fotos del aparato a la entrada, nota interna (nunca visible para el cliente) y reparaciones anteriores del mismo aparato.
- Presupuestos con líneas incluidas, opcionales y alternativas (el cliente elige una por grupo), vista previa, envío y retirada.
- Reabrir órdenes rechazadas o devueltas, copiando el presupuesto rechazado a una versión nueva.
- Resguardo de entrada imprimible.
- Exportación del listado a CSV (respetando los filtros) para abrirlo en Excel.
- Resumen mensual: órdenes entradas, entregadas y total cobrado.
- Gestión de servicios técnicos y de sus accesos.

**Portal de servicios técnicos**

- Listado de sus órdenes con buscador y avisos de lo que tienen pendiente.
- Ficha de cada orden con su estado, historial, precintos y fotos.
- Respuesta a presupuestos eligiendo opciones, y decisión sobre el aparato si lo rechazan (recogerlo o llevarlo al punto limpio).

## Tecnologías

- **Next.js 16** (App Router, Server Components y Server Actions) y **React 19**
- **TypeScript**
- **Supabase**: Auth, PostgreSQL con Row Level Security, funciones RPC y Storage
- **Tailwind CSS 4**
- **Zod** para validar todo lo que llega del usuario
- **Vitest** (tests unitarios) y **Playwright** (test de punta a punta)
- **GitHub Actions**: lint, tests, build y test e2e en cada push

## Cómo ejecutarlo en local

Requisitos: Node 22 y un proyecto de Supabase.

```bash
npm install
cp .env.example .env.local   # y rellenar las claves del proyecto
npm run dev
```

La base de datos se crea ejecutando [`supabase/schema.sql`](supabase/schema.sql) en el SQL Editor de Supabase. En [`supabase/migraciones/`](supabase/migraciones) están los cambios que se han ido aplicando sobre la base de datos real.

Variables de entorno (ver [`.env.example`](.env.example)):

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública (respeta el RLS) |
| `SUPABASE_SECRET_KEY` | Clave secreta, solo en servidor (alta de accesos) |
| `RESEND_API_KEY`, `EMAIL_REMITENTE` | Opcionales: avisos por email |
| `NEXT_PUBLIC_SENTRY_DSN` (y `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` para los source maps) | Opcionales: monitorización de errores con Sentry |

Otros comandos:

```bash
npm test           # tests unitarios (Vitest)
npm run lint
npm run build
npm run db:tipos   # regenera los tipos de TypeScript a partir de la base de datos
npm run test:e2e   # test de punta a punta (ver abajo)
```

### Test de punta a punta

`npm run test:e2e` abre un navegador y recorre el flujo principal: el admin crea una orden y envía un presupuesto, y el servicio técnico lo acepta desde su portal. Crea datos reales, así que **se ejecuta contra un proyecto de Supabase solo de pruebas** (con `supabase/schema.sql` aplicado), con sus claves en `.env.test.local` (ver `e2e/entorno.ts`). Los usuarios de prueba se crean solos. El test se niega a arrancar si detecta las claves de producción. En GitHub Actions se ejecuta en cada push a `main` ([`e2e.yml`](.github/workflows/e2e.yml)), con esas mismas variables guardadas como _secrets_ del repositorio. En el plan gratuito, Supabase pausa los proyectos tras una semana sin uso: si el test no conecta, hay que reactivar el proyecto desde su panel.

### Datos de ejemplo

`npm run demo:datos` llena ese mismo proyecto de pruebas con servicios técnicos y órdenes inventados (en todos los estados, con presupuestos, historial y precintos), y `npm run dev:pruebas` arranca la web contra él en `http://localhost:3100`. Así se puede enseñar la aplicación, y hacer capturas, sin datos reales.

## Estructura

```
src/
  app/
    (web)/              web pública y portal de servicios técnicos (estado-reparacion/)
    admin/              panel del taller: órdenes, servicios técnicos y resumen
  components/
    ui/                 piezas genéricas (diálogos, estilos de formulario)
    web/                web pública: navbar, footer, cookies y secciones reutilizables
    admin/              estructura del panel
    ordenes/            piezas compartidas por panel y portal (estados, presupuestos, fotos)
  config/               datos del negocio y navegación (fuente única)
  lib/                  lógica pura con sus tests, auth, Supabase, email y SEO
  types/                tipos generados de la base de datos
  assets/images/        imágenes optimizadas en WebP
supabase/               esquema completo y migraciones
e2e/                    test de punta a punta con Playwright
scripts/                datos de ejemplo para el proyecto de pruebas
```

Los componentes que solo usa una ruta viven en su carpeta `_components/`; los compartidos, en `src/components/`. Los tests van junto al archivo que prueban (`x.test.ts`).

## Decisiones técnicas

- **Seguridad en dos capas.** Cada tabla tiene políticas RLS en PostgreSQL (un servicio técnico solo ve sus órdenes y nunca la nota interna ni los presupuestos en borrador), y además cada Server Action comprueba la sesión y el rol antes de hacer nada, como si el RLS no existiera.
- **Operaciones atómicas en la base de datos.** Enviar, retirar o responder un presupuesto y reabrir una orden tocan varias tablas a la vez, así que son funciones de PostgreSQL que se aplican enteras o no se aplican. Antes eran varias llamadas seguidas desde Next.js que podían quedarse a medias.
- **Tipos generados y validación en el servidor.** Los tipos de TypeScript salen de la propia base de datos (`npm run db:tipos`) y todo lo que envía el usuario pasa por un esquema de Zod. Los errores técnicos se registran en un único sitio y al usuario se le enseña un mensaje claro.
- **Contraseñas de los servicios técnicos guardadas.** Los accesos los crea el taller y se entregan a mano; el cliente pidió poder consultarlas cuando alguien la pierde. Se guardan en una tabla aparte que solo puede leer el admin. Es una decisión consciente de negocio, no un descuido.
- **Hora de Canarias en todo.** Las fechas se calculan siempre con la zona `Atlantic/Canary`, porque los servidores suelen trabajar en UTC y a ciertas horas darían el día equivocado.

## Autor

**Daniel Aguilera Quero** · [GitHub](https://github.com/danielaguileraquerodev-ctrl)
