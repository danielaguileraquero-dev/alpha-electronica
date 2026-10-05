export type Enlace = { href: string; label: string };

export const ENLACES_PRINCIPALES: Enlace[] = [
  { href: "/", label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/arcade", label: "Restauración y Arcade" },
  { href: "/servicios-tecnicos", label: "Servicios técnicos" },
  { href: "/contacto", label: "Contacto" },
];

// Cada enlace apunta a la sección de /servicios con ese id. La reparación de
// placas y el reballing están en la misma sección ("placa").
export const ENLACES_SERVICIOS: Enlace[] = [
  { href: "/servicios#ordenadores", label: "Ordenadores y portátiles" },
  { href: "/servicios#moviles", label: "Móviles y tablets" },
  { href: "/servicios#consolas", label: "Consolas" },
  { href: "/servicios#placa", label: "Reparación avanzada de placas" },
  { href: "/servicios#placa", label: "Reballing y microsoldadura" },
];

export const ENLACES_LEGALES: Enlace[] = [
  { href: "/aviso-legal", label: "Aviso legal" },
  { href: "/politica-de-privacidad", label: "Política de privacidad" },
  { href: "/politica-de-cookies", label: "Política de cookies" },
];
