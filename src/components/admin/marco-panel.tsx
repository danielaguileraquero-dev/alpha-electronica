"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu } from "lucide-react";
import logo from "@/assets/images/marca/logo-footer.webp";
import { BarraLateral } from "./barra-lateral";

// Estructura del panel: barra lateral fija en escritorio y desplegable en el
// móvil, y el contenido con su propio scroll. Al imprimir solo queda el
// contenido (por ejemplo, el resguardo de entrada).
export function MarcoPanel({ children }: { children: React.ReactNode }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-admin-canvas print:block print:h-auto print:overflow-visible print:bg-white">
      {menuAbierto && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={() => setMenuAbierto(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-56 shrink-0 transform print:hidden shadow-lg transition-transform duration-200 ease-in-out lg:static lg:z-auto lg:translate-x-0 lg:shadow-none ${
          menuAbierto ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <BarraLateral onNavegar={() => setMenuAbierto(false)} />
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden print:block print:overflow-visible">
        <div className="flex items-center gap-4 bg-neutral-950 px-4 py-3 lg:hidden print:hidden">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            className="text-neutral-300 hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Image src={logo} alt="Alpha Electrónica" className="h-7 w-auto" />
        </div>

        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8 print:overflow-visible print:p-0">
          <div className="mx-auto max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
