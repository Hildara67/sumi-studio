import { useState } from 'react';
import { CONTACTO, TEXTO_COMPARTIR } from '../lib/contacto';

interface Props {
  compacto?: boolean;
}

/** Compartir con el diálogo nativo del sistema cuando esté disponible. */
export function BotonesCompartir({ compacto = false }: Props) {
  const [copiado, setCopiado] = useState(false);
  const url = typeof window === 'undefined' ? CONTACTO.sitio : window.location.href;
  const tamano = compacto ? '!px-3 !py-1.5 !text-xs' : '!px-4 !py-2 !text-sm';

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2500);
    } catch {
      window.prompt('Copia el enlace:', url);
    }
  };

  const compartirNativo = async () => {
    if (!navigator.share) {
      await copiar();
      return;
    }
    try {
      await navigator.share({
        title: TEXTO_COMPARTIR.titulo,
        text: TEXTO_COMPARTIR.descripcion,
        url,
      });
    } catch {
      // El usuario canceló el diálogo del sistema.
    }
  };

  return (
    <button type="button" onClick={() => void compartirNativo()} className={`btn-secundario ${tamano}`}>
      {copiado ? '✓ Enlace copiado' : '🌸 Compartir'}
    </button>
  );
}
