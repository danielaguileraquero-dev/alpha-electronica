import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { MapaEmbed } from "@/components/web/cookies/mapa-embed";
import { DIRECCION, ENLACES_CONTACTO, HORARIO_EN_DOS_LINEAS, NEGOCIO } from "@/config/negocio";

const DATOS = [
  { icono: Clock, titulo: "Horario de atención", valor: HORARIO_EN_DOS_LINEAS, href: null },
  { icono: Phone, titulo: "Teléfono", valor: NEGOCIO.telefono, href: ENLACES_CONTACTO.telefono },
  { icono: Mail, titulo: "Email", valor: NEGOCIO.email, href: ENLACES_CONTACTO.email },
];

const CLASES_ENLACE =
  "-m-2 flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-neutral-50";

// Mapa a todo lo ancho con la tarjeta de datos encima: en escritorio, flotando
// a la derecha; en móvil, debajo del mapa y montada un poco sobre él.
export function MapaDatos() {
  return (
    <section className="bg-neutral-50 pt-6 pb-16 md:pt-8 md:pb-24">
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="md:relative">
          {/* Altura explícita en el propio mapa: si dependiera del alto de un
              contenedor sin altura definida, se quedaría en 0. */}
          <MapaEmbed
            titulo="Mapa de ubicación de Alpha Electrónica en Santa Cruz de Tenerife"
            className="h-80 w-full rounded-2xl border border-neutral-200 shadow-sm md:h-130"
          />

          <div className="relative z-10 mx-auto mt-[-3rem] w-[92%] rounded-2xl border border-neutral-200 bg-white p-8 shadow-lg md:absolute md:top-1/2 md:right-10 md:mx-0 md:mt-0 md:w-full md:max-w-md md:-translate-y-1/2">
            <a
              href={ENLACES_CONTACTO.mapa}
              target="_blank"
              rel="noopener noreferrer"
              className={CLASES_ENLACE}
            >
              <MapPin className="h-6 w-6 shrink-0 text-brand-primary" />
              <div>
                <p className="font-bold text-neutral-900">{NEGOCIO.nombre}</p>
                <p className="mt-1 text-sm whitespace-pre-line text-neutral-500">
                  {DIRECCION.enTresLineas}
                </p>
              </div>
            </a>

            <hr className="my-6 border-neutral-200" />

            <div className="flex flex-col gap-5">
              {DATOS.map(({ icono: Icono, titulo, valor, href }) => {
                const contenido = (
                  <>
                    <Icono className="h-6 w-6 shrink-0 text-brand-primary" />
                    <div>
                      <p className="font-semibold text-neutral-900">{titulo}</p>
                      <p className="mt-1 text-sm whitespace-pre-line text-neutral-500">{valor}</p>
                    </div>
                  </>
                );

                return href ? (
                  <a key={titulo} href={href} className={CLASES_ENLACE}>
                    {contenido}
                  </a>
                ) : (
                  <div key={titulo} className="flex items-start gap-3">
                    {contenido}
                  </div>
                );
              })}
            </div>

            <a
              href={ENLACES_CONTACTO.mapa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 flex items-center justify-center gap-2 rounded-md bg-brand-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover"
            >
              <Navigation className="h-4 w-4" />
              Cómo llegar
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
