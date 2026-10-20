import type { Metadata } from "next";
import Link from "next/link";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
import { CLASES_BOTON_PRINCIPAL } from "@/components/ui/estilos-formulario";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Servicios técnicos" };

function InsigniaActivo({ activo }: { activo: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
        activo ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"
      }`}
    >
      {activo ? "Activo" : "Inactivo"}
    </span>
  );
}

export default async function TalleresPage() {
  const supabase = await createClient();
  const { data: talleres } = await supabase.from("talleres").select("*").order("nombre");
  const lista = talleres ?? [];

  return (
    <div className="flex flex-col gap-5">
      <CabeceraPanel
        titulo="Servicios técnicos"
        descripcion="Las empresas que os envían aparatos y sus accesos al portal"
        acciones={
          <Link href="/admin/talleres/nuevo" className={CLASES_BOTON_PRINCIPAL}>
            Nuevo servicio técnico
          </Link>
        }
      />

      {lista.length === 0 && (
        <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
          <p className="text-sm text-slate-500">No hay servicios técnicos todavía.</p>
        </div>
      )}

      {lista.length > 0 && (
        <>
          <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Nombre</th>
                  <th className="px-4 py-2 font-medium">Email</th>
                  <th className="px-4 py-2 font-medium">Teléfono</th>
                  <th className="px-4 py-2 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lista.map((taller) => (
                  <tr key={taller.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2">
                      <Link
                        href={`/admin/talleres/${taller.id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {taller.nombre}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-slate-600">{taller.email ?? "—"}</td>
                    <td className="px-4 py-2 text-slate-600">{taller.telefono ?? "—"}</td>
                    <td className="px-4 py-2">
                      <InsigniaActivo activo={taller.activo} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 md:hidden">
            {lista.map((taller) => (
              <Link
                key={taller.id}
                href={`/admin/talleres/${taller.id}`}
                className="block rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-900">{taller.nombre}</span>
                  <InsigniaActivo activo={taller.activo} />
                </div>
                <div className="mt-1 flex flex-col text-sm text-slate-600">
                  <span>{taller.email ?? "—"}</span>
                  <span>{taller.telefono ?? "—"}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
