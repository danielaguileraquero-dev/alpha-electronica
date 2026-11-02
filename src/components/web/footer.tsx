import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import logoDesarrollador from "@/assets/images/marca/logo-dev.webp";
import logoFooter from "@/assets/images/marca/logo-footer.webp";
import { IconoFacebook, IconoInstagram } from "@/components/ui/iconos-marca";
import { ENLACES_LEGALES, ENLACES_PRINCIPALES, ENLACES_SERVICIOS } from "@/config/navegacion";
import { DIRECCION, ENLACES_CONTACTO, NEGOCIO } from "@/config/negocio";
import { EnlaceConfigurarCookies } from "./cookies/enlace-configurar-cookies";

const CLASES_ENLACE = "text-sm text-neutral-400 transition-colors hover:text-white";
const CLASES_CONTACTO = `flex items-start gap-2 ${CLASES_ENLACE}`;
const CLASES_RED_SOCIAL = "text-brand-primary transition-colors hover:text-brand-primary-hover";

export function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="bg-neutral-950 text-neutral-400">
      <div className="mx-auto w-[90%] max-w-[1600px] pt-12 pb-8 md:pt-16 md:pb-10">
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-24">
          <div className="flex flex-col gap-4 lg:w-full lg:max-w-md lg:shrink-0">
            <Image src={logoFooter} alt={NEGOCIO.nombre} className="h-20 w-auto self-start" />
            <p className="text-sm text-neutral-400">
              Más de 20 años ofreciendo soluciones electrónicas avanzadas con
              la máxima calidad y compromiso. Especialistas en reballing,
              microsoldadura y reparación a nivel de placa para particulares,
              empresas y otros servicios técnicos en Santa Cruz de Tenerife.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 lg:flex-1">
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-white">Navegación</h3>
              <ul className="flex flex-col gap-2">
                {ENLACES_PRINCIPALES.map((enlace) => (
                  <li key={enlace.href}>
                    <Link href={enlace.href} className={CLASES_ENLACE}>
                      {enlace.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-white">Servicios</h3>
              <ul className="flex flex-col gap-2">
                {ENLACES_SERVICIOS.map((servicio) => (
                  <li key={servicio.label}>
                    <Link href={servicio.href} className={CLASES_ENLACE}>
                      {servicio.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-white">Contacto</h3>
              <ul className="flex flex-col gap-3">
                <li>
                  <a href={ENLACES_CONTACTO.telefono} className={CLASES_CONTACTO}>
                    <Phone className="h-5 w-5 shrink-0 text-brand-primary" />
                    {NEGOCIO.telefono}
                  </a>
                </li>
                <li>
                  <a href={ENLACES_CONTACTO.email} className={CLASES_CONTACTO}>
                    <Mail className="h-5 w-5 shrink-0 text-brand-primary" />
                    {NEGOCIO.email}
                  </a>
                </li>
                <li>
                  <a
                    href={ENLACES_CONTACTO.mapa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${CLASES_CONTACTO} whitespace-pre-line`}
                  >
                    <MapPin className="h-5 w-5 shrink-0 text-brand-primary" />
                    {DIRECCION.enDosLineas}
                  </a>
                </li>
              </ul>

              <div className="flex items-center gap-4">
                <a
                  href={NEGOCIO.redes.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Facebook de ${NEGOCIO.nombre}`}
                  className={CLASES_RED_SOCIAL}
                >
                  <IconoFacebook className="h-5 w-5" />
                </a>
                <a
                  href={NEGOCIO.redes.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram de ${NEGOCIO.nombre}`}
                  className={CLASES_RED_SOCIAL}
                >
                  <IconoInstagram className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 border-t border-neutral-800 pt-6 text-center sm:grid sm:grid-cols-3 sm:items-center sm:text-left">
          <p className="text-xs text-neutral-500 sm:justify-self-start">
            © {anioActual} {NEGOCIO.nombre}. Todos los derechos reservados.
          </p>

          <a
            href="https://danielaguileraquero.dev"
            target="_blank"
            rel="noopener"
            className="group flex items-center gap-2 sm:justify-self-center"
          >
            <Image src={logoDesarrollador} alt="Logo de Daniel Aguilera" className="h-8 w-8" />
            <span className="text-xs text-neutral-500 transition-colors group-hover:text-white group-hover:underline">
              Desarrollado por Daniel Aguilera
            </span>
          </a>

          <ul className="flex flex-wrap items-center justify-center gap-4 sm:justify-self-end">
            {ENLACES_LEGALES.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="text-xs text-neutral-500 transition-colors hover:text-white hover:underline"
                >
                  {enlace.label}
                </Link>
              </li>
            ))}
            <li>
              <EnlaceConfigurarCookies />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
