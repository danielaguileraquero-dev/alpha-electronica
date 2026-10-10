import { Briefcase, CircleCheck, ReceiptEuro, Search } from "lucide-react";
import { EncabezadoCentrado } from "@/components/web/secciones/encabezado-seccion";

const PASOS = [
  {
    icono: Briefcase,
    titulo: "1. Trae tu equipo",
    texto: "Visítanos o contáctanos. Te orientamos desde el primer momento.",
  },
  {
    icono: Search,
    titulo: "2. Revisión técnica",
    texto: "Analizamos la avería y te explicamos las opciones disponibles.",
  },
  {
    icono: ReceiptEuro,
    titulo: "3. Presupuesto",
    texto: "Presupuesto sin compromiso, claro y detallado.",
  },
  {
    icono: CircleCheck,
    titulo: "4. Reparación y entrega",
    texto: "Reparamos tu equipo y lo entregamos probado y con garantía.",
  },
];

export function Proceso() {
  return (
    <section className="mt-8 bg-white md:mt-10">
      <EncabezadoCentrado etiqueta="Cómo trabajamos" titulo="Un proceso claro y transparente" />

      <div className="relative mx-auto mt-12 w-[90%] max-w-[1600px]">
        {/* Línea discontinua que une los pasos en escritorio. */}
        <div className="absolute top-8 right-[12.5%] left-[12.5%] hidden border-t-2 border-dashed border-neutral-300 md:block" />

        <div className="grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-6">
          {PASOS.map(({ icono: Icono, titulo, texto }) => (
            <div key={titulo} className="relative flex flex-col items-center gap-4 text-center">
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-neutral-300 bg-white">
                <Icono className="h-7 w-7 text-brand-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-neutral-900">{titulo}</h3>
                <p className="mt-1 text-sm text-neutral-500">{texto}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
