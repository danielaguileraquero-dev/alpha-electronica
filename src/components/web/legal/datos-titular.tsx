import { DIRECCION, NEGOCIO } from "@/config/negocio";

// Datos identificativos del titular (LSSI-CE y RGPD), desde la
// configuración del negocio.
export function DatosTitular({
  etiqueta,
  conWeb = false,
}: {
  /** "Titular" en el aviso legal, "Responsable" en la política de privacidad. */
  etiqueta: string;
  conWeb?: boolean;
}) {
  return (
    <ul>
      <li>
        <strong>{etiqueta}:</strong> {NEGOCIO.titular} (en adelante, &ldquo;{NEGOCIO.nombre}
        &rdquo;)
      </li>
      <li>
        <strong>NIF:</strong> {NEGOCIO.nif}
      </li>
      <li>
        <strong>Domicilio:</strong> {DIRECCION.enUnaLinea}
      </li>
      <li>
        <strong>Teléfono:</strong> {NEGOCIO.telefono}
      </li>
      <li>
        <strong>Email:</strong> {NEGOCIO.email}
      </li>
      {conWeb && (
        <li>
          <strong>Sitio web:</strong> {NEGOCIO.url}
        </li>
      )}
    </ul>
  );
}
