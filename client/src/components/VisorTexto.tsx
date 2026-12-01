import { useEffect, useMemo, useRef } from 'react';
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
  const activoRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (indiceActivo < 0) return;
    activoRef.current?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
  }, [indiceActivo]);

  return (
    <div className="visor-karaoke">
      <div className="mb-3 flex items-center justify-between gap-2 px-2 text-xs font-bold uppercase tracking-[0.2em] text-lavanda-400">
        <span>{indiceActivo >= 0 ? '♪ Reproduciendo' : '✿ Texto listo'}</span>
        <span>
          {indiceActivo >= 0 ? `${indiceActivo + 1} / ${tokens.length}` : `${tokens.length} palabras`}
        </span>
      </div>
      <div className="visor-karaoke-pantalla">
        <div className="flex flex-wrap justify-center gap-x-1.5 gap-y-3 text-lg leading-relaxed sm:text-xl">
          {tokens.map((token, indice) => {
            const esClave = claves.has(indice);
            const esActiva = indice === indiceActivo;
            const esPasada = indiceActivo >= 0 && indice < indiceActivo;
            const esFutura = indiceActivo >= 0 && indice > indiceActivo;
            const clases = [
              'palabra',
              esClave ? 'palabra-clave' : '',
              esActiva ? 'palabra-activa' : '',
              esPasada ? 'palabra-pasada' : '',
              esFutura ? 'palabra-futura' : '',
              ocultar && esClave ? 'palabra-oculta' : '',
            ]
              .filter(Boolean)
              .join(' ');

            if (!editable) {
              return (
                <span
                  key={`${indice}-${token.inicio}`}
                  ref={esActiva ? (el) => { activoRef.current = el; } : undefined}
                  className={clases}
                >
                  {token.texto}
                </span>
              );
            }

            return (
              <button
                key={`${indice}-${token.inicio}`}
                ref={esActiva ? (el) => { activoRef.current = el; } : undefined}
                type="button"
                className={`${clases} hover:bg-lavanda-100/70`}
                title={esClave ? 'Quitar de palabras clave' : 'Marcar como palabra clave'}
                onClick={() => onAlternar?.(token.texto, indice)}
              >
                {token.texto}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
