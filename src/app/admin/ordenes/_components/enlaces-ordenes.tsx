import Link from "next/link";

// "nº 12, nº 30": enlaces a otras órdenes del mismo aparato.
export function EnlacesOrdenes({
  ordenes,
  nuevaPestana = false,
}: {
  ordenes: readonly { id: string; numero: number | string }[];
  nuevaPestana?: boolean;
}) {
  return ordenes.map((orden, i) => (
    <span key={orden.id}>
      {i > 0 && ", "}
      <Link
        href={`/admin/ordenes/${orden.id}`}
        target={nuevaPestana ? "_blank" : undefined}
        className="font-medium underline"
      >
        nº {orden.numero}
      </Link>
    </span>
  ));
}
