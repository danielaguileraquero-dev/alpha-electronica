import type { ReactNode } from "react";

// Maqueta común de las páginas legales (aviso legal, privacidad y cookies):
// mismo encabezado y mismos estilos para el contenido, que llega como HTML
// semántico normal (h2, p, ul, table...).
export function PaginaLegal({
  titulo,
  fechaActualizacion,
  children,
}: {
  titulo: string;
  fechaActualizacion: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-neutral-900 md:text-4xl">{titulo}</h1>
          <div className="mt-3 h-1 w-14 rounded-full bg-brand-primary" />
          <p className="mt-4 text-sm text-neutral-500">
            Última actualización: {fechaActualizacion}
          </p>
        </header>

        <div className="text-neutral-600 [&_a]:text-brand-primary [&_a]:underline [&_a]:underline-offset-2 [&_a]:transition-colors [&_a:hover]:text-brand-primary-hover [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-neutral-900 [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-neutral-800 [&_li]:leading-relaxed [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_p]:mb-4 [&_p]:leading-relaxed [&_strong]:font-semibold [&_strong]:text-neutral-900 [&_table]:w-full [&_table]:min-w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border-b [&_td]:border-neutral-100 [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top [&_td]:text-neutral-600 [&_th]:border-b [&_th]:border-neutral-200 [&_th]:py-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-semibold [&_th]:text-neutral-900 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
          {children}
        </div>
      </div>
    </section>
  );
}
