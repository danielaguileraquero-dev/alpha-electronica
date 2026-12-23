# Alpha Electrónica

Web y sistema de gestión de reparaciones para un taller de electrónica real de Santa Cruz de Tenerife: web pública, panel de administración para el taller y portal privado para los servicios técnicos que le envían aparatos.

![CI](https://github.com/danielaguileraquero-dev/alpha-electronica/actions/workflows/ci.yml/badge.svg) ![Test e2e](https://github.com/danielaguileraquero-dev/alpha-electronica/actions/workflows/e2e.yml/badge.svg)

![Listado de órdenes del panel del taller](docs/capturas/panel-ordenes.webp)

<table>
  <tr>
    <td><img src="docs/capturas/ficha-orden.webp" alt="Ficha de una orden con el aviso de garantía y el historial"><br><sub>Ficha de la orden: aviso de garantía, datos, estado e historial</sub></td>
    <td><img src="docs/capturas/resumen.webp" alt="Resumen mensual con gráfico de cobrado"><br><sub>Resumen mensual con el cobrado de los últimos 12 meses</sub></td>
  </tr>
  <tr>
    <td><img src="docs/capturas/portal.webp" alt="Portal del servicio técnico con sus órdenes"><br><sub>Portal del servicio técnico: lo pendiente y sus órdenes</sub></td>
    <td><img src="docs/capturas/portal-ficha.webp" alt="Presupuesto pendiente de respuesta en el portal"><br><sub>Respuesta a un presupuesto desde el portal</sub></td>
  </tr>
  <tr>
    <td><img src="docs/capturas/inicio.webp" alt="Página de inicio de la web pública"><br><sub>Web pública</sub></td>
    <td align="center"><img src="docs/capturas/movil.webp" alt="Página de inicio en el móvil" width="220"><br><sub>La web en el móvil</sub></td>
  </tr>
</table>

<sub>Las capturas usan datos de ejemplo inventados (`npm run demo:datos`), no datos reales del taller.</sub>

## Estado

**Publicada en [alphaelectronica.es](https://alphaelectronica.es)** desde diciembre de 2026 y en uso diario por el taller.

- **Avisos por email** con Resend (presupuesto enviado y aparato listo para recoger), con el dominio del cliente verificado.
- **Monitorización de errores** con Sentry (servidor, navegador y todo lo que pasa por `registrarError`), sin datos personales.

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

`npm run test:e2e` abre un navegador y recorre el flujo principal: el admin crea una orden y envía un presupuesto, y el servicio técnico lo acepta desde su portal. Crea datos reales, así que **se ejecuta contra un proyecto de Supabase solo de pruebas** (con `supabase/schema.sql` aplicado), con sus claves en `.env.test.local` (ver `e2e/entorno.ts`). Los usuarios de prueba se crean solos. El test se niega a arrancar si detecta las claves de producción. En GitHub Actions se ejecuta en cada push a `main` y dos veces por semana ([`e2e.yml`](.github/workflows/e2e.yml)), con esas mismas variables guardadas como _secrets_ del repositorio. Las ejecuciones programadas evitan que el plan gratuito de Supabase pause el proyecto de pruebas por falta de uso.

### Datos de ejemplo

`npm run demo:datos` llena ese mismo proyecto de pruebas con servicios técnicos y órdenes inventados (en todos los estados, con presupuestos, historial y precintos), y `npm run dev:pruebas` arranca la web contra él en `http://localhost:3100`. Así se puede enseñar la aplicación, y hacer capturas, sin datos reales.

## Despliegue

La web se ejecuta en un servidor Ubuntu propio de OVHcloud (Public Cloud, en Francia), sin plataformas gestionadas:

- **Node.js 22** con `next start`, mantenido en marcha por **PM2** (se reinicia solo si se cae o si se reinicia el servidor).
- **Nginx** delante, como proxy inverso hacia el puerto 3000.
- **HTTPS** con Let's Encrypt (Certbot), con renovación automática.
- **Cortafuegos** (`ufw`) con solo SSH, HTTP y HTTPS abiertos; acceso SSH solo con clave.
- El dominio y el correo del cliente siguen en su alojamiento de OVHcloud: solo se apuntaron los registros `A` al servidor.

Para publicar una versión nueva basta con hacer push a `main` y ejecutar en el servidor [`scripts/desplegar.sh`](scripts/desplegar.sh), que descarga los cambios, instala, compila y reinicia la web.

El proyecto de Supabase está en el plan gratuito, que se pausa tras una semana sin actividad. Para que no ocurra en vacaciones, una tarea programada (`cron`) del servidor ejecuta cada tres días [`scripts/mantener-supabase.sh`](scripts/mantener-supabase.sh), que hace una consulta mínima a la base de datos.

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
docs/capturas/          capturas de este README
```

Los componentes que solo usa una ruta viven en su carpeta `_components/`; los compartidos, en `src/components/`. Los tests van junto al archivo que prueban (`x.test.ts`).

## Decisiones técnicas

- **Solo para servicios técnicos, a petición del cliente.** El portal es para las empresas que envían aparatos al taller; los particulares siguen preguntando por WhatsApp. Se planteó una consulta pública para ellos y el cliente prefirió no tenerla.
- **Seguridad en dos capas.** Cada tabla tiene políticas RLS en PostgreSQL (un servicio técnico solo ve sus órdenes y nunca la nota interna ni los presupuestos en borrador), y además cada Server Action comprueba la sesión y el rol antes de hacer nada, como si el RLS no existiera.
- **Operaciones atómicas en la base de datos.** Enviar, retirar o responder un presupuesto y reabrir una orden tocan varias tablas a la vez, así que son funciones de PostgreSQL que se aplican enteras o no se aplican. Antes eran varias llamadas seguidas desde Next.js que podían quedarse a medias.
- **Tipos generados y validación en el servidor.** Los tipos de TypeScript salen de la propia base de datos (`npm run db:tipos`) y todo lo que envía el usuario pasa por un esquema de Zod. Los errores técnicos se registran en un único sitio y al usuario se le enseña un mensaje claro.
- **Contraseñas de los servicios técnicos guardadas.** Los accesos los crea el taller y se entregan a mano; el cliente pidió poder consultarlas cuando alguien la pierde. Se guardan en una tabla aparte que solo puede leer el admin. Es una decisión consciente de negocio, no un descuido.
- **Hora de Canarias en todo.** Las fechas se calculan siempre con la zona `Atlantic/Canary`, porque los servidores suelen trabajar en UTC y a ciertas horas darían el día equivocado.

## Autor

**Daniel Aguilera Quero**

- GitHub: [danielaguileraquero-dev](https://github.com/danielaguileraquero-dev)
- Web: [danielaguileraquero.dev](https://danielaguileraquero.dev)
- LinkedIn: [danielaguileraquero](https://www.linkedin.com/in/danielaguileraquero/)

## Licencia

Código publicado con permiso del cliente para mostrar el trabajo. Todos los derechos reservados: no se permite reutilizarlo sin autorización.
