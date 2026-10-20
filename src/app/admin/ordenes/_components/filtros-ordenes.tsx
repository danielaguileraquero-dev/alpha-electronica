"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, X } from "lucide-react";
import { ESTADOS_ORDEN, TODOS_LOS_ESTADOS } from "@/lib/ordenes/estados";

type Taller = { id: string; nombre: string };

export function FiltrosOrdenes({
  talleres,
  tallerId,
  q,
  estadosSeleccionados,
}: {
  talleres: Taller[];
  tallerId: string;
  q: string;
  estadosSeleccionados: readonly string[];
}) {
  const [estadosAbierto, setEstadosAbierto] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);

  // El desplegable de estados se cierra al pulsar fuera (en fase de captura:
  // abrir el <select> nativo no dispara blur en este contenedor), con Escape
  // o al enfocar el buscador.
  useEffect(() => {
    if (!estadosAbierto) return;

    function alPulsarFuera(evento: MouseEvent) {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(evento.target as Node)
      ) {
        setEstadosAbierto(false);
      }
    }
    function alPulsarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") setEstadosAbierto(false);
    }

    document.addEventListener("mousedown", alPulsarFuera, true);
    document.addEventListener("keydown", alPulsarTecla);
    return () => {
      document.removeEventListener("mousedown", alPulsarFuera, true);
      document.removeEventListener("keydown", alPulsarTecla);
    };
  }, [estadosAbierto]);

  return (
    <form
      method="GET"
      action="/admin/ordenes"
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:flex-wrap md:items-end"
    >
      <div className="relative w-full max-w-[520px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          name="q"
          type="search"
          defaultValue={q}
          onFocus={() => setEstadosAbierto(false)}
          placeholder="Buscar por descripción, nº de orden, serie, referencia o precinto..."
          className="h-10 w-full rounded-md border border-slate-300 pl-9 pr-14 text-sm text-slate-900 placeholder:text-slate-500"
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
          Enter
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="taller" className="text-xs text-slate-500">
          Servicio técnico
        </label>
        <div className="relative">
          <select
            id="taller"
            name="taller"
            defaultValue={tallerId}
            className="h-10 appearance-none rounded-md border border-slate-300 bg-white pl-3 pr-9 text-sm text-slate-900"
          >
            <option value="">Todos los servicios técnicos</option>
            {talleres.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs text-slate-500">Estado</span>
        <div ref={contenedorRef} className="relative w-56">
          <button
            type="button"
            onClick={() => setEstadosAbierto((abierto) => !abierto)}
            className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 hover:bg-slate-50"
          >
            {estadosSeleccionados.length
              ? `${estadosSeleccionados.length} estados`
              : "Todos los estados"}
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
          </button>

          {/* Siempre montado y oculto con CSS: si las casillas se
              desmontaran al cerrar, el mousedown de "Buscar" las quitaría del
              DOM antes de enviar el formulario y el filtro llegaría vacío. */}
          <div
            className={`absolute left-0 z-10 mt-2 w-full rounded-md border border-slate-200 bg-white p-3 shadow-lg ${estadosAbierto ? "" : "hidden"}`}
          >
            <div className="flex flex-col gap-0.5">
              {TODOS_LOS_ESTADOS.map((estado) => (
                <label
                  key={estado}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    name="estado"
                    value={estado}
                    defaultChecked={estadosSeleccionados.includes(estado)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                  />
                  {ESTADOS_ORDEN[estado].etiqueta}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          className="flex h-10 items-center gap-2 rounded-md bg-brand-primary px-4 text-sm font-medium text-white hover:bg-brand-primary-hover"
        >
          <Search className="h-4 w-4" />
          Buscar
        </button>
        <Link
          href="/admin/ordenes"
          className="flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          <X className="h-4 w-4" />
          Limpiar
        </Link>
      </div>
    </form>
  );
}
