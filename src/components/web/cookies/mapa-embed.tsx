"use client";

import { MapPin } from "lucide-react";
import { ENLACES_CONTACTO } from "@/config/negocio";
import { useConsentimientoCookies } from "./consentimiento-context";

type MapaEmbedProps = {
  titulo: string;
  /** Tamaño, posición y borde: se aplican igual al iframe y al marcador de
   *  posición para que ocupen exactamente el mismo hueco. */
  className: string;
};

/**
 * Mapa de Google que solo se carga si se aceptan las cookies de terceros.
 * Mientras tanto se muestra un marcador del mismo tamaño, así no se hace
 * ninguna petición a Google ni se instala ninguna cookie suya.
 */
export function MapaEmbed({ titulo, className }: MapaEmbedProps) {
  const { estado, cargado, aceptar } = useConsentimientoCookies();

  if (cargado && estado === "aceptado") {
    return (
      <iframe
        src={ENLACES_CONTACTO.mapaEmbed}
        loading="lazy"
        title={titulo}
        style={{ border: 0 }}
        className={className}
      />
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 bg-neutral-100 p-6 text-center ${className}`}
    >
      <MapPin className="h-8 w-8 text-neutral-400" aria-hidden="true" />
      <p className="max-w-xs text-sm text-neutral-600">
        Para ver el mapa, acepta las cookies de terceros.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={aceptar}
          className="inline-flex items-center justify-center rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover"
        >
          Aceptar cookies
        </button>
        <a
          href={ENLACES_CONTACTO.mapa}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-brand-primary underline underline-offset-2 hover:text-brand-primary-hover"
        >
          Ver ubicación en Google Maps
        </a>
      </div>
    </div>
  );
}
