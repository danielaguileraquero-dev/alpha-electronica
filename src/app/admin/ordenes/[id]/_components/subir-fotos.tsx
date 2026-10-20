"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { TIPOS_FOTO_ACEPTADOS, validarFoto } from "@/lib/ordenes/fotos";
import { subirFoto } from "../fotos-actions";

// Se pueden elegir varias fotos a la vez (o hacerlas con la cámara del
// móvil); se suben de una en una para no pasar del tamaño máximo de cada
// envío al servidor.
export function SubirFotos({ ordenId }: { ordenId: string }) {
  const router = useRouter();
  const [progreso, setProgreso] = useState<string | null>(null);
  const [errores, setErrores] = useState<string[]>([]);

  async function alElegir(e: ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!archivos.length) return;

    const fallos: string[] = [];
    for (const [i, archivo] of archivos.entries()) {
      setProgreso(`Subiendo ${i + 1} de ${archivos.length}...`);

      const errorLocal = validarFoto(archivo);
      if (errorLocal) {
        fallos.push(`${archivo.name}: ${errorLocal}`);
        continue;
      }

      const datos = new FormData();
      datos.set("foto", archivo);
      const resultado = await subirFoto(ordenId, datos);
      if (resultado.error) fallos.push(`${archivo.name}: ${resultado.error}`);
    }

    setProgreso(null);
    setErrores(fallos);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        className={`inline-flex w-fit cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 ${
          progreso ? "pointer-events-none opacity-50" : ""
        }`}
      >
        <ImagePlus className="h-4 w-4" />
        {progreso ?? "Añadir fotos"}
        <input
          type="file"
          accept={TIPOS_FOTO_ACEPTADOS}
          multiple
          disabled={Boolean(progreso)}
          onChange={alElegir}
          className="sr-only"
        />
      </label>
      <p className="text-xs text-slate-500">JPEG, PNG o WebP, hasta 8 MB cada una.</p>

      {errores.length > 0 && (
        <ul role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {errores.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
