"use client";

import { useEffect, useState } from "react";

// Muestra un aviso breve ("Guardado.") cada vez que cambia la marca de
// tiempo que devuelve una Server Action al terminar bien.
export function useAvisoTemporal(marca: number | null, duracion = 3000) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (marca === null) return;
    setVisible(true);
    const temporizador = setTimeout(() => setVisible(false), duracion);
    return () => clearTimeout(temporizador);
  }, [marca, duracion]);

  return visible;
}
