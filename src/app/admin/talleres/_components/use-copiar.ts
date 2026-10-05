"use client";

import { useState } from "react";

// Copia texto al portapapeles y recuerda durante 2 s qué se copió, para
// cambiar la etiqueta del botón a "Copiado".
export function useCopiar<Clave extends string = string>() {
  const [copiado, setCopiado] = useState<Clave | null>(null);

  async function copiar(texto: string, clave: Clave) {
    await navigator.clipboard.writeText(texto);
    setCopiado(clave);
    setTimeout(() => setCopiado(null), 2000);
  }

  return { copiado, copiar };
}

export function mensajeCredenciales(email: string, password: string) {
  return `Acceso a Alpha Electrónica — Usuario: ${email} — Contraseña: ${password}`;
}
