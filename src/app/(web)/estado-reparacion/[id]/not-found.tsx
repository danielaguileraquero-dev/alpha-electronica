import Link from "next/link";

export default function OrdenPortalNoEncontrada() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-xl font-semibold text-slate-900">Esta orden no existe</h1>
      <p className="text-sm text-slate-500">
        Puede que se haya borrado el enlace o que la dirección sea incorrecta.
      </p>
      <Link
        href="/estado-reparacion"
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        Volver a mis órdenes
      </Link>
    </div>
  );
}
