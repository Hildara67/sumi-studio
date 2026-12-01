import { useEffect, useMemo, useRef } from 'react';
import { indicesDePalabrasClave, tokenizarConPosiciones, type Token } from '../lib/keywords';
import type { PalabraClave } from '../types';

interface Props {
  texto: string;
  indiceActivo: number;
  palabras: PalabraClave[];
  ocultar?: boolean;
  editable?: boolean;
  onAlternar?: (texto: string, indice: number) => void;
  variante?: 'dictado' | 'memorizar';
}

interface Oracion {
  inicio: number;
  fin: number;
  tokens: Array<{ token: Token; indice: number }>;
}

function agruparEnOraciones(texto: string, tokens: Token[]): Oracion[] {
  if (!tokens.length) return [];
  const oraciones: Oracion[] = [];
  let actual: Array<{ token: Token; indice: number }> = [];

  tokens.forEach((token, indice) => {
    actual.push({ token, indice });
    const siguiente = tokens[indice + 1];
    const finHueco = siguiente ? siguiente.inicio : texto.length;
    const hueco = texto.slice(token.fin, finHueco);
    const terminaOracion = /[.!?…]/.test(hueco) || /\n/.test(hueco) || !siguiente;
    if (terminaOracion) {
      oraciones.push({ inicio: actual[0].indice, fin: actual[actual.length - 1].indice, tokens: actual });
      actual = [];
    }
  });

  if (actual.length) {
    oraciones.push({ inicio: actual[0].indice, fin: actual[actual.length - 1].indice, tokens: actual });
  }

  return oraciones;
}

function indiceOracionActiva(oraciones: Oracion[], indiceActivo: number): number {
  if (!oraciones.length) return 0;
  if (indiceActivo < 0) return 0;
  const encontrada = oraciones.findIndex((oracion) => indiceActivo >= oracion.inicio && indiceActivo <= oracion.fin);
  return encontrada >= 0 ? encontrada : oraciones.length - 1;
}

export function VisorTexto({
  texto,
  indiceActivo,
  palabras,
  ocultar = false,
  editable = false,
  onAlternar,
  variante = 'memorizar',
}: Props) {
  const tokens = useMemo(() => tokenizarConPosiciones(texto), [texto]);
  const claves = useMemo(() => indicesDePalabrasClave(tokens, palabras), [tokens, palabras]);
  const oraciones = useMemo(() => agruparEnOraciones(texto, tokens), [texto, tokens]);
  const activoRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (indiceActivo < 0) return;
    activoRef.current?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
  }, [indiceActivo]);

  if (variante === 'dictado') {
    const actual = indiceOracionActiva(oraciones, indiceActivo);
    const visibles = oraciones
      .map((oracion, indice) => ({ oracion, indice }))
      .filter(({ indice }) => Math.abs(indice - actual) <= 1)
      .slice(0, 3);

    return (
      <div className="visor-dictado">
        <div className="mb-5 flex items-center justify-between gap-2 px-2 text-xs font-bold uppercase tracking-[0.2em] text-lavanda-400">
          <span>{indiceActivo >= 0 ? '♪ Escuchando' : '✿ Listo para dictar'}</span>
          <span>
            {oraciones.length ? `Oración ${Math.min(actual + 1, oraciones.length)} / ${oraciones.length}` : 'Sin texto'}
          </span>
        </div>
        <div className="space-y-5">
          {visibles.map(({ oracion, indice }) => {
            const distancia = Math.abs(indice - actual);
            const claseOracion = distancia === 0 ? 'oracion-activa' : 'oracion-cercana';
            return (
              <p key={`${oracion.inicio}-${oracion.fin}`} className={`oracion-dictado ${claseOracion}`}>
                {oracion.tokens.map(({ token, indice: indiceToken }) => {
                  const esActiva = indiceToken === indiceActivo;
                  return (
                    <span
                      key={`${indiceToken}-${token.inicio}`}
                      ref={esActiva ? (el) => { activoRef.current = el; } : undefined}
                      className={`palabra ${esActiva ? 'palabra-dictado-activa' : ''}`}
                    >
                      {token.texto}{' '}
                    </span>
                  );
                })}
              </p>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="visor-lyrics">
      <div className="mb-3 flex items-center justify-between gap-2 px-2 text-xs font-bold uppercase tracking-[0.2em] text-lavanda-400">
        <span>{indiceActivo >= 0 ? '♪ Reproduciendo' : '✿ Texto listo'}</span>
        <span>{indiceActivo >= 0 ? `${indiceActivo + 1} / ${tokens.length}` : `${tokens.length} palabras`}</span>
      </div>
      <div className="visor-lyrics-pantalla">
        <div className="flex flex-wrap justify-center gap-x-1.5 gap-y-3 text-lg leading-relaxed sm:text-xl">
          {tokens.map((token, indice) => {
            const esClave = claves.has(indice);
            const esActiva = indice === indiceActivo;
            const esPasada = indiceActivo >= 0 && indice < indiceActivo;
            const esFutura = indiceActivo >= 0 && indice > indiceActivo;
            const clases = [
              'palabra-lyrics',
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
