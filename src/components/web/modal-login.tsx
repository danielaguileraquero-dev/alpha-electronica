"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { CLASES_ALERTA_ERROR } from "@/components/ui/estilos-formulario";
import { ENLACES_CONTACTO } from "@/config/negocio";
import { FormularioLogin } from "./formulario-login";

type ModalLoginProps = {
  abierto: boolean;
  onCerrar: () => void;
  /** Ruta a la que volver tras iniciar sesión. */
  next?: string;
  /** Motivo por el que se pide iniciar sesión (sesión cerrada, acceso
   *  desactivado...). */
  mensaje?: string;
};

export function ModalLogin({
  abierto,
  onCerrar,
  next = "/estado-reparacion",
  mensaje,
}: ModalLoginProps) {
  const dialogoRef = useRef<HTMLDivElement>(null);

  // Escape cierra el modal y el fondo no hace scroll mientras está abierto.
  useEffect(() => {
    if (!abierto) return;

    const alPulsarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    document.addEventListener("keydown", alPulsarTecla);

    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", alPulsarTecla);
      document.body.style.overflow = overflowPrevio;
    };
  }, [abierto, onCerrar]);

  useEffect(() => {
    if (abierto) dialogoRef.current?.focus();
  }, [abierto]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCerrar}
    >
      <div
        ref={dialogoRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-login-titulo"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-lg bg-white p-6 shadow-xl focus:outline-none"
      >
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col gap-6">
          <div>
            <h2 id="modal-login-titulo" className="text-xl font-semibold text-slate-900">
              Acceso servicios técnicos
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Este acceso es solo para los servicios técnicos que trabajan con
              Alpha Electrónica. Entra con el usuario que te hemos
              proporcionado para consultar tus reparaciones, ver presupuestos
              pendientes y responder a ellos.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              ¿Eres particular? Pregúntanos por tu reparación por{" "}
              <a
                href={ENLACES_CONTACTO.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-primary underline underline-offset-2 hover:text-brand-primary-hover"
              >
                WhatsApp
              </a>
              .
            </p>
          </div>

          {mensaje && (
            <p role="alert" className={CLASES_ALERTA_ERROR}>
              {mensaje}
            </p>
          )}

          <FormularioLogin next={next} />
        </div>
      </div>
    </div>
  );
}
