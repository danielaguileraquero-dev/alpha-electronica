import { obtenerPerfilActual } from "@/lib/auth/helpers";
import { BannerCookies } from "@/components/web/cookies/banner-cookies";
import { ConsentimientoCookiesProvider } from "@/components/web/cookies/consentimiento-context";
import { Footer } from "@/components/web/footer";
import { Navbar } from "@/components/web/navbar";
import { WhatsappFlotante } from "@/components/web/whatsapp-flotante";

export default async function WebLayout({ children }: { children: React.ReactNode }) {
  const perfil = await obtenerPerfilActual();

  return (
    <ConsentimientoCookiesProvider>
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar rol={perfil?.rol ?? null} />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsappFlotante />
        <BannerCookies />
      </div>
    </ConsentimientoCookiesProvider>
  );
}
