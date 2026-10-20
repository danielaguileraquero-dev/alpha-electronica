"use client";

import { useActionState, useState, type FocusEvent } from "react";
import Link from "next/link";
import {
  CLASES_ALERTA_ERROR,
  CLASES_ETIQUETA,
  CLASES_INPUT_GRANDE,
} from "@/components/ui/estilos-formulario";
import {
  buscarOrdenesPorNumSerie,
  crearOrden,
  type EstadoNuevaOrden,
  type ValoresOrden,
} from "../nueva/actions";
import { GrupoCampos } from "@/components/admin/ayuda-formulario";
import { AvisoOrdenCreada } from "./aviso-orden-creada";
import { EnlacesOrdenes } from "./enlaces-ordenes";

const ESTADO_INICIAL: EstadoNuevaOrden = { error: null, errores: {}, creada: null };

const CLASES_BOTON_GRANDE =
  "w-full rounded-md px-4 py-3 text-base font-medium disabled:opacity-50 sm:w-auto";

export function FormularioNuevaOrden({
  talleres,
  hoy,
}: {
  talleres: { id: string; nombre: string }[];
  hoy: string;
}) {
  const [estado, formAction, pending] = useActionState(crearOrden, ESTADO_INICIAL);

  const valores: ValoresOrden = estado.valores ?? {
    taller_id: talleres[0]?.id ?? "",
    fecha_entrada: hoy,
    ref_cliente: "",
    descripcion: "",
    num_serie: "",
    averia: "",
  };
  const errores = estado.errores;
  const hayErroresDeCampo = Object.keys(errores).length > 0;

  // Los campos se vuelven a montar con cada respuesta distinta del servidor
  // para que tomen sus valores por defecto: el <select> no los actualiza
  // después de montarse.
  const claveCampos = `${estado.creada?.numero ?? ""}|${JSON.stringify(valores)}`;

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {estado.creada && (
        <AvisoOrdenCreada
          numero={String(estado.creada.numero)}
          duplicados={estado.creada.duplicados.map((d) => ({ ...d, numero: String(d.numero) }))}
          fallaComprobacionSerie={estado.creada.fallaComprobacionSerie}
        />
      )}

      {estado.error && !hayErroresDeCampo && (
        <p role="alert" className={CLASES_ALERTA_ERROR}>
          {estado.error}
        </p>
      )}

      <div key={claveCampos} className="flex flex-col gap-8">
        <GrupoCampos titulo="Quién lo trae" descripcion="El servicio técnico y su número de orden">
          <div className="flex flex-col gap-1">
            <label htmlFor="taller_id" className={CLASES_ETIQUETA}>
              Servicio técnico *
            </label>
            <select
              id="taller_id"
              name="taller_id"
              required
              autoFocus
              defaultValue={valores.taller_id}
              aria-invalid={Boolean(errores.taller_id)}
              aria-describedby={errores.taller_id ? "error-taller_id" : undefined}
              className={CLASES_INPUT_GRANDE}
            >
              <option value="" disabled>
                Selecciona un servicio técnico
              </option>
              {talleres.map((taller) => (
                <option key={taller.id} value={taller.id}>
                  {taller.nombre}
                </option>
              ))}
            </select>
            {talleres.length === 0 && (
              <p className="text-xs text-red-700">
                No hay servicios técnicos activos.{" "}
                <Link href="/admin/talleres/nuevo" className="underline">
                  Crea uno primero
                </Link>
                .
              </p>
            )}
            <ErrorCampo campo="taller_id" mensaje={errores.taller_id} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="fecha_entrada" className={CLASES_ETIQUETA}>
                Fecha de entrada *
              </label>
              <input
                id="fecha_entrada"
                name="fecha_entrada"
                type="date"
                required
                defaultValue={valores.fecha_entrada}
                aria-invalid={Boolean(errores.fecha_entrada)}
                aria-describedby={errores.fecha_entrada ? "error-fecha_entrada" : undefined}
                className={CLASES_INPUT_GRANDE}
              />
              <ErrorCampo campo="fecha_entrada" mensaje={errores.fecha_entrada} />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="ref_cliente" className={CLASES_ETIQUETA}>
                Nº de orden del servicio técnico
              </label>
              <input
                id="ref_cliente"
                name="ref_cliente"
                type="text"
                defaultValue={valores.ref_cliente}
                className={CLASES_INPUT_GRANDE}
              />
            </div>
          </div>
        </GrupoCampos>

        <div className="border-t border-slate-100" />

        <GrupoCampos titulo="El aparato" descripcion="Qué es y qué le pasa">
          <div className="flex flex-col gap-1">
            <label htmlFor="descripcion" className={CLASES_ETIQUETA}>
              Descripción del aparato *
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              required
              rows={2}
              defaultValue={valores.descripcion}
              aria-invalid={Boolean(errores.descripcion)}
              aria-describedby={errores.descripcion ? "error-descripcion" : undefined}
              className={CLASES_INPUT_GRANDE}
            />
            <ErrorCampo campo="descripcion" mensaje={errores.descripcion} />
          </div>
          <CampoNumSerie valorInicial={valores.num_serie} />
          <div className="flex flex-col gap-1">
            <label htmlFor="averia" className={CLASES_ETIQUETA}>
              Avería
            </label>
            <textarea
              id="averia"
              name="averia"
              rows={3}
              defaultValue={valores.averia}
              className={CLASES_INPUT_GRANDE}
            />
          </div>
        </GrupoCampos>
      </div>

      <div className="flex flex-col gap-2 border-t border-slate-100 pt-5 sm:flex-row">
        <button
          type="submit"
          name="modo"
          value="guardar"
          disabled={pending}
          className={`${CLASES_BOTON_GRANDE} bg-slate-900 text-white hover:bg-slate-800`}
        >
          {pending ? "Guardando..." : "Guardar"}
        </button>
        <button
          type="submit"
          name="modo"
          value="crear_otra"
          disabled={pending}
          className={`${CLASES_BOTON_GRANDE} border border-slate-300 text-slate-700 hover:bg-slate-50`}
        >
          {pending ? "Guardando..." : "Guardar y crear otra"}
        </button>
      </div>
    </form>
  );
}

