// Arranca la web en local contra el proyecto de Supabase de PRUEBAS
// (npm run dev:pruebas). Las variables de .env.test.local se cargan antes de
// arrancar Next, y Next no pisa las que ya existen con las de .env.local.
// Se niega a arrancar si .env.test.local apunta a producción.

import { spawn } from "node:child_process";
import { cargarEntornoE2E } from "../e2e/entorno";

cargarEntornoE2E();

const next = spawn("npx next dev -p 3100", { stdio: "inherit", shell: true });
next.on("exit", (codigo) => process.exit(codigo ?? 0));
