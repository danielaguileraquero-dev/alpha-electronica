// Supabase Auth devuelve sus errores en inglés: se traducen aquí para que
// nunca llegue texto crudo a la interfaz.

export function esEmailDuplicado(mensaje: string | undefined) {
  const m = mensaje ?? "";
  return (
    m.includes("already registered") ||
    m.includes("already been registered") ||
    m.includes("already exists")
  );
}

export function traducirErrorCrearUsuario(mensaje: string | undefined): string {
  if (esEmailDuplicado(mensaje)) {
    return "Ya existe un acceso con ese email.";
  }
  const m = mensaje ?? "";
  if (m.includes("invalid format") || m.includes("Unable to validate email")) {
    return "El email no es válido.";
  }
  return "No se pudo crear el acceso.";
}
