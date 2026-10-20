import type { Metadata } from "next";
import Link from "next/link";
import { PaginaLegal } from "@/components/web/legal/pagina-legal";
import { NEGOCIO } from "@/config/negocio";
import { metadataPagina } from "@/lib/seo";

const title = "Política de cookies";
const description =
  "Política de cookies de Alpha Electrónica: qué cookies técnicas y de terceros utiliza el sitio web y cómo gestionarlas.";

export const metadata: Metadata = metadataPagina({ titulo: title, descripcion: description });

export default function PoliticaDeCookiesPage() {
  return (
    <PaginaLegal titulo="Política de Cookies" fechaActualizacion="20 de octubre de 2026">
      <h2>1. ¿Qué son las cookies?</h2>
      <p>
        Las cookies son pequeños archivos que un sitio web guarda en el dispositivo del usuario
        (ordenador, móvil o tablet) al navegar por él. Sirven para que el sitio funcione
        correctamente o para obtener información sobre cómo se navega por él.
      </p>

      <h2>2. ¿Qué tipos de cookies utiliza este sitio web?</h2>
      <p>
        Las cookies se clasifican según su finalidad. En el caso de{" "}
        <strong>{NEGOCIO.dominio}</strong>, se utilizan los siguientes tipos:
      </p>
      <p>
        <strong>Cookies técnicas o necesarias (propias):</strong> imprescindibles para el
        funcionamiento del sitio. En concreto, son las que gestionan la sesión y la autenticación en
        el <strong>portal de servicios técnicos</strong> (inicio de sesión, mantener la sesión
        iniciada y el control de acceso por roles). La autenticación del portal utiliza Supabase
        Auth. Estas cookies no requieren consentimiento y no pueden desactivarse sin afectar al
        funcionamiento del portal.
      </p>
      <p>
        <strong>Cookies de terceros (Google Maps):</strong> la web puede mostrar mapas de Google
        Maps en las páginas de Inicio y Contacto con la ubicación del taller. Si se carga el mapa,
        Google puede instalar sus propias cookies para su funcionamiento. Estas cookies no son
        necesarias para el resto del sitio y{" "}
        <strong>solo se cargan si las aceptas</strong> (ver apartado 3).
      </p>
      <p>
        Además, el sitio guarda en tu navegador (almacenamiento local, no una cookie) tu decisión
        sobre las cookies de terceros, para no volver a preguntarte en cada visita.
      </p>

      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Cookie</th>
              <th>Titular</th>
              <th>Finalidad</th>
              <th>Tipo</th>
              <th>Duración</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Cookies de sesión del portal</td>
              <td>{NEGOCIO.nombre} (propia)</td>
              <td>
                Mantener la sesión iniciada y gestionar el control de acceso por roles en el portal
                de servicios técnicos
              </td>
              <td>Técnica</td>
              <td>Sesión (hasta el cierre de sesión o su expiración)</td>
            </tr>
            <tr>
              <td>
                <code>cookie-consent</code> (almacenamiento local)
              </td>
              <td>{NEGOCIO.nombre} (propia)</td>
              <td>Recordar si has aceptado o rechazado las cookies de terceros</td>
              <td>Técnica</td>
              <td>Hasta que la borres o cambies tu elección</td>
            </tr>
            <tr>
              <td>Cookies de Google Maps</td>
              <td>Google</td>
              <td>Cargar y mostrar el mapa incrustado con la ubicación del taller</td>
              <td>Terceros (solo con consentimiento)</td>
              <td>Variable, según lo establecido por Google</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>3. Consentimiento</h2>
      <p>
        La primera vez que visitas el sitio aparece un aviso de cookies con tres opciones con el
        mismo peso: <strong>Aceptar</strong>, <strong>Rechazar</strong> y{" "}
        <strong>Configurar</strong> (que trae a esta página).
      </p>
      <ul>
        <li>
          Si <strong>aceptas</strong>, los mapas de Google Maps se cargan en las páginas de Inicio
          y Contacto.
        </li>
        <li>
          Si <strong>rechazas</strong>, el mapa no se carga y en su lugar se muestra un aviso con un
          enlace para abrir la ubicación directamente en Google Maps (y un botón para aceptar las
          cookies desde ahí, si cambias de opinión). El resto del sitio funciona igual.
        </li>
      </ul>
      <p>
        Las cookies técnicas del portal se instalan siempre, porque sin ellas no se puede iniciar
        sesión.
      </p>
      <p>
        Puedes cambiar tu decisión en cualquier momento desde el enlace{" "}
        <strong>&ldquo;Configurar cookies&rdquo;</strong> del pie de página, que vuelve a mostrar
        el aviso.
      </p>

      <h2>4. ¿Cómo gestionar o eliminar las cookies?</h2>
      <p>
        Además del aviso de cookies, puedes configurar o eliminar las cookies directamente desde la
        configuración de tu navegador. Cada navegador tiene su propia sección de configuración de
        cookies y privacidad:
      </p>
      <ul>
        <li>Google Chrome</li>
        <li>Mozilla Firefox</li>
        <li>Safari</li>
        <li>Microsoft Edge</li>
      </ul>
      <p>
        Consulta el menú de ayuda o configuración de tu navegador para encontrar la sección
        correspondiente.
      </p>

      <h2>5. Cambios en la política de cookies</h2>
      <p>
        {NEGOCIO.nombre} podrá actualizar esta Política de Cookies para adaptarla a cambios
        normativos o técnicos.
      </p>
      <p>
        Para más información sobre el tratamiento de datos, consulta nuestra{" "}
        <Link href="/politica-de-privacidad">Política de Privacidad</Link> y nuestro{" "}
        <Link href="/aviso-legal">Aviso Legal</Link>. También puedes escribirnos a{" "}
        {NEGOCIO.email}.
      </p>
    </PaginaLegal>
  );
}
