import hero from "@/assets/images/contacto/hero.webp";
import { HeroConFoto } from "@/components/web/secciones/hero-con-foto";

export function HeroContacto() {
  return (
    <HeroConFoto
      imagen={hero}
      alt="Contacto con Alpha Electrónica"
      etiqueta="Contacto"
      titulo="Hablemos de tu reparación"
      subrayado
      descripcion={
        <>
          Puedes visitarnos en nuestro taller en{" "}
          <strong className="font-semibold text-white">Santa Cruz de Tenerife</strong> o ponerte en
          contacto con nosotros antes de venir.
        </>
      }
    />
  );
}
