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
  const parrafos = useMemo(() => {
    if (!tokens.length) return [] as Oracion[][];
    const grupos: Oracion[][] = [];
    let actual: Oracion[] = [];
    oraciones.forEach((oracion, i) => {
      actual.push(oracion);
      const siguiente = oraciones[i + 1];
      const finHueco = siguiente ? siguiente.tokens[0].token.inicio : texto.length;
      const hueco = texto.slice(oracion.tokens[oracion.tokens.length - 1].token.fin, finHueco);
      const saltoParrafo = /\n\s*\n/.test(hueco) || /\n/.test(hueco) || !siguiente;
      if (saltoParrafo) {
        grupos.push(actual);
        actual = [];
      }
    });
    if (actual.length) grupos.push(actual);
    // Si quedó todo en un solo párrafo grande, partir en bloques de 2 oraciones
    if (grupos.length === 1 && grupos[0].length > 2) {
      const partidas: Oracion[][] = [];
      for (let i = 0; i < grupos[0].length; i += 2) partidas.push(grupos[0].slice(i, i + 2));
      return partidas;
    }
    return grupos;
  }, [texto, tokens, oraciones]);
  const activoRef = useRef<HTMLElement | null>(null);
  const contenedorRef = useRef<HTMLDivElement | null>(null);
  const pausaAutoScrollHastaRef = useRef(0);

  useEffect(() => {
    if (indiceActivo < 0 || variante === 'dictado') return;
    if (Date.now() < pausaAutoScrollHastaRef.current) return;
    const contenedor = contenedorRef.current;
    const activo = activoRef.current;
    if (!contenedor || !activo) return;
    const c = contenedor.getBoundingClientRect();
    const a = activo.getBoundingClientRect();
    const fuera = a.top < c.top + 40 || a.bottom > c.bottom - 40;
    if (fuera) activo.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
  }, [indiceActivo, variante]);

  const pausarAutoScroll = () => {
    pausaAutoScrollHastaRef.current = Date.now() + 4000;
  };

  if (variante === 'dictado') {
    const actualParrafo = parrafos.findIndex((p) => p.some((o) => indiceActivo >= o.inicio && indiceActivo <= o.fin));
    const parrafoSeguro = indiceActivo < 0 ? 0 : (actualParrafo >= 0 ? actualParrafo : parrafos.length - 1);
    const visibles = parrafos.slice(parrafoSeguro, parrafoSeguro + 1);

    return (
      <div className="visor-dictado">
        <div className="mb-4 flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.2em] text-lavanda-400">
          <span>{indiceActivo >= 0 ? 'Escuchando' : 'Listo para dictar'}</span>
          <span>
            {parrafos.length ? `Parte ${Math.min(parrafoSeguro + 1, parrafos.length)} / ${parrafos.length}` : 'Sin texto'}
          </span>
        </div>
        <div className="space-y-4 text-left text-base leading-8 text-tinta/85 sm:text-lg">
          {visibles.map((parrafo, pi) => (
            <p key={`${parrafoSeguro}-${pi}`} className="m-0">
              {parrafo.flatMap((oracion) => oracion.tokens).map(({ token, indice: indiceToken }) => {
                const esActiva = indiceToken === indiceActivo;
                return (
                  <span
                    key={`${indiceToken}-${token.inicio}`}
                    className={esActiva ? 'palabra-dictado-activa' : ''}
                  >
                    {token.texto}{' '}
                  </span>
                );
              })}
            </p>
          ))}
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
      <div
        ref={contenedorRef}
        className="visor-lyrics-pantalla"
        onWheel={pausarAutoScroll}
        onTouchMove={pausarAutoScroll}
        onPointerDown={pausarAutoScroll}
      >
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
