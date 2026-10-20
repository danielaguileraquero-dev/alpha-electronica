// Variables del test e2e. Salen de .env.test.local (no se sube a GitHub) y
// apuntan a un proyecto de Supabase SOLO de pruebas: el test crea órdenes y
// presupuestos de verdad.

// Referencia del proyecto de producción: si aparece en la URL, el test no
// arranca, para no llenar la base de datos real de datos de prueba.
const REFERENCIA_PRODUCCION = "yysdekylurcxhadegujc";

const VARIABLES = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "E2E_ADMIN_EMAIL",
  "E2E_ADMIN_PASSWORD",
  "E2E_TALLER_EMAIL",
  "E2E_TALLER_PASSWORD",
] as const;

type Variable = (typeof VARIABLES)[number];

export function cargarEntornoE2E(): Record<Variable, string> {
  try {
    process.loadEnvFile(".env.test.local");
  } catch {
    throw new Error(
      "Falta .env.test.local con las claves del proyecto de Supabase de pruebas (ver README).",
    );
  }

  const faltan = VARIABLES.filter((nombre) => !process.env[nombre]);
  if (faltan.length) {
    throw new Error(`Faltan variables en .env.test.local: ${faltan.join(", ")}`);
  }

  const entorno = Object.fromEntries(
    VARIABLES.map((nombre) => [nombre, process.env[nombre] as string]),
  ) as Record<Variable, string>;

  if (entorno.NEXT_PUBLIC_SUPABASE_URL.includes(REFERENCIA_PRODUCCION)) {
    throw new Error(
      ".env.test.local apunta al proyecto de PRODUCCIÓN. El test e2e solo se ejecuta contra el proyecto de pruebas.",
    );
  }

  return entorno;
}
