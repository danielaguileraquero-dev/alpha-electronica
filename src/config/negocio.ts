// Datos del negocio: fuente única para la web, el footer, las páginas legales
// y los datos estructurados. Cambiar aquí cualquier dato de contacto.

const TELEFONO_INTERNACIONAL = "+34657165552";
const DIRECCION_BUSQUEDA = "Calle Capuchina 2 El Tablero 38107 Santa Cruz de Tenerife";
const consultaMapa = DIRECCION_BUSQUEDA.replaceAll(" ", "+");

export const NEGOCIO = {
  nombre: "Alpha Electrónica",
  // Datos del titular para el aviso legal y la política de privacidad.
  titular: "Avelino Fernández Torres",
  nif: "78570587B",
  url: "https://alphaelectronica.es",
  dominio: "alphaelectronica.es",

  telefono: "657 16 55 52",
  telefonoInternacional: TELEFONO_INTERNACIONAL,
  email: "info@alphaelectronica.es",

  direccion: {
    calle: "Calle Capuchina, 2",
    barrio: "El Tablero",
    codigoPostal: "38107",
    localidad: "Santa Cruz de Tenerife",
    region: "Canarias",
    pais: "ES",
  },

  horario: {
    dias: "Lunes a Viernes",
    horas: "9:00 – 13:30 / 16:00 – 19:00",
    // Para los datos estructurados (schema.org), de lunes a viernes.
    tramos: [
      { abre: "09:00", cierra: "13:30" },
      { abre: "16:00", cierra: "19:00" },
    ],
  },

  redes: {
    facebook: "https://www.facebook.com/share/1Hf44tqHGq/",
    instagram: "https://www.instagram.com/alphaelectronicatf",
  },
} as const;

export const ENLACES_CONTACTO = {
  telefono: `tel:${TELEFONO_INTERNACIONAL}`,
  email: `mailto:${NEGOCIO.email}`,
  whatsapp: `https://wa.me/${TELEFONO_INTERNACIONAL.slice(1)}`,
  mapa: `https://www.google.com/maps/search/?api=1&query=${consultaMapa}`,
  mapaEmbed: `https://www.google.com/maps?q=${consultaMapa}&output=embed`,
} as const;

const { calle, barrio, codigoPostal, localidad } = NEGOCIO.direccion;

// Formatos de la dirección que usa la web (los \n se muestran con
// whitespace-pre-line).
export const DIRECCION = {
  enUnaLinea: `${calle}, ${barrio}, ${codigoPostal} ${localidad}`,
  enDosLineas: `${calle}, ${barrio}\n${codigoPostal} ${localidad}`,
  enTresLineas: `${calle}\n${barrio}\n${codigoPostal} ${localidad}`,
} as const;

export const HORARIO_EN_DOS_LINEAS = `${NEGOCIO.horario.dias}\n${NEGOCIO.horario.horas}`;
