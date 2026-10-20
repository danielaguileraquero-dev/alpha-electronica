import { CLASES_ETIQUETA, CLASES_INPUT } from "@/components/ui/estilos-formulario";
import type { ValoresTaller } from "../actions";

// Campos comunes del alta y la edición de un servicio técnico.
export function CamposTaller({ valores }: { valores?: Partial<ValoresTaller> }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1 sm:col-span-2">
        <label htmlFor="nombre" className={CLASES_ETIQUETA}>
          Nombre *
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          required
          defaultValue={valores?.nombre ?? ""}
          className={CLASES_INPUT}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className={CLASES_ETIQUETA}>
          Email *
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          defaultValue={valores?.email ?? ""}
          className={CLASES_INPUT}
        />
        <p className="text-xs text-slate-500">
          Es el email con el que este servicio técnico inicia sesión.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="telefono" className={CLASES_ETIQUETA}>
          Teléfono
        </label>
        <input
          id="telefono"
          name="telefono"
          type="text"
          defaultValue={valores?.telefono ?? ""}
          className={CLASES_INPUT}
        />
      </div>

      <div className="flex flex-col gap-1 sm:col-span-2">
        <label htmlFor="direccion" className={CLASES_ETIQUETA}>
          Dirección
        </label>
        <textarea
          id="direccion"
          name="direccion"
          rows={2}
          defaultValue={valores?.direccion ?? ""}
          className={CLASES_INPUT}
        />
      </div>
    </div>
  );
}
