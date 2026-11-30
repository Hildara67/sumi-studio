import { useState } from 'react';
import { CONTACTO, TEXTO_COMPARTIR } from '../lib/contacto';

interface Props {
  compacto?: boolean;
}

/** Compartir sin OAuth ni widgets de terceros: enlaces oficiales y portapapeles. */
export function BotonesCompartir({ compacto = false }: Props) {
  const [copiado, setCopiado] = useState(false);
  const url = typeof window === 'undefined' ? CONTACTO.sitio : window.location.href;
  const texto = `${TEXTO_COMPARTIR.descripcion} ${url}`;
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
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => void compartirNativo()} className={`btn-secundario ${tamano}`}>
        Compartir
      </button>
      <a
        className={`btn-secundario ${tamano}`}
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(texto)}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Compartir en X"
      >
        X
      </a>
      <a
        className={`btn-secundario ${tamano}`}
        href={`https://wa.me/?text=${encodeURIComponent(texto)}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Compartir en WhatsApp"
      >
        WhatsApp
      </a>
      <a
        className={`btn-secundario ${tamano}`}
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Compartir en LinkedIn"
      >
        LinkedIn
      </a>
      <button type="button" onClick={() => void copiar()} className={`btn-secundario ${tamano}`}>
        {copiado ? '✓ Copiado' : 'Copiar enlace'}
      </button>
    </div>
  );
}