function ErrorCampo({ campo, mensaje }: { campo: string; mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p id={`error-${campo}`} role="alert" className="text-sm text-red-700">
      {mensaje}
    </p>
  );
}

// Al salir del campo se busca si el aparato ya pasó por el taller. Solo
// avisa: guardar sigue permitido.
function CampoNumSerie({ valorInicial }: { valorInicial: string }) {
  const [duplicados, setDuplicados] = useState<{ id: string; numero: number }[]>([]);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);

  async function comprobar(e: FocusEvent<HTMLInputElement>) {
    const valor = e.target.value.trim();
    if (!valor) {
      setDuplicados([]);
      setErrorBusqueda(null);
      return;
    }

    const resultado = await buscarOrdenesPorNumSerie(valor);
    if (resultado.ok) {
      setDuplicados(resultado.ordenes);
      setErrorBusqueda(null);
    } else {
      setDuplicados([]);
      setErrorBusqueda(resultado.error);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="num_serie" className={CLASES_ETIQUETA}>
        Número de serie
      </label>
      <input
        id="num_serie"
        name="num_serie"
        type="text"
        defaultValue={valorInicial}
        onBlur={comprobar}
        className={CLASES_INPUT_GRANDE}
      />
      {duplicados.length > 0 && (
        <p className="text-xs text-amber-800">
          Este número de serie ya pasó por aquí antes:{" "}
          <EnlacesOrdenes ordenes={duplicados} nuevaPestana />
        </p>
      )}
      {errorBusqueda && <p className="text-xs text-red-700">{errorBusqueda}</p>}
    </div>
  );
}
