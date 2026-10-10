import Link from "next/link";
import { ArrowRight, MessagesSquare } from "lucide-react";
import { BotonAccesoPortal } from "@/components/web/boton-acceso-portal";

export function CtaFinal({ rol }: { rol: "admin" | "cliente" | null }) {
  return (
    <section className="mt-8 bg-white pb-6 md:mt-10 md:pb-8">
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="flex flex-col items-center gap-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-8 shadow-sm md:flex-row md:justify-between md:gap-10 md:p-12">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:items-start md:text-left">
            <MessagesSquare className="h-10 w-10 shrink-0 text-brand-primary" />
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-semibold text-neutral-900 md:text-3xl">
                ¿Eres un servicio técnico? Hablemos.
              </h2>
              <p className="text-neutral-600">
                Cuéntanos qué tipo de reparaciones recibes y descubre cómo podemos trabajar juntos.
                Te responderemos lo antes posible.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto md:shrink-0">
            <Link
              href="/contacto"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover"
            >
              Contáctanos
              <ArrowRight className="h-4 w-4" />
            </Link>
            <BotonAccesoPortal rol={rol} variante="tarjeta" />
          </div>
        </div>
      </div>
    </section>
  );
}
