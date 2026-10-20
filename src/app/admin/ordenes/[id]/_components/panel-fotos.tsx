import { CLASES_TARJETA } from "@/components/admin/estilos-panel";
import { GaleriaFotos } from "@/components/ordenes/galeria-fotos";
import { BotonAccionConfirmada } from "@/components/ui/boton-accion-confirmada";
import type { FotoOrden } from "@/lib/ordenes/fotos-servidor";
import { quitarFoto } from "../fotos-actions";
import { SubirFotos } from "./subir-fotos";

// Fotos del aparato al entrar: sirven de prueba de cómo llegó. El servicio
// técnico las ve en su portal.
export function PanelFotos({ ordenId, fotos }: { ordenId: string; fotos: FotoOrden[] }) {
  return (
    <section className={CLASES_TARJETA}>
      <h2 className="mb-1 text-base font-semibold text-slate-900">Fotos del aparato</h2>
      <p className="mb-3 text-xs text-slate-500">
        Cómo llegó el aparato. El servicio técnico también las ve en su portal.
      </p>

      <div className="flex flex-col gap-4">
        {fotos.length > 0 ? (
          <GaleriaFotos
            fotos={fotos}
            acciones={(foto) => (
              <BotonAccionConfirmada
                etiqueta="Quitar"
                etiquetaPendiente="Quitando..."
                tituloConfirmar="Quitar foto"
                confirmar="La foto se borrará y el servicio técnico dejará de verla. ¿Quitarla?"
                peligro
                accion={quitarFoto.bind(null, foto.id, ordenId)}
                claseBase="text-xs text-slate-500 hover:text-red-700"
              />
            )}
          />
        ) : (
          <p className="text-sm text-slate-500">Sin fotos todavía.</p>
        )}

        <SubirFotos ordenId={ordenId} />
      </div>
    </section>
  );
}
