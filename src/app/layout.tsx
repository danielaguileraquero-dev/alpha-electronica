import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NEGOCIO } from "@/config/negocio";
import { DESCRIPCION_SITIO, OPEN_GRAPH_BASE, TITULO_SITIO } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Los iconos (favicon.ico, icon.png, apple-icon.png) y el manifest los añade
// Next solo, por estar en esta carpeta con esos nombres.
export const metadata: Metadata = {
  metadataBase: new URL(NEGOCIO.url),
  title: {
    default: TITULO_SITIO,
    template: `%s | ${NEGOCIO.nombre}`,
  },
  description: DESCRIPCION_SITIO,
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: NEGOCIO.url,
    title: TITULO_SITIO,
    description: DESCRIPCION_SITIO,
  },
};

export const viewport: Viewport = {
  themeColor: "#dc2626",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
