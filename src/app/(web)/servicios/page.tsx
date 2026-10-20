import type { Metadata } from "next";
import { Cpu, Gamepad2, Monitor, Smartphone } from "lucide-react";
import consolas from "@/assets/images/servicios/consolas.webp";
import moviles from "@/assets/images/servicios/moviles.webp";
import ordenadores from "@/assets/images/servicios/ordenadores.webp";
import placa from "@/assets/images/servicios/placa.webp";
import { BloqueCategoria } from "@/components/web/servicios/bloque-categoria";
import { CtaAveriado } from "@/components/web/servicios/cta-averiado";
import { HeroServicios } from "@/components/web/servicios/hero-servicios";
import { metadataPagina } from "@/lib/seo";

const title = "Servicios de reparación";
const description =
  "Reparación de ordenadores, móviles, consolas y electrónica a nivel de placa: reballing, microsoldadura y diagnóstico avanzado en Santa Cruz de Tenerife.";

export const metadata: Metadata = metadataPagina({ titulo: title, descripcion: description });

const CATEGORIAS = [
  {
    id: "ordenadores",
    imagen: ordenadores,
    alt: "Reparación de ordenador portátil a nivel de placa",
    icono: Monitor,
    titulo: "Ordenadores y portátiles",
    parrafo:
      "Solucionamos problemas de encendido, carga, conexiones, sobrecalentamiento y fallos de placa base. Realizamos reparaciones, limpieza interna y sustitución de componentes para mejorar el rendimiento y alargar la vida útil.",
    puntos: [
      "Reparación de chipsets, gráficas y BIOS",
      "Puertos de carga, USB y HDMI",
      "Sobrecalentamiento y limpieza interna",
      "Reparación de placa base y sustitución de componentes",
    ],
  },
  {
    id: "moviles",
    imagen: moviles,
    alt: "Reparación de móvil a nivel de placa",
    icono: Smartphone,
    titulo: "Móviles y tablets",
    parrafo:
      "Reparamos pantallas, baterías, conectores de carga y cualquier fallo de software o hardware. Cuidamos tu dispositivo con piezas de calidad y pruebas exhaustivas.",
    puntos: [
      "Pantallas táctiles y LCD",
      "Baterías y carga",
      "Conectores de carga y puertos",
      "Recuperación de datos y software",
      "Diagnóstico rápido y transparente",
    ],
  },
  {
    id: "consolas",
    imagen: consolas,
    alt: "Reparación de consola de videojuegos",
    icono: Gamepad2,
    titulo: "Consolas",
    parrafo:
      "Diagnóstico y reparación de consolas de última generación. Corregimos fallos de encendido, sobrecalentamiento, lectura de discos y problemas de imagen.",
    puntos: [
      "Limpieza profunda y cambio de pasta térmica",
      "Reparación de HDMI y puertos de alimentación",
      "Reballing de chips (CPU / GPU)",
      "Reparación de placa base y componentes",
    ],
  },
  {
    id: "placa",
    imagen: placa,
    alt: "Reparación a nivel de placa con microsoldadura",
    icono: Cpu,
    titulo: "Electrónica avanzada / nivel de placa",
    parrafo:
      "Intervenimos a nivel de placa con herramientas profesionales para diagnósticos complejos y reparaciones precisas.",
    puntos: [
      "Diagnóstico avanzado y análisis de fallos",
      "Microsoldadura y reballing de BGA",
      "Reparación de pistas y componentes SMD",
      "Soluciones a fallos complejos en circuitos",
      "Trabajos realizados con garantía",
    ],
  },
];

export default function ServiciosPage() {
  return (
    <>
      <HeroServicios />

      {/* Se alternan foto a la derecha / fondo claro y foto a la izquierda /
          fondo oscuro. */}
      {CATEGORIAS.map((categoria, i) => (
        <BloqueCategoria
          key={categoria.id}
          {...categoria}
          imagenALaDerecha={i % 2 === 0}
          fondo={i % 2 === 0 ? "claro" : "oscuro"}
        />
      ))}

      <CtaAveriado />
    </>
  );
}
