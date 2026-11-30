import { useEffect, useMemo, useState } from 'react';
import { normalizarRespuesta } from '../lib/validacion';
import type { Preferencias } from '../types';

interface Props {
  texto: string;
  idioma: string;
  preferencias: Preferencias;
  hablar: (texto: string, opciones: Preferencias) => void;
  detener: () => void;
}

interface Pieza {
  texto: string;
  indice: number;
  ocultar: boolean;
}

export function DictadoHuecos({ texto, idioma, preferencias, hablar, detener }: Props) {
  const [porcentaje, setPorcentaje] = useState(35);
  const [respuestas, setRespuestas] = useState<Record<number, string>>({});
  const [corregido, setCorregido] = useState(false);
  const [resultado, setResultado] = useState<{ aciertos: number; total: number } | null>(null);

  const piezas = useMemo<Pieza[]>(() => {
    const partes = texto.split(/([\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*)/gu);
    let indicePalabra = 0;
    return partes.filter(Boolean).map((parte) => {
      const esPalabra = /^[\p{L}\p{N}]/u.test(parte);
      const indice = esPalabra ? indicePalabra++ : -1;
      const ocultar =
        esPalabra && parte.length >= 4 && ((indice * 53 + 17) % 100) < porcentaje;
      return { texto: parte, indice, ocultar };
    });
  }, [texto, porcentaje]);

  const huecos = piezas.filter((pieza) => pieza.ocultar);

  useEffect(() => {
    setRespuestas({});
    setCorregido(false);
    setResultado(null);
  }, [texto, porcentaje]);

  const esCorrecta = (pieza: Pieza) =>
    normalizarRespuesta(respuestas[pieza.indice] ?? '') === normalizarRespuesta(pieza.texto);

  const comprobar = () => {
    if (!huecos.length) return;
    const aciertos = huecos.filter(esCorrecta).length;
    setResultado({ aciertos, total: huecos.length });
    setCorregido(true);
  };

  const mostrarRespuestas = () => {
    setRespuestas(
      Object.fromEntries(huecos.map((pieza) => [pieza.indice, pieza.texto])),
    );
    setResultado(null);
    setCorregido(true);
  };

  const reiniciar = () => {
    setRespuestas({});
    setCorregido(false);
    setResultado(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn-primary !py-2"
          onClick={() => hablar(texto, { ...preferencias, idioma })}
        >
          ▶ Escuchar texto
        </button>
        <button type="button" className="btn-secundario !py-2" onClick={detener}>
          ■ Detener
        </button>
        <label className="flex items-center gap-2 text-sm font-semibold text-lavanda-700">
          Huecos
          <input
            type="range"
            min="10"
            max="60"
            step="5"
            value={porcentaje}
            onChange={(evento) => setPorcentaje(Number(evento.target.value))}
            className="rango w-32"
          />
          <span className="w-9 text-xs text-tinta/60">{porcentaje}%</span>
        </label>
      </div>

      <p className="text-xs text-tinta/60">
        Escucha el texto y completa las palabras que faltan. Después comprueba tus respuestas.
      </p>

      {!huecos.length ? (
        <p className="rounded-xl bg-lavanda-50 px-4 py-3 text-sm text-lavanda-600">
          Este texto es demasiado corto para crear huecos. Prueba con un texto más largo.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline gap-x-1 gap-y-2 rounded-2xl bg-gradient-to-br from-lavanda-50/80 to-cerezo-50/80 px-5 py-6 text-lg leading-relaxed">
            {piezas.map((pieza, posicion) =>
              pieza.ocultar ? (
                <input
                  key={`hueco-${pieza.indice}-${posicion}`}
                  value={respuestas[pieza.indice] ?? ''}
                  onChange={(evento) =>
                    setRespuestas((anteriores) => ({ ...anteriores, [pieza.indice]: evento.target.value }))
                  }
                  aria-label={`Palabra ${pieza.indice + 1}`}
                  autoComplete="off"
                  spellCheck={false}
                  className={`inline-block rounded-md border-b-2 bg-white/85 px-1 py-0.5 text-center text-base font-semibold text-lavanda-700 outline-none transition focus:border-lavanda-500 ${
                    corregido
                      ? esCorrecta(pieza)
                        ? 'border-green-400 bg-green-50 text-green-700'
                        : 'border-cerezo-500 bg-cerezo-50 text-cerezo-600'
                      : 'border-lavanda-300'
                  }`}
                  style={{ width: `${Math.max(3, Math.min(14, pieza.texto.length))}ch` }}
                />
              ) : (
                <span key={`texto-${posicion}`} className="whitespace-pre-wrap">
                  {pieza.texto}
                </span>
              ),
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-primary" onClick={comprobar}>
              Comprobar huecos
            </button>
            <button type="button" className="btn-secundario" onClick={mostrarRespuestas}>
              Mostrar respuestas
            </button>
            <button type="button" className="btn-secundario" onClick={reiniciar}>
              Reiniciar
            </button>
            {resultado && (
              <p
                className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                  resultado.aciertos === resultado.total
                    ? 'bg-green-100 text-green-700'
                    : 'bg-cerezo-100 text-cerezo-600'
                }`}
              >
                {resultado.aciertos} / {resultado.total} correctas
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
