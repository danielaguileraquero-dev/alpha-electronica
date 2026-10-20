// Variables del test e2e. En local salen de .env.test.local (no se sube a
// GitHub) y en GitHub Actions, de los secrets del repositorio. Apuntan a un
// proyecto de Supabase SOLO de pruebas: el test crea órdenes y presupuestos
// de verdad.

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
    // Sin archivo (por ejemplo en GitHub Actions): las variables tienen que
    // venir ya del entorno. Se comprueba justo debajo.
  }

  const faltan = VARIABLES.filter((nombre) => !process.env[nombre]);
  if (faltan.length) {
    throw new Error(
      `Faltan variables del proyecto de pruebas (en .env.test.local o en el entorno): ${faltan.join(", ")}. Ver README.`,
    );
  }

  const entorno = Object.fromEntries(
    VARIABLES.map((nombre) => [nombre, process.env[nombre] as string]),
  ) as Record<Variable, string>;

  // La URL del proyecto va sin nada detrás (sin /rest/v1 ni /auth/v1):
  // el cliente de Supabase ya añade esas rutas.
  let ruta = "";
  try {
    ruta = new URL(entorno.NEXT_PUBLIC_SUPABASE_URL).pathname;
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL no es una URL válida.");
  }
  if (ruta !== "/") {
    throw new Error(
      `NEXT_PUBLIC_SUPABASE_URL debe ser solo https://xxxx.supabase.co, sin "${ruta}" al final.`,
    );
  }

  if (entorno.NEXT_PUBLIC_SUPABASE_URL.includes(REFERENCIA_PRODUCCION)) {
    throw new Error(
      ".env.test.local apunta al proyecto de PRODUCCIÓN. El test e2e solo se ejecuta contra el proyecto de pruebas.",
    );
  }

  return entorno;
}
