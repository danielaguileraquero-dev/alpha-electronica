import type { Metadata } from "next";
import { MarcoPanel } from "@/components/admin/marco-panel";
import { requerirPerfil } from "@/lib/auth/helpers";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requerirPerfil("admin");

  return <MarcoPanel>{children}</MarcoPanel>;
}
