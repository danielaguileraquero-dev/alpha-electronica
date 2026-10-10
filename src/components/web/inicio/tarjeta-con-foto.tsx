import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Tarjeta de la home: foto arriba, título, texto y enlace "Saber más".
export function TarjetaConFoto({
  imagen,
  alt,
  titulo,
  texto,
  href,
  sizes,
  insignia,
}: {
  imagen: StaticImageData;
  alt: string;
  titulo: string;
  texto: string;
  href: string;
  sizes: string;
  /** Contenido superpuesto en la esquina inferior de la foto (un icono). */
  insignia?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div className="relative h-56 w-full">
        <Image src={imagen} alt={alt} fill className="rounded-t-xl object-cover" sizes={sizes} />
        {insignia}
      </div>

      <div className="px-5 pt-6 pb-5">
        <h3 className="font-semibold text-neutral-900">{titulo}</h3>
        <p className="mt-2 text-sm text-neutral-500">{texto}</p>
        <Link
          href={href}
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-primary transition-colors hover:text-brand-primary-hover"
        >
          Saber más
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
