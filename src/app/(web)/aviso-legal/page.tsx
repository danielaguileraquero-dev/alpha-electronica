import type { Metadata } from "next";
import Link from "next/link";
import { DatosTitular } from "@/components/web/legal/datos-titular";
import { PaginaLegal } from "@/components/web/legal/pagina-legal";
import { NEGOCIO } from "@/config/negocio";
import { metadataPagina } from "@/lib/seo";

const title = "Aviso legal";
const description =
  "Aviso legal de Alpha Electrónica: datos identificativos, condiciones de acceso y uso del sitio web, y demás información exigida por la LSSI-CE.";

export const metadata: Metadata = metadataPagina({ titulo: title, descripcion: description });

export default function AvisoLegalPage() {
  return (
    <PaginaLegal titulo="Aviso Legal" fechaActualizacion="24 de agosto de 2026">
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de Servicios de la
        Sociedad de la Información y del Comercio Electrónico (LSSI-CE), se
        informa a los usuarios de los siguientes datos:
      </p>
      <DatosTitular etiqueta="Titular" conWeb />

      <h2>1. Objeto</h2>
      <p>
        Alpha Electrónica (en adelante también &ldquo;el prestador&rdquo;),
        como responsable del sitio web, pone a disposición de los usuarios el
        presente documento, que regula el uso del sitio web
        {NEGOCIO.url}, con el que pretende dar cumplimiento a
        las obligaciones que dispone la Ley 34/2002, de Servicios de la
        Sociedad de la Información y del Comercio Electrónico (LSSICE o
        LSSI), así como informar a todos los usuarios del sitio web respecto
        de cuáles son las condiciones de uso del sitio web.
      </p>
      <p>
        A través de la web, Alpha Electrónica facilita a los usuarios el
        acceso y utilización de diferentes servicios y contenidos puestos a
        disposición a través de la web.
      </p>
      <p>
        Toda persona que acceda a esta web asume el papel de usuario (en
        adelante, el Usuario o los Usuarios), e implica la aceptación total y
        sin reservas de todas y cada una de las disposiciones incluidas en
        este aviso legal, así como de cualesquiera otras disposiciones
        legales que fueran de aplicación.
      </p>
      <p>
        Como usuario, debe leer atentamente este Aviso Legal en cualquiera de
        las ocasiones en que acceda a la web, pues esta puede sufrir
        modificaciones, ya que el prestador se reserva el derecho a
        modificar cualquier tipo de información que pudiera aparecer en la
        web, sin que exista la obligación de preavisar o poner en
        conocimiento de los usuarios estas modificaciones, siendo suficiente
        su publicación en el sitio web del prestador.
      </p>

      <h2>2. Condiciones de acceso y uso de la web</h2>

      <h3>2.1. Carácter gratuito del acceso y uso de la web</h3>
      <p>
        La prestación de los servicios por parte de Alpha Electrónica tiene
        carácter gratuito para todos los Usuarios.
      </p>

      <h3>2.2. Registro de Usuario</h3>
      <p>
        Con carácter general, la prestación de los servicios no exige la
        previa suscripción o registro de los Usuarios. Aun así, Alpha
        Electrónica condiciona el uso de algunos de los servicios a la
        previa cumplimentación del correspondiente registro de Usuario. Este
        registro se efectuará en la forma expresamente indicada en la
        propia sección del servicio.
      </p>

      <h3>2.3. Veracidad de la información</h3>
      <p>
        Toda la información que facilite el Usuario debe ser veraz. A estos
        efectos, el Usuario garantiza la autenticidad de los datos
        comunicados a través de los formularios para la suscripción de los
        servicios. Será responsabilidad del Usuario mantener toda la
        información facilitada a Alpha Electrónica permanentemente
        actualizada, de forma que responda, en cada momento, a su situación
        real. En todo caso, el Usuario será el único responsable de las
        manifestaciones falsas o inexactas que realice y de los perjuicios
        que cause al prestador o a terceros.
      </p>

      <h3>2.4. Menores de edad</h3>
      <p>
        Para el uso de los servicios, los menores de edad deben obtener
        siempre previamente el consentimiento de sus padres, tutores o
        representantes legales, responsables últimos de todos los actos
        realizados por los menores a su cargo. La responsabilidad en la
        determinación de los contenidos concretos a los que acceden los
        menores corresponde a estos, por lo que, si acceden a contenidos no
        apropiados en internet, deberán establecer en sus equipos mecanismos
        —en particular, programas informáticos, filtros y bloqueos— que
        permitan limitar los contenidos disponibles y que, aunque no sean
        infalibles, resultan de especial utilidad para controlar y
        restringir los materiales a los que pueden acceder los menores.
      </p>

      <h3>2.5. Obligación de hacer un uso correcto de la web</h3>
      <p>
        El Usuario se compromete a utilizar la web de conformidad con la Ley
        y el presente Aviso Legal, así como con la moral y las buenas
        costumbres. A tal efecto, el Usuario se abstendrá de utilizar la
        página con finalidades ilícitas o prohibidas, lesivas de derechos e
        intereses de terceros, o que de cualquier forma puedan dañar,
        inutilizar, sobrecargar, deteriorar o impedir la normal utilización
        de equipos informáticos o documentos, archivos y toda clase de
        contenidos almacenados en cualquier equipo informático del
        prestador.
      </p>
      <p>
        En particular, y a título indicativo pero no exhaustivo, el Usuario
        se compromete a no transmitir, difundir o poner a disposición de
        terceros informaciones, datos, contenidos, mensajes, gráficos,
        dibujos, archivos de sonido o imagen, fotografías, grabaciones,
        software y, en general, cualquier clase de material que:
      </p>
      <ul>
        <li>
          sea contrario, desprecie o atente contra los derechos fundamentales
          y las libertades públicas reconocidas constitucionalmente, en
          tratados internacionales y otras normas vigentes;
        </li>
        <li>
          induzca, incite o promueva actuaciones delictivas, denigrantes,
          difamatorias, violentas o, en general, contrarias a la ley, a la
          moral y al orden público;
        </li>
        <li>
          induzca, incite o promueva actuaciones, actitudes o pensamientos
          discriminatorios por razón de sexo, raza, religión, creencias,
          edad o condición;
        </li>
        <li>
          sea contrario al derecho al honor, a la intimidad personal o
          familiar o a la propia imagen de las personas;
        </li>
        <li>de cualquier manera perjudique la credibilidad del prestador o de terceros; y</li>
        <li>constituya publicidad ilícita, engañosa o desleal.</li>
      </ul>

      <h2>3. Exclusión de garantías y responsabilidad</h2>
      <p>
        El prestador se exime de cualquier tipo de responsabilidad derivada
        de la información publicada en el sitio web, siempre que esta
        información haya sido manipulada o introducida por un tercero ajeno.
      </p>
      <p>
        Esta web ha sido revisada y probada para que funcione correctamente.
        En principio, puede garantizarse su correcto funcionamiento los 365
        días del año, las 24 horas del día. Sin embargo, el prestador no
        descarta la posibilidad de que existan determinados errores de
        programación, o que sucedan causas de fuerza mayor, catástrofes
        naturales, huelgas, o circunstancias parecidas que hagan imposible
        el acceso a la página web.
      </p>
      <p>
        Alpha Electrónica no otorga ninguna garantía ni se hace responsable,
        en ningún caso, de los daños y perjuicios de cualquier naturaleza
        que puedan derivarse de la falta de disponibilidad, mantenimiento y
        efectivo funcionamiento de la web o de sus servicios y contenidos;
        de la existencia de virus, programas maliciosos o lesivos en los
        contenidos; del uso ilícito, negligente, fraudulento o contrario a
        este Aviso Legal y a las condiciones de uso; o de la falta de
        licitud, calidad, fiabilidad, utilidad y disponibilidad de los
        servicios prestados por terceros y puestos a disposición de los
        usuarios en el sitio web.
      </p>
      <p>
        El prestador no se hace responsable, bajo ningún concepto, de los
        daños que puedan derivarse del uso ilegal o indebido de la presente
        página web.
      </p>

      <h2>4. Cookies</h2>
      <p>
        Este sitio web utiliza cookies propias y de terceros. Algunas son
        necesarias para el funcionamiento del sitio y otras proceden de
        servicios de terceros integrados en la web (como Google Maps), que
        pueden instalar sus propias cookies. Para más información sobre qué
        cookies se utilizan y cómo gestionarlas, consulta nuestra{" "}
        <Link href="/politica-de-cookies">Política de Cookies</Link>.
      </p>

      <h2>5. Enlaces</h2>
      <p>
        Desde el sitio web es posible que se redirija a contenidos de
        terceras webs. Dado que desde la web no podemos controlar siempre
        los contenidos introducidos por los terceros, Alpha Electrónica no
        asume ningún tipo de responsabilidad respecto a estos contenidos. En
        todo caso, el prestador manifiesta que procederá a la retirada
        inmediata de cualquier contenido que pudiera contravenir la
        legislación nacional o internacional, la moral o el orden público,
        procediendo a la retirada inmediata de la redirección a estas webs y
        poniendo en conocimiento de las autoridades competentes el contenido
        en cuestión.
      </p>
      <p>
        El prestador no se responsabiliza de la información y contenidos
        almacenados, a título enunciativo pero no limitativo, en foros,
        chats, generadores de blogs, comentarios, redes sociales o cualquier
        otro medio que permita a terceros publicar contenidos de forma
        independiente a la página web del prestador. Sin embargo, y en
        cumplimiento de lo dispuesto en los artículos 11 y 16 de la LSSICE,
        el prestador se pone a disposición de todos los usuarios,
        autoridades y fuerzas de seguridad, colaborando de forma activa en
        la retirada o, cuando sea necesario, el bloqueo de todos aquellos
        contenidos que puedan afectar o contravenir la legislación nacional
        o internacional, los derechos de terceros o la moral y el orden
        público. En caso de que el usuario considere que puede existir algún
        contenido susceptible de esta clasificación, se ruega que lo
        notifique de forma inmediata al administrador del sitio web.
      </p>

      <h2>6. Protección de datos personales</h2>
      <p>
        El prestador está profundamente comprometido con el cumplimiento de
        la normativa de protección de datos personales y garantiza el
        cumplimiento íntegro de las obligaciones dispuestas, así como la
        implementación de las medidas de seguridad establecidas en el
        Reglamento Europeo de Protección de Datos y la normativa española de
        protección de datos. Para más información, consulta nuestra{" "}
        <Link href="/politica-de-privacidad">Política de Privacidad</Link>.
      </p>

      <h3>6.1. Redes sociales</h3>
      <p>
        Le informamos de que Alpha Electrónica puede estar presente en redes
        sociales. El tratamiento de los datos que los usuarios incluyan en
        estas —haciéndose seguidores del prestador en las redes sociales
        (y/o realizando cualquier vínculo o acción de conexión a través de
        ellas)— se regirá por este apartado, así como por las condiciones de
        uso, políticas de privacidad y normativas de acceso y uso de las
        redes sociales en cuestión, aceptadas previamente por el usuario.
        Alpha Electrónica tratará sus datos con el fin de informarle de las
        actividades, productos o servicios del prestador a través de estas
        redes sociales, así como para cualquier otra finalidad que las
        normativas de las redes sociales permitan, pero no se hará
        responsable de sus políticas de privacidad.
      </p>
      <p>Queda prohibida la publicación de contenidos:</p>
      <ul>
        <li>
          Que sean presuntamente ilícitos según la normativa nacional,
          comunitaria o internacional, o que supongan actividades
          presuntamente ilícitas o contravengan los principios de la buena
          fe.
        </li>
        <li>
          Que atenten contra los derechos fundamentales de las personas,
          falten a la cortesía en la red, molesten o puedan generar
          opiniones negativas en nuestros usuarios o terceros, y, en
          general, cualquier contenido que Alpha Electrónica considere no
          apropiado.
        </li>
        <li>
          Que, en general, contravengan los principios de legalidad,
          honradez, responsabilidad, protección de la dignidad humana,
          protección de menores, protección del orden público, protección
          de la vida privada, protección del consumidor y los derechos de
          propiedad intelectual e industrial.
        </li>
      </ul>
      <p>
        Asimismo, Alpha Electrónica se reserva la potestad de retirar, sin
        previo aviso, del sitio web o de la red social corporativa, aquellos
        contenidos que se consideren no apropiados.
      </p>

      <h2>7. Propiedad intelectual e industrial</h2>
      <p>
        El sitio web, incluyendo a título enunciativo pero no limitativo la
        programación, edición, compilación y otros elementos necesarios para
        su funcionamiento, los diseños, logotipos, textos, fotografías y/o
        gráficos, son propiedad del prestador o, en caso de que fuera
        necesario, dispone de la licencia o autorización expresa por parte
        de los autores. Todos los contenidos del sitio web se encuentran
        debidamente protegidos por la normativa de propiedad intelectual e
        industrial.
      </p>
      <p>
        Independientemente de la finalidad para la que fueran destinados, la
        reproducción total o parcial, el uso, la distribución y la
        comunicación pública requieren la autorización escrita previa por
        parte del prestador. Cualquier uso no autorizado previamente por el
        prestador será considerado un incumplimiento grave de los derechos
        de propiedad intelectual o industrial del autor.
      </p>
      <p>
        Los diseños, logotipos, textos y/o gráficos ajenos al prestador que
        puedan aparecer en el sitio web pertenecen a sus respectivos
        propietarios, siendo ellos mismos los responsables de cualquier
        posible controversia que pudiera suscitarse respecto a los mismos.
        En todo caso, el prestador cuenta con la autorización expresa y
        previa por parte de estos.
      </p>
      <p>
        El prestador reconoce a favor de sus titulares los correspondientes
        derechos de propiedad industrial e intelectual, sin que la mención o
        aparición en el sitio web implique la existencia de derechos ni
        responsabilidad alguna del prestador sobre los mismos, ni tampoco
        respaldo, patrocinio o recomendación por su parte.
      </p>
      <p>
        Para realizar cualquier observación respecto a posibles
        incumplimientos de los derechos de propiedad intelectual o
        industrial, así como sobre cualquiera de los contenidos del sitio
        web, puede hacerlo a través del correo electrónico indicado al
        inicio de este documento.
      </p>

      <h2>8. Ley aplicable y jurisdicción</h2>
      <p>
        Para la resolución de las controversias o cuestiones relacionadas
        con la presente página web o con las actividades en ella
        desarrolladas, será de aplicación la legislación española, a la que
        se someten expresamente las partes, siendo competentes para la
        resolución de todos los conflictos derivados o relacionados con su
        uso los Juzgados y Tribunales de Santa Cruz de Tenerife.
      </p>
    </PaginaLegal>
  );
}
