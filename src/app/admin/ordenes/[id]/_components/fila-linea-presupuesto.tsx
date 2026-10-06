import { TIPOS_LINEA, type LineaEditable, type TipoLinea } from "@/lib/ordenes/presupuesto";

const CLASES_CAMPO =
  "rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none";

export function FilaLineaPresupuesto({
  linea,
  onCambiar,
  onQuitar,
}: {
  linea: LineaEditable;
  onCambiar: (cambios: Partial<LineaEditable>) => void;
  onQuitar: () => void;
}) {
  const id = (campo: string) => `${campo}-${linea.clave}`;

  return (
    <div className="flex flex-col gap-2 rounded-md border border-slate-200 p-2 sm:flex-row sm:items-start">
      <label className="sr-only" htmlFor={id("concepto")}>
        Concepto
      </label>
      <input
        id={id("concepto")}
        type="text"
        value={linea.concepto}
        onChange={(e) => onCambiar({ concepto: e.target.value })}
        placeholder="Concepto"
        className={`flex-1 ${CLASES_CAMPO}`}
      />

      <label className="sr-only" htmlFor={id("importe")}>
        Importe en euros
      </label>
      <input
        id={id("importe")}
        type="text"
        inputMode="decimal"
        value={linea.importe}
        onChange={(e) => onCambiar({ importe: e.target.value })}
        placeholder="0,00"
        className={`sm:w-28 ${CLASES_CAMPO}`}
      />

      <label className="sr-only" htmlFor={id("tipo")}>
        Tipo de línea
      </label>
      <select
        id={id("tipo")}
        value={linea.tipo}
        onChange={(e) => {
          const tipo = e.target.value as TipoLinea;
          onCambiar({ tipo, grupo: tipo === "alternativa" ? linea.grupo : "" });
        }}
        className={`sm:w-44 ${CLASES_CAMPO}`}
      >
        {(Object.keys(TIPOS_LINEA) as TipoLinea[]).map((tipo) => (
          <option key={tipo} value={tipo}>
            {TIPOS_LINEA[tipo]}
          </option>
        ))}
      </select>

      {linea.tipo === "alternativa" && (
        <>
          <label className="sr-only" htmlFor={id("grupo")}>
            Nombre del grupo de alternativas
          </label>
          <input
            id={id("grupo")}
            type="text"
            value={linea.grupo}
            onChange={(e) => onCambiar({ grupo: e.target.value })}
            placeholder="grupo (ej. batería)"
            className={`sm:w-36 ${CLASES_CAMPO}`}
          />
        </>
      )}

      <button
        type="button"
        onClick={onQuitar}
        className="self-start text-sm text-slate-500 hover:text-red-700"
      >
        Quitar
      </button>
    </div>
  );
}
