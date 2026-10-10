import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { IconoWhatsapp } from "@/components/ui/iconos-marca";
import { MapaEmbed } from "@/components/web/cookies/mapa-embed";
import { EtiquetaSeccion, TituloSeccion } from "@/components/web/secciones/encabezado-seccion";
import { DIRECCION, ENLACES_CONTACTO, HORARIO_EN_DOS_LINEAS, NEGOCIO } from "@/config/negocio";

const DATOS = [
  {
    icono: MapPin,
    titulo: "Dirección",
    valor: DIRECCION.enDosLineas,
    href: ENLACES_CONTACTO.mapa,
    externo: true,
  },
  {
    icono: Phone,
    titulo: "Teléfono",
    valor: NEGOCIO.telefono,
    href: ENLACES_CONTACTO.telefono,
    externo: false,
  },
  {
    icono: Mail,
    titulo: "Correo",
    valor: NEGOCIO.email,
    href: ENLACES_CONTACTO.email,
    externo: false,
  },
  { icono: Clock, titulo: "Horario", valor: HORARIO_EN_DOS_LINEAS, href: null, externo: false },
];

const CLASES_TARJETA =
  "flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-5 shadow-sm";

export function ContactoInicio() {
  return (
    <section className="mt-8 bg-white pb-16 md:mt-10 md:pb-24">
      <div className="mx-auto grid w-[90%] max-w-[1600px] gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-8">
          <div className="text-center">
            <EtiquetaSeccion>Contacto</EtiquetaSeccion>
            <TituloSeccion className="mt-3">Estamos en Santa Cruz de Tenerife</TituloSeccion>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {DATOS.map(({ icono: Icono, titulo, valor, href, externo }) => {
              const contenido = (
                <>
                  <Icono className="h-6 w-6 shrink-0 text-brand-primary" />
                  <div>
                    <p className="font-semibold text-neutral-900">{titulo}</p>
                    <p className="mt-1 text-sm whitespace-pre-line text-neutral-500">{valor}</p>
                  </div>
                </>
              );

              if (!href) {
                return (
                  <div key={titulo} className={CLASES_TARJETA}>
                    {contenido}
                  </div>
                );
              }

              return (
                <a
                  key={titulo}
                  href={href}
                  {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`${CLASES_TARJETA} transition-colors hover:border-brand-primary/40 hover:bg-neutral-100`}
                >
                  {contenido}
                </a>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={ENLACES_CONTACTO.mapa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover"
            >
              <Navigation className="h-4 w-4" />
              Cómo llegar
            </a>
            <a
              href={ENLACES_CONTACTO.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 px-5 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              <IconoWhatsapp className="h-4 w-4" />
              Contactar por WhatsApp
            </a>
          </div>
        </div>

        <div className="relative h-72 overflow-hidden rounded-xl md:h-full md:min-h-100">
          <MapaEmbed
            titulo="Mapa de ubicación de Alpha Electrónica en Santa Cruz de Tenerife"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>
    </section>
  );
}
