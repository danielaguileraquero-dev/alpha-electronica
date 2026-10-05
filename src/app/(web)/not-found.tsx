import Link from "next/link";

export default function WebNoEncontrado() {
  return (
    <div className="mx-auto flex w-[90%] max-w-[1600px] flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-xl font-semibold text-neutral-900">No se ha encontrado esta página</h1>
      <p className="text-sm text-neutral-500">
        Puede que se haya borrado el enlace o que la dirección sea incorrecta.
      </p>
      <Link
        href="/"
        className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
