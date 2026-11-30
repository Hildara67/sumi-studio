import { useMemo } from 'react';
import { indicesDePalabrasClave, tokenizarConPosiciones } from '../lib/keywords';
import type { PalabraClave } from '../types';

interface Props {
  texto: string;
  indiceActivo: number;
  palabras: PalabraClave[];
  ocultar?: boolean;
  editable?: boolean;
  onAlternar?: (texto: string, indice: number) => void;
}

export function VisorTexto({ texto, indiceActivo, palabras, ocultar = false, editable = false, onAlternar }: Props) {
  const tokens = useMemo(() => tokenizarConPosiciones(texto), [texto]);
  const claves = useMemo(() => indicesDePalabrasClave(tokens, palabras), [tokens, palabras]);

  return (
    <div className="flex flex-wrap gap-x-1.5 gap-y-2 text-lg leading-relaxed">
      {tokens.map((token, indice) => {
        const esClave = claves.has(indice);
        const clases = [
          'palabra',
          esClave ? 'palabra-clave' : '',
          indice === indiceActivo ? 'palabra-activa' : '',
          ocultar && esClave ? 'palabra-oculta' : '',
        ]
          .filter(Boolean)
          .join(' ');

        if (!editable) return <span key={`${indice}-${token.inicio}`} className={clases}>{token.texto}</span>;

        return (
          <button
            key={`${indice}-${token.inicio}`}
            type="button"
            className={`${clases} hover:bg-lavanda-100`}
            title={esClave ? 'Quitar de palabras clave' : 'Marcar como palabra clave'}
            onClick={() => onAlternar?.(token.texto, indice)}
          >
            {token.texto}
          </button>
        );
      })}
    </div>
  );
}
