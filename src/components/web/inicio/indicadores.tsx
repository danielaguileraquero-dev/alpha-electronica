import { Cpu, Search, ShieldCheck, Users } from "lucide-react";

const INDICADORES = [
  { icono: ShieldCheck, linea1: "+20 años", linea2: "de experiencia" },
  { icono: Cpu, linea1: "+15 años", linea2: "en reballing" },
  { icono: Search, linea1: "Diagnóstico técnico", linea2: "especializado" },
  { icono: Users, linea1: "Particulares, empresas", linea2: "y servicios técnicos" },
];

export function Indicadores() {
  return (
    <section className="relative z-10 bg-white">
      <div className="mx-auto mt-4 w-[90%] max-w-[1600px] md:mt-5">
        <div className="grid grid-cols-1 gap-8 overflow-hidden rounded-xl border border-neutral-200 bg-white p-6 shadow-sm sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 sm:p-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-neutral-200 lg:p-0">
          {INDICADORES.map(({ icono: Icono, linea1, linea2 }) => (
            <div key={linea1} className="flex items-center gap-4 lg:px-8 lg:py-8">
              <Icono className="h-8 w-8 shrink-0 text-brand-primary" />
              <div>
                <p className="font-semibold text-neutral-900">{linea1}</p>
                <p className="text-sm text-neutral-500">{linea2}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
