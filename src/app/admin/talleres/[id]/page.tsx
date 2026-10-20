import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CabeceraPanel } from "@/components/admin/cabecera-panel";
import { BotonAccionConfirmada } from "@/components/ui/boton-accion-confirmada";
import { createClient } from "@/lib/supabase/server";
import { resolverAccesoTaller } from "../acceso";
import { alternarActivoTaller } from "../actions";
import { BotonCrearAcceso } from "../_components/boton-crear-acceso";
import { CredencialAcceso } from "../_components/credencial-acceso";
import { FormularioTaller } from "../_components/formulario-taller";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("talleres").select("nombre").eq("id", id).single();

  return { title: data?.nombre ?? "Servicio técnico" };
}

export default async function TallerPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: taller } = await supabase.from("talleres").select("*").eq("id", id).single();

  if (!taller) {
    notFound();
  }

  // Lo normal es un único acceso; resolverAccesoTaller cubre también los
  // talleres sin acceso o con más de uno (datos antiguos).
  const { principal, sobrantes } = await resolverAccesoTaller(id, taller.email);

  let passwordAcceso: string | null = null;
  if (principal) {
    const { data } = await supabase
      .from("credenciales")
      .select("password")
      .eq("perfil_id", principal.id)
      .maybeSingle();
    passwordAcceso = data?.password ?? null;
  }

  const emailNoCoincide =
    principal && taller.email
      ? principal.email.toLowerCase() !== taller.email.toLowerCase()
      : false;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <CabeceraPanel
          titulo={taller.nombre}
          volver={{ href: "/admin/talleres", texto: "Servicios técnicos" }}
          acciones={
            <BotonAccionConfirmada
              etiqueta={taller.activo ? "Marcar inactivo" : "Marcar activo"}
              etiquetaPendiente="Guardando..."
              accion={alternarActivoTaller.bind(null, id, !taller.activo)}
              claseBase={`rounded-md px-3 py-1.5 text-sm font-medium ${
                taller.activo
                  ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  : "bg-green-100 text-green-700 hover:bg-green-200"
              }`}
            />
          }
        />
        <div className="mt-5 max-w-lg rounded-lg border border-slate-200 bg-white p-4">
          <FormularioTaller taller={taller} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Acceso</h2>

        {!principal && (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
            <p className="mb-3 text-sm text-slate-500">Sin acceso creado.</p>
            {taller.email ? (
              <BotonCrearAcceso tallerId={id} email={taller.email} />
            ) : (
              <p className="text-xs text-red-700">
                Añade un email en la ficha antes de crear el acceso.
              </p>
            )}
          </div>
        )}

        {principal && (
          <div className="max-w-lg rounded-lg border border-amber-300 bg-amber-50 p-4">
            <p className="mb-3 text-xs font-semibold tracking-wide text-amber-800 uppercase">
              Credenciales del servicio técnico — información interna, no visible para el cliente
            </p>

            <p className="text-sm text-slate-900">{principal.email}</p>
            {emailNoCoincide && (
              <p className="mt-1 text-xs text-red-700">
                Este email no coincide con el de la ficha ({taller.email}).
              </p>
            )}

            <div className="mt-2">
              <CredencialAcceso
                accesoId={principal.id}
                email={principal.email}
                passwordInicial={passwordAcceso}
              />
            </div>
          </div>
        )}

        {sobrantes.length > 0 && (
          <div className="mt-3 max-w-lg rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            <p className="font-medium">
              {sobrantes.length === 1
                ? "Hay 1 acceso sobrante en este servicio técnico (no se ha borrado):"
                : `Hay ${sobrantes.length} accesos sobrantes en este servicio técnico (no se han borrado):`}
            </p>
            <ul className="mt-1 list-disc pl-5">
              {sobrantes.map((s) => (
                <li key={s.id}>{s.email}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
