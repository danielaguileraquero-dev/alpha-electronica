import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import logo from "@/assets/images/marca/logo.webp";
import { DIRECCION, NEGOCIO } from "@/config/negocio";
import { formatearFecha } from "@/lib/formato";
import { createClient } from "@/lib/supabase/server";
import { BotonImprimir } from "./_components/boton-imprimir";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("ordenes").select("numero").eq("id", id).single();

  return { title: data ? `Resguardo nº ${data.numero}` : "Resguardo" };
}

function Dato({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{etiqueta}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-slate-900">{children}</dd>
    </div>
  );
}

// Resguardo que se entrega al servicio técnico al recibir el aparato. Solo
// datos que puede ver el cliente: nunca la nota interna.
export default async function ResguardoPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: orden }, { data: precintos }] = await Promise.all([
    supabase
      .from("ordenes")
      .select(
        "numero, ref_cliente, descripcion, num_serie, averia, fecha_entrada, talleres(nombre, telefono, email, direccion)",
      )
      .eq("id", id)
      .single(),
    supabase
      .from("precintos")
      .select("id, codigo")
      .eq("orden_id", id)
      .order("creado_en", { ascending: true }),
  ]);

  if (!orden) {
    notFound();
  }

  const taller = orden.talleres;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link
          href={`/admin/ordenes/${id}`}
          className="text-sm text-slate-500 hover:text-slate-900"
        >
          ← Volver a la ficha
        </Link>
        <BotonImprimir />
      </div>

      <article className="mx-auto w-full max-w-3xl rounded-lg border border-slate-200 bg-white p-8 text-sm print:max-w-none print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="flex flex-col gap-2">
            <Image src={logo} alt={NEGOCIO.nombre} className="h-auto w-40" priority />
            <p className="text-xs text-slate-600">
              {DIRECCION.enUnaLinea}
              <br />
              Tel. {NEGOCIO.telefono} · {NEGOCIO.email}
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-lg font-semibold text-slate-900">Resguardo de entrada</h1>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              <span className="text-base font-normal text-slate-500">Nº</span>{" "}
              <span className="font-mono">{orden.numero}</span>
            </p>
            <p className="mt-1 text-slate-600">
              Fecha de entrada: {formatearFecha(orden.fecha_entrada)}
            </p>
          </div>
        </header>

        <section className="border-b border-slate-200 py-6">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Servicio técnico</h2>
          <dl className="grid grid-cols-2 gap-4">
            <Dato etiqueta="Nombre">{taller?.nombre ?? "—"}</Dato>
            <Dato etiqueta="Su referencia">{orden.ref_cliente || "—"}</Dato>
            <Dato etiqueta="Teléfono">{taller?.telefono || "—"}</Dato>
            <Dato etiqueta="Email">{taller?.email || "—"}</Dato>
            {taller?.direccion && <Dato etiqueta="Dirección">{taller.direccion}</Dato>}
          </dl>
        </section>

        <section className="border-b border-slate-200 py-6">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Aparato</h2>
          <dl className="grid grid-cols-2 gap-4">
            <Dato etiqueta="Descripción">{orden.descripcion}</Dato>
            <Dato etiqueta="Número de serie">{orden.num_serie || "—"}</Dato>
          </dl>
          <dl className="mt-4">
            <Dato etiqueta="Avería indicada">{orden.averia || "—"}</Dato>
          </dl>
        </section>

        <section className="py-6">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Precintos</h2>
          {precintos?.length ? (
            <ul className="flex flex-wrap gap-2">
              {precintos.map((p) => (
                <li
                  key={p.id}
                  className="rounded-md border border-slate-300 px-2 py-1 font-mono text-slate-900"
                >
                  {p.codigo}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500">Sin precintos registrados.</p>
          )}
        </section>
      </article>
    </div>
  );
}
