import type { Metadata } from "next";
import { BandaPinball, BandaProyecto } from "@/components/web/arcade/bandas-arcade";
import { Fabricacion } from "@/components/web/arcade/fabricacion";
import { HeroArcade } from "@/components/web/arcade/hero-arcade";
import { Pinball } from "@/components/web/arcade/pinball";
import { Restauracion } from "@/components/web/arcade/restauracion";
import { metadataPagina } from "@/lib/seo";

const title = "Restauración y máquinas arcade";
const description =
  "Restauración de máquinas recreativas, fabricación de arcades a medida y reparación de pinball en Santa Cruz de Tenerife.";

export const metadata: Metadata = metadataPagina({ titulo: title, descripcion: description });

export default function ArcadePage() {
  return (
    <>
      <HeroArcade />
      <Restauracion />
      <BandaProyecto />
      <Fabricacion />
      <BandaPinball />
      <Pinball />
    </>
  );
}
