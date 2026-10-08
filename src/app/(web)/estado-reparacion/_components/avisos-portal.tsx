import Link from "next/link";

// Sin avisos por email: estos banners son la única forma en que el servicio
// técnico se entera de que tiene algo pendiente. Cada uno lleva a la orden
// más antigua de su tipo.
export function AvisosPortal({
  presupuestos,
  destinos,
}: {
  presupuestos: { total: number; ordenId: string | null };
  destinos: { total: number; ordenId: string | null };
}) {
  const plural = (n: number, singular: string, varios: string) => (n === 1 ? singular : varios);

  return (
    <>
      {presupuestos.total > 0 && presupuestos.ordenId && (
        <Link
          href={`/estado-reparacion/${presupuestos.ordenId}`}
          className="block rounded-lg border-2 border-amber-400 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 hover:bg-amber-100"
        >
          Tienes {presupuestos.total}{" "}
          {plural(presupuestos.total, "presupuesto", "presupuestos")} esperando respuesta →
        </Link>
      )}

      {destinos.total > 0 && destinos.ordenId && (
        <Link
          href={`/estado-reparacion/${destinos.ordenId}`}
          className="block rounded-lg border-2 border-orange-400 bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-900 hover:bg-orange-100"
        >
          Tienes {destinos.total} {plural(destinos.total, "aparato", "aparatos")} esperando que
          decidas qué hacer con {plural(destinos.total, "él", "ellos")} →
        </Link>
      )}
    </>
  );
}
