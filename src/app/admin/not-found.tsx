import Link from "next/link";

export default function AdminNoEncontrado() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-xl font-semibold text-slate-900">
        No se ha encontrado esta página
      </h1>
      <p className="text-sm text-slate-500">
        Puede que se haya borrado el enlace o que la dirección sea incorrecta.
      </p>
      <Link
        href="/admin/ordenes"
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        Volver al listado de órdenes
      </Link>
    </div>
  );
}
