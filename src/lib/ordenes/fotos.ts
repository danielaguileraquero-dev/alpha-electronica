// Reglas de las fotos del aparato. Son las mismas que aplica el bucket de
// Storage (migración 004); comprobarlas antes da un mensaje claro y evita
// subir para nada un archivo que se va a rechazar.

export const BUCKET_FOTOS = "fotos-ordenes";

export const TAMANO_MAXIMO_FOTO = 8 * 1024 * 1024;

export const EXTENSIONES_FOTO: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const TIPOS_FOTO_ACEPTADOS = Object.keys(EXTENSIONES_FOTO).join(",");

export function validarFoto(archivo: { type: string; size: number }): string | null {
  if (!Object.hasOwn(EXTENSIONES_FOTO, archivo.type)) {
    return "Solo se admiten fotos JPEG, PNG o WebP.";
  }
  if (archivo.size === 0) return "El archivo está vacío.";
  if (archivo.size > TAMANO_MAXIMO_FOTO) return "La foto pesa más de 8 MB.";
  return null;
}

// Cada foto va en una carpeta con el id de su orden: los permisos de Storage
// se basan en ese primer tramo de la ruta.
export function rutaFoto(ordenId: string, nombre: string, tipo: string) {
  return `${ordenId}/${nombre}.${EXTENSIONES_FOTO[tipo]}`;
}
