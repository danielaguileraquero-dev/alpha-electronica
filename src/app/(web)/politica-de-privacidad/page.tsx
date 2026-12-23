import type { Metadata } from "next";
import Link from "next/link";
import { DatosTitular } from "@/components/web/legal/datos-titular";
import { PaginaLegal } from "@/components/web/legal/pagina-legal";
import { NEGOCIO } from "@/config/negocio";
import { metadataPagina } from "@/lib/seo";

const title = "Política de privacidad";
const description =
  "Política de privacidad de Alpha Electrónica: qué datos tratamos, con qué finalidad y qué derechos tienes como usuario.";

export const metadata: Metadata = metadataPagina({ titulo: title, descripcion: description });

export default function PoliticaDePrivacidadPage() {
  return (
    <PaginaLegal
      titulo="Política de Privacidad"
      fechaActualizacion="23 de diciembre de 2026"
    >
      <p>
        En Alpha Electrónica tratamos los datos personales con el máximo
        respeto a la normativa vigente. Esta Política de Privacidad explica
        qué datos tratamos, con qué finalidad y qué derechos tienes. Puedes
        consultar también nuestro <Link href="/aviso-legal">Aviso Legal</Link>{" "}
        y nuestra{" "}
        <Link href="/politica-de-cookies">Política de Cookies</Link>.
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <DatosTitular etiqueta="Responsable" />

      <h2>2. Qué datos tratamos y de dónde proceden</h2>
      <p>
        La web no dispone de formularios de contacto públicos; el contacto
        con Alpha Electrónica se realiza de forma directa (teléfono,
        WhatsApp o correo electrónico). El único tratamiento de datos a
        través de la web se produce en el <strong>portal de servicios
        técnicos</strong>, un área de acceso privado a la que los servicios
        técnicos colaboradores acceden con credenciales facilitadas por
        Alpha Electrónica. En ese contexto se tratan datos identificativos y
        de contacto de los servicios técnicos, así como la información de
        las reparaciones gestionadas (equipos, estados, presupuestos).
      </p>
      <p>
        Si el usuario contacta por teléfono, WhatsApp o email, se tratarán
        los datos que facilite voluntariamente para atender su solicitud.
      </p>

      <h2>3. Finalidad: para qué usamos los datos</h2>
      <ul>
        <li>
          Prestar y gestionar el servicio de reparación y su seguimiento a
          través del portal (órdenes, estados, presupuestos).
        </li>
        <li>Gestionar el acceso de los servicios técnicos al portal privado.</li>
        <li>
          Atender consultas y solicitudes recibidas por teléfono, WhatsApp o
          correo.
        </li>
      </ul>
      <p>No se realizan envíos comerciales no solicitados (no hay newsletter ni SPAM).</p>

      <h2>4. Base legal (legitimación)</h2>
      <p>
        La ejecución de la relación de servicio con los servicios técnicos
        colaboradores, el interés legítimo en atender consultas, y, en su
        caso, el consentimiento del interesado. Cumplimiento de obligaciones
        legales cuando proceda.
      </p>

      <h2>5. Destinatarios: con quién compartimos los datos</h2>
      <p>
        No se ceden datos a terceros con fines comerciales. Para prestar el
        servicio, se utilizan proveedores tecnológicos que actúan como
        encargados de tratamiento, con las debidas garantías:
      </p>
      <ul>
        <li>Alojamiento de la base de datos del portal (Supabase).</li>
        <li>
          Alojamiento del sitio web en un servidor de OVHcloud situado en la
          Unión Europea (Francia).
        </li>
        <li>
          Envío de los avisos por correo electrónico a los servicios técnicos,
          como el aviso de presupuesto enviado o de aparato listo para recoger
          (Resend).
        </li>
        <li>
          Registro de los errores técnicos de la web para poder corregirlos
          (Sentry). Solo se envía información técnica del fallo, sin datos
          personales de los usuarios del portal.
        </li>
        <li>
          Servicios de mapas integrados (Google Maps), que pueden tratar
          datos de navegación al visualizar el mapa.
        </li>
      </ul>
      <p>Solo se comunicarán datos a terceros por obligación legal.</p>

      <h2>6. Conservación</h2>
      <p>
        Los datos se conservan mientras se mantenga la relación de servicio
        y, posteriormente, durante los plazos legales de prescripción
        aplicables, tras los cuales se suprimen de forma segura.
      </p>

      <h2>7. Derechos</h2>
      <p>
        El interesado puede ejercer los derechos de acceso, rectificación,
        supresión, limitación del tratamiento, oposición, portabilidad y
        retirada del consentimiento, escribiendo a {NEGOCIO.email}. Se
        responderá en el plazo de un mes
        (prorrogable según complejidad). Asimismo, puede presentar una
        reclamación ante la Agencia Española de Protección de Datos (AEPD,
        www.aepd.es) si considera vulnerados sus derechos.
      </p>

      <h2>8. Seguridad</h2>
      <p>
        Alpha Electrónica aplica medidas técnicas y organizativas apropiadas
        para proteger la confidencialidad, integridad y disponibilidad de
        los datos. El acceso al portal está protegido por credenciales y
        control de acceso por roles.
      </p>

      <h2>9. Cambios en la política</h2>
      <p>
        Alpha Electrónica se reserva el derecho a modificar esta política
        para adaptarla a novedades legislativas o jurisprudenciales.
      </p>
    </PaginaLegal>
  );
}
