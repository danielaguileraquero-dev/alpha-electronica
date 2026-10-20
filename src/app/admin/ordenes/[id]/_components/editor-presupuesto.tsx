"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DialogoConfirmacion } from "@/components/ui/dialogo-confirmacion";
import { formatearEuros } from "@/lib/formato";
import {
  calcularTotales,
  lineaDesdeBd,
  lineasParaGuardar,
  lineaVacia,
  ordenarLineas,
  type LineaEditable,
} from "@/lib/ordenes/presupuesto";
import type { Database } from "@/types/database.types";
import { enviarPresupuesto, guardarLineas } from "../presupuesto-actions";
import { FilaLineaPresupuesto } from "./fila-linea-presupuesto";
import { VistaPreviaPresupuesto } from "./vista-previa-presupuesto";

type LineaBd = Database["public"]["Tables"]["presupuesto_lineas"]["Row"];

// Editor del presupuesto en borrador. Las líneas se editan en el navegador
// y se guardan todas a la vez; solo se puede enviar lo que ya está guardado.
export function EditorPresupuesto({
  presupuestoId,
  ordenId,
  lineasIniciales,
}: {
  presupuestoId: string;
  ordenId: string;
  lineasIniciales: LineaBd[];
}) {
  const router = useRouter();
  // Ids provisionales de las líneas que se añaden en el navegador. El
  // contador solo se usa en los eventos; la línea inicial lleva el 0.
  const contadorNuevas = useRef(0);
  const nuevaLinea = () => lineaVacia(`nueva-${++contadorNuevas.current}`);

  const [lineas, setLineas] = useState<LineaEditable[]>(() =>
    lineasIniciales.length
      ? ordenarLineas(lineasIniciales).map(lineaDesdeBd)
      : [lineaVacia("nueva-0")],
  );
  const [cambiosSinGuardar, setCambiosSinGuardar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardadoOk, setGuardadoOk] = useState(false);
  const [dialogo, setDialogo] = useState<"enviar" | "vaciar" | null>(null);

  const totales = useMemo(() => calcularTotales(lineas), [lineas]);
  const hayLineasConConcepto = lineas.some((l) => l.concepto.trim());
  const gruposDeUnaOpcion = totales.grupos.filter((g) => g.lineas.length === 1);

  function modificar(cambio: (lineas: LineaEditable[]) => LineaEditable[]) {
    setLineas(cambio);
    setCambiosSinGuardar(true);
    setGuardadoOk(false);
  }

  async function guardar() {
    setGuardando(true);
    setError(null);
    const resultado = await guardarLineas(presupuestoId, ordenId, lineasParaGuardar(lineas));
    setGuardando(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }
    setCambiosSinGuardar(false);
    setGuardadoOk(true);
    router.refresh();
  }

  async function enviar() {
    setEnviando(true);
    setError(null);
    const resultado = await enviarPresupuesto(presupuestoId, ordenId);
    setEnviando(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }
    setDialogo(null);
    router.refresh();
  }

  function vaciar() {
    modificar(() => [nuevaLinea()]);
    setDialogo(null);
  }

  function cerrarDialogo() {
    setDialogo(null);
    setError(null);
  }

  return (
    <div className="flex flex-col gap-3">
      {lineas.map((linea) => (
        <FilaLineaPresupuesto
          key={linea.clave}
          linea={linea}
          onCambiar={(cambios) =>
            modificar((prev) => prev.map((l) => (l.clave === linea.clave ? { ...l, ...cambios } : l)))
          }
          onQuitar={() => modificar((prev) => prev.filter((l) => l.clave !== linea.clave))}
        />
      ))}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => modificar((prev) => [...prev, nuevaLinea()])}
          className="self-start rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Añadir línea
        </button>
        {hayLineasConConcepto && (
          <button
            type="button"
            onClick={() => setDialogo("vaciar")}
            className="self-start rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Vaciar líneas
          </button>
        )}
      </div>

      <div className="rounded-md bg-slate-50 p-3 text-sm text-slate-900">
        <p>Base: {formatearEuros(totales.base)}</p>
        {totales.grupos.map((g) => (
          <p key={g.nombre}>
            {g.nombre}: {formatearEuros(g.min)}
            {g.min !== g.max && ` – ${formatearEuros(g.max)}`}
          </p>
        ))}
        {totales.opcionales.length > 0 && (
          <p>Opcionales (si se aceptan todas): {formatearEuros(totales.totalOpcionales)}</p>
        )}
        <p className="mt-1 font-semibold">
          Total estimado: {formatearEuros(totales.minTotal)}
          {totales.minTotal !== totales.maxTotal && ` – ${formatearEuros(totales.maxTotal)}`}
        </p>
      </div>

      {gruposDeUnaOpcion.map((g) => (
        <p key={g.nombre} className="text-sm text-amber-800">
          El grupo &quot;{g.nombre}&quot; solo tiene una opción, el cliente no podrá elegir.
        </p>
      ))}

      <VistaPreviaPresupuesto totales={totales} />

      {error && dialogo === null && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {guardadoOk && !cambiosSinGuardar && !error && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          Guardado.
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={guardar}
          disabled={guardando}
          className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar líneas"}
        </button>
        <button
          type="button"
          onClick={() => setDialogo("enviar")}
          disabled={enviando || cambiosSinGuardar || !hayLineasConConcepto}
          className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          {enviando ? "Enviando..." : "Enviar al cliente"}
        </button>
      </div>
      {cambiosSinGuardar && (
        <p className="text-xs text-slate-500">Guarda los cambios antes de enviar.</p>
      )}

      <DialogoConfirmacion
        abierto={dialogo === "enviar"}
        titulo="Enviar presupuesto al cliente"
        pending={enviando}
        error={dialogo === "enviar" ? error : null}
        etiquetaConfirmar="Enviar"
        etiquetaConfirmarPendiente="Enviando..."
        onConfirmar={enviar}
        onCancelar={cerrarDialogo}
      >
        <p>El cliente va a poder verlo y responderlo.</p>
      </DialogoConfirmacion>

      <DialogoConfirmacion
        abierto={dialogo === "vaciar"}
        titulo="Vaciar líneas"
        peligro
        etiquetaConfirmar="Vaciar líneas"
        etiquetaConfirmarPendiente="Vaciando..."
        onConfirmar={vaciar}
        onCancelar={() => setDialogo(null)}
      >
        <p>Esto borrará todas las líneas del presupuesto. ¿Continuar?</p>
      </DialogoConfirmacion>
    </div>
  );
}
