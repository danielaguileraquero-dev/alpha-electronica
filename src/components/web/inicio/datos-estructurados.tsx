import { datosEstructuradosNegocio, jsonParaScript } from "@/lib/seo";

// JSON-LD del negocio en la home. Componente de servidor: no añade JS.
export function DatosEstructurados() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonParaScript(datosEstructuradosNegocio()) }}
    />
  );
}
