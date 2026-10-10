import { IconoWhatsapp } from "@/components/ui/iconos-marca";
import { ENLACES_CONTACTO } from "@/config/negocio";

export function CtaAveriado() {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="flex flex-col items-center gap-6 rounded-xl border border-neutral-200 bg-neutral-50 p-8 text-center shadow-sm md:flex-row md:gap-8 md:p-10 md:text-left">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-brand-primary">
            <IconoWhatsapp className="h-7 w-7 text-brand-primary" />
          </div>

          <div className="flex flex-col gap-2 md:flex-1">
            <h2 className="text-xl font-semibold text-neutral-900 md:text-2xl">
              ¿Tienes un equipo averiado?
            </h2>
            <p className="text-neutral-600">
              Escríbenos o solicita tu presupuesto sin compromiso. Estamos aquí para ayudarte.
            </p>
          </div>

          <a
            href={ENLACES_CONTACTO.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-md bg-brand-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover"
          >
            <IconoWhatsapp className="h-4 w-4" />
            Contactar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
