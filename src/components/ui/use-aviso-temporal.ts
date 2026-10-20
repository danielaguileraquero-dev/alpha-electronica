"use client";

import { useEffect, useState } from "react";

// Muestra un aviso breve ("Guardado.") cada vez que cambia la marca de
// tiempo que devuelve una Server Action al terminar bien. El aviso se ve
// mientras la marca actual no haya caducado.
export function useAvisoTemporal(marca: number | null, duracion = 3000) {
  const [marcaCaducada, setMarcaCaducada] = useState<number | null>(null);

  useEffect(() => {
    if (marca === null) return;
    const temporizador = setTimeout(() => setMarcaCaducada(marca), duracion);
    return () => clearTimeout(temporizador);
  }, [marca, duracion]);

  return marca !== null && marca !== marcaCaducada;
}
