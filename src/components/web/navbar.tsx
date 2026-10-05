"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Menu, User, X } from "lucide-react";
import logo from "@/assets/images/marca/logo.webp";
import { ENLACES_PRINCIPALES } from "@/config/navegacion";
import { MENSAJES_ERROR_ACCESO, type ErrorAcceso } from "@/lib/auth/mensajes";
import { rutaInicio } from "@/lib/auth/rutas";
import { ModalLogin } from "./modal-login";

const CLASES_CTA =
  "inline-flex items-center justify-center gap-2 rounded-md bg-brand-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover disabled:opacity-50";

type Rol = "admin" | "cliente" | null;

type EstadoLogin = {
  next?: string;
  mensaje?: string;
  /** Abierto por ?login=1: al cerrarlo se limpian los parámetros de la URL. */
  desdeUrl?: boolean;
};

export function Navbar({ rol }: { rol: Rol }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [login, setLogin] = useState<EstadoLogin | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const esActivo = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const cerrarMenu = () => setMenuAbierto(false);

  const abrirLogin = () => {
    cerrarMenu();
    setLogin({});
  };

  const abrirLoginDesdeUrl = useCallback((datos: EstadoLogin) => setLogin(datos), []);

  const cerrarLogin = useCallback(() => {
    if (login?.desdeUrl) router.replace(pathname, { scroll: false });
    setLogin(null);
  }, [login, pathname, router]);

  // Con sesión, el botón lleva a su zona; sin sesión, abre el modal de login.
  const botonAcceso = (clasesExtra = "") =>
    rol ? (
      <Link href={rutaInicio(rol)} onClick={cerrarMenu} className={`${CLASES_CTA} ${clasesExtra}`}>
        <User className="h-4 w-4" />
        Acceso servicios técnicos
      </Link>
    ) : (
      <button type="button" onClick={abrirLogin} className={`${CLASES_CTA} ${clasesExtra}`}>
        <User className="h-4 w-4" />
        Acceso servicios técnicos
      </button>
    );

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex w-[90%] max-w-[1600px] items-center justify-between gap-4 py-3">
        <Link href="/" onClick={cerrarMenu} className="shrink-0">
          <Image src={logo} alt="Alpha Electrónica" className="h-10 w-auto" priority />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {ENLACES_PRINCIPALES.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={`text-sm font-medium transition-colors ${
                esActivo(enlace.href)
                  ? "border-b-2 border-brand-primary text-brand-primary"
                  : "border-b-2 border-transparent text-slate-700 hover:text-slate-900"
              }`}
            >
              {enlace.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">{botonAcceso()}</div>

        <button
          type="button"
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          className="text-slate-700 hover:text-slate-900 lg:hidden"
        >
          {menuAbierto ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuAbierto && (
        <div className="border-t border-slate-200 lg:hidden">
          <nav className="mx-auto flex w-[90%] max-w-[1600px] flex-col gap-1 py-3">
            {ENLACES_PRINCIPALES.map((enlace) => (
              <Link
                key={enlace.href}
                href={enlace.href}
                onClick={cerrarMenu}
                className={`rounded-md px-2 py-2 text-sm font-medium ${
                  esActivo(enlace.href) ? "text-brand-primary" : "text-slate-700 hover:text-slate-900"
                }`}
              >
                {enlace.label}
              </Link>
            ))}

            <div className="mt-2">{botonAcceso("w-full")}</div>
          </nav>
        </div>
      )}

      {!rol && (
        <Suspense fallback={null}>
          <AbrirLoginDesdeUrl onAbrir={abrirLoginDesdeUrl} />
        </Suspense>
      )}

      <ModalLogin
        abierto={login !== null}
        onCerrar={cerrarLogin}
        next={login?.next}
        mensaje={login?.mensaje}
      />
    </header>
  );
}

// El middleware y las páginas protegidas mandan a /?login=1&next=…&error=…
// cuando hace falta iniciar sesión: aquí se abre el modal con esos datos.
// Va en su propio componente, dentro de un Suspense, porque useSearchParams
// lo exige.
function AbrirLoginDesdeUrl({ onAbrir }: { onAbrir: (datos: EstadoLogin) => void }) {
  const params = useSearchParams();

  useEffect(() => {
    if (params.get("login") !== "1") return;

    const error = params.get("error");
    const mensaje =
      error && Object.hasOwn(MENSAJES_ERROR_ACCESO, error)
        ? MENSAJES_ERROR_ACCESO[error as ErrorAcceso]
        : undefined;

    onAbrir({ next: params.get("next") ?? undefined, mensaje, desdeUrl: true });
  }, [params, onAbrir]);

  return null;
}
