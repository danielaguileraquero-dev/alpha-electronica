"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DialogoConfirmacion } from "@/components/ui/dialogo-confirmacion";
import { formatearEuros } from "@/lib/formato";
import { clasificarLineas, seleccionInicialGrupos } from "@/lib/ordenes/presupuesto";
import { responderPresupuesto } from "../actions";

type Linea = {
  id: string;
  concepto: string;
  importe: number;
  grupo: string | null;
  obligatoria: boolean;
};

type Respuesta = "aceptar" | "rechazar";

export function ResponderPresupuesto({
  presupuestoId,
  ordenId,
  lineas,
}: {
  presupuestoId: string;
  ordenId: string;
  lineas: Linea[];
}) {
  const router = useRouter();
  const { obligatorias, grupos, opcionales } = useMemo(() => clasificarLineas(lineas), [lineas]);

  const [seleccionGrupos, setSeleccionGrupos] = useState(() => seleccionInicialGrupos(grupos));
  const [seleccionOpcionales, setSeleccionOpcionales] = useState<Set<string>>(() => new Set());
  const [enviando, setEnviando] = useState<Respuesta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogo, setDialogo] = useState<Respuesta | null>(null);

  const elegidas = useMemo(
    () => [
      ...obligatorias,
      ...grupos.flatMap((g) => g.lineas.filter((l) => l.id === seleccionGrupos[g.nombre])),
      ...opcionales.filter((l) => seleccionOpcionales.has(l.id)),
    ],
    [obligatorias, grupos, opcionales, seleccionGrupos, seleccionOpcionales],
  );
  const total = elegidas.reduce((s, l) => s + l.importe, 0);

  function alternarOpcional(id: string) {
    setSeleccionOpcionales((prev) => {
      const siguiente = new Set(prev);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return siguiente;
    });
  }

  function abrirDialogo(respuesta: Respuesta) {
    setError(null);
    setDialogo(respuesta);
  }

  function cerrarDialogo() {
    setDialogo(null);
    setError(null);
  }

  async function confirmar(respuesta: Respuesta) {
    setEnviando(respuesta);
    setError(null);
    const ids = [...Object.values(seleccionGrupos), ...seleccionOpcionales];
    const resultado = await responderPresupuesto(
      presupuestoId,
      ordenId,
      respuesta === "aceptar",
      ids,
    );
    setEnviando(null);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }
    setDialogo(null);
    router.refresh();
  }

  return (
    <div className="rounded-lg border-2 border-amber-400 bg-amber-50 p-4">
      <h2 className="text-lg font-semibold text-amber-900">Presupuesto pendiente de tu respuesta</h2>
      <p className="mb-4 text-sm text-amber-800">Marca las opciones que quieras y confirma.</p>

      <div className="flex flex-col gap-4 rounded-md bg-white p-3">
        {obligatorias.length > 0 && (
          <div className="flex flex-col gap-1.5">
            {obligatorias.map((l) => (
              <div key={l.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 text-slate-900">
                  <input type="checkbox" checked disabled aria-label={`${l.concepto} (incluido)`} />
                  {l.concepto}
                  <span className="text-xs text-slate-500">(incluido)</span>
                </span>
                <span className="text-slate-900">{formatearEuros(l.importe)}</span>
              </div>
            ))}
          </div>
        )}

        {grupos.map((g) => (
          <div key={g.nombre} role="radiogroup" className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-slate-700">Elige una opción — {g.nombre}</p>
            {g.lineas.map((l) => (
              <label key={l.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 text-slate-900">
                  <input
                    type="radio"
                    name={`grupo-${g.nombre}`}
                    checked={seleccionGrupos[g.nombre] === l.id}
                    onChange={() => setSeleccionGrupos((prev) => ({ ...prev, [g.nombre]: l.id }))}
                  />
                  {l.concepto}
                </span>
                <span className="text-slate-900">{formatearEuros(l.importe)}</span>
              </label>
            ))}
          </div>
        ))}

        {opcionales.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-slate-700">Opcional</p>
            {opcionales.map((l) => (
              <label key={l.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 text-slate-900">
                  <input
                    type="checkbox"
                    checked={seleccionOpcionales.has(l.id)}
                    onChange={() => alternarOpcional(l.id)}
                  />
                  {l.concepto}
                </span>
                <span className="text-slate-900">{formatearEuros(l.importe)}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <p aria-live="polite" className="mt-4 text-xl font-bold text-slate-900">
        Total: {formatearEuros(total)}
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => abrirDialogo("aceptar")}
          disabled={enviando !== null}
          className="rounded-md bg-green-700 px-4 py-4 text-base font-semibold text-white hover:bg-green-800 disabled:opacity-50"
        >
          {enviando === "aceptar" ? "Enviando..." : "Aceptar presupuesto"}
        </button>
        <button
          type="button"
          onClick={() => abrirDialogo("rechazar")}
          disabled={enviando !== null}
          className="rounded-md border-2 border-red-300 bg-white px-4 py-4 text-base font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          {enviando === "rechazar" ? "Enviando..." : "Rechazar presupuesto"}
        </button>
      </div>

      <DialogoConfirmacion
        abierto={dialogo === "aceptar"}
        titulo="Aceptar presupuesto"
        pending={enviando === "aceptar"}
        error={dialogo === "aceptar" ? error : null}
        etiquetaConfirmar="Confirmar aceptación"
        etiquetaConfirmarPendiente="Enviando..."
        onConfirmar={() => confirmar("aceptar")}
        onCancelar={cerrarDialogo}
      >
        <p>
          Vas a aceptar la reparación por <strong>{formatearEuros(total)}</strong>.
        </p>
        <ul className="flex flex-col gap-1">
          {elegidas.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-2">
              <span>{l.concepto}</span>
              <span>{formatearEuros(l.importe)}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-500">Se registrará la fecha y el usuario que acepta.</p>
      </DialogoConfirmacion>

      <DialogoConfirmacion
        abierto={dialogo === "rechazar"}
        titulo="Rechazar presupuesto"
        pending={enviando === "rechazar"}
        error={dialogo === "rechazar" ? error : null}
        etiquetaConfirmar="Confirmar rechazo"
        etiquetaConfirmarPendiente="Enviando..."
        onConfirmar={() => confirmar("rechazar")}
        onCancelar={cerrarDialogo}
      >
        <p>¿Seguro que quieres rechazar este presupuesto? Se registrará tu respuesta.</p>
      </DialogoConfirmacion>
    </div>
  );
}
