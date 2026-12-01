import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentos } from '../hooks/useDocumentos';
import { usePreferencias } from '../hooks/usePreferencias';
import { api } from '../lib/api';
import { detectarPalabrasClave, tokenizarConPosiciones, type Token } from '../lib/keywords';
import { useSpeech } from '../lib/speech';
import { normalizarRespuesta } from '../lib/validacion';

type Nivel = 'facil' | 'intermedio' | 'dificil';
type EstadoPalabra = 'pendiente' | 'correcta' | 'revelada';

function elegirOcultas(tokens: Token[], keywords: { posicion: number }[], nivel: Nivel): Set<number> {
  if (nivel === 'facil') return new Set();
  const setKeywords = new Set(keywords.map((k) => k.posicion));
  const candidatos = tokens
    .map((t, i) => ({ i, t }))
    .filter(({ i, t }) => t.texto.length > 2 && (setKeywords.has(i) || t.texto.length > 4));
  const proporcion = nivel === 'intermedio' ? 0.22 : 0.45;
  const cantidad = Math.max(3, Math.round(candidatos.length * proporcion));
  return new Set(
    candidatos
      .sort((a, b) => (setKeywords.has(b.i) ? 1 : 0) - (setKeywords.has(a.i) ? 1 : 0) || a.i - b.i)
      .slice(0, cantidad)
      .map((e) => e.i),
  );
}

function esLetraONum(c: string) {
  return /[\p{L}\p{N}]/u.test(c);
}

function coincide(esperado: string, escrito: string) {
  if (/\s/.test(esperado)) return /\s/.test(escrito);
  if (esLetraONum(esperado)) return normalizarRespuesta(esperado) === normalizarRespuesta(escrito);
  return esperado === escrito;
}

export function EscrituraGuiada() {
  const { documentos } = useDocumentos();
  const { preferencias } = usePreferencias();
  const { hablar, detener } = useSpeech();
  const [documentoId, setDocumentoId] = useState('');
  const [texto, setTexto] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [nivel, setNivel] = useState<Nivel>('facil');
  const [iniciado, setIniciado] = useState(false);
  const [indice, setIndice] = useState(0);
  const [escritura, setEscritura] = useState('');
  const [erroresPalabra, setErroresPalabra] = useState(0);
  const [estados, setEstados] = useState<Record<number, EstadoPalabra>>({});
  const [ocultas, setOcultas] = useState<Set<number>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const audioPalabraHechaRef = useRef(-1);

  const tokens = useMemo(() => tokenizarConPosiciones(texto), [texto]);
  const total = tokens.length;
  const completado = iniciado && indice >= total;
  const aciertos = Object.values(estados).filter((v) => v === 'correcta').length;

  const objetivoPara = useCallback((i: number) => {
    const token = tokens[i];
    if (!token) return '';
    const siguiente = tokens[i + 1];
    const fin = siguiente ? siguiente.inicio : texto.length;
    return texto.slice(token.inicio, fin);
  }, [texto, tokens]);

  useEffect(() => () => detener(), [detener]);

  useEffect(() => {
    if (iniciado && !completado) inputRef.current?.focus();
  }, [iniciado, indice, completado]);

  const elegirDocumento = async (id: string) => {
    setDocumentoId(id);
    detener();
    setIniciado(false);
    setEstados({});
    setIndice(0);
    setEscritura('');
    setErroresPalabra(0);
    audioPalabraHechaRef.current = -1;
    if (!id) { setTexto(''); return; }
    const [{ documento }, { palabras }] = await Promise.all([
      api.obtenerDocumento(id),
      api.obtenerPalabras(id),
    ]);
    setTexto(documento.contenido);
    setIdioma(documento.idioma);
    const toks = tokenizarConPosiciones(documento.contenido);
    const keys = palabras.length ? palabras : detectarPalabrasClave(documento.contenido, documento.idioma);
    setOcultas(elegirOcultas(toks, keys, nivel));
  };

  const reiniciar = (nuevoNivel = nivel) => {
    detener();
    const keys = detectarPalabrasClave(texto, idioma);
    setOcultas(elegirOcultas(tokens, keys, nuevoNivel));
    setNivel(nuevoNivel);
    setIniciado(true);
    setIndice(0);
    setEscritura('');
    setErroresPalabra(0);
    setEstados({});
    audioPalabraHechaRef.current = -1;
    if (tokens[0]) hablar(tokens[0].texto, { ...preferencias, idioma });
  };

  const avanzar = useCallback((estado: EstadoPalabra, audioYaHecho = false) => {
    setEstados((prev) => ({ ...prev, [indice]: estado }));
    const siguiente = indice + 1;
    setIndice(siguiente);
    setEscritura('');
    setErroresPalabra(0);
    audioPalabraHechaRef.current = -1;
    if (tokens[siguiente]) {
      if (!audioYaHecho) hablar(tokens[siguiente].texto, { ...preferencias, idioma });
    } else {
      detener();
    }
  }, [detener, hablar, idioma, indice, preferencias, tokens]);

  const manejarCambio = (valor: string) => {
    if (!iniciado || completado) return;
    const actual = tokens[indice];
    if (!actual) return;
    const objetivo = objetivoPara(indice);
    const largoPalabra = actual.texto.length;

    if (valor.length < escritura.length) {
      setEscritura(valor);
      return;
    }

    const nuevoChar = valor.slice(escritura.length);
    let nuevoEscritura = escritura;
    let nuevosErrores = erroresPalabra;

    for (const ch of nuevoChar) {
      const pos = nuevoEscritura.length;
      if (pos >= objetivo.length) break;
      const esperado = objetivo[pos];
      const prefijoCorrecto = nuevoEscritura.split('').every((c, i) => coincide(objetivo[i], c));
      if (!prefijoCorrecto) break;

      if (coincide(esperado, ch)) {
        const charAceptado = /\s/.test(esperado) ? esperado : esperado;
        nuevoEscritura += charAceptado;

        // Audio al completar la palabra (no el gap)
        if (nuevoEscritura.length === largoPalabra && audioPalabraHechaRef.current !== indice) {
          audioPalabraHechaRef.current = indice;
          const siguiente = tokens[indice + 1];
          if (siguiente) hablar(siguiente.texto, { ...preferencias, idioma });
        }

        if (nuevoEscritura.length === objetivo.length) {
          setEscritura(nuevoEscritura);
          avanzar('correcta', audioPalabraHechaRef.current === indice);
          return;
        }
      } else {
        nuevosErrores += 1;
        if (nuevosErrores >= 3) {
          setEscritura('');
          setErroresPalabra(0);
          avanzar('revelada', false);
          return;
        }
        setErroresPalabra(nuevosErrores);
        setEscritura(nuevoEscritura + ch);
        return;
      }
    }

    setErroresPalabra(nuevosErrores);
    setEscritura(nuevoEscritura);
  };

  const enfocar = () => inputRef.current?.focus();

  const segmentos = useMemo(() => {
    const segs: Array<{ tipo: 'texto' | 'token'; valor: string; tokenIndex?: number }> = [];
    let cursor = 0;
    tokens.forEach((token, i) => {
      if (token.inicio > cursor) segs.push({ tipo: 'texto', valor: texto.slice(cursor, token.inicio) });
      segs.push({ tipo: 'token', valor: token.texto, tokenIndex: i });
      cursor = token.fin;
    });
    if (cursor < texto.length) segs.push({ tipo: 'texto', valor: texto.slice(cursor) });
    return segs;
  }, [texto, tokens]);

  return (
    <section className="space-y-4">
      <div className="tarjeta-lavanda space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-lavanda-700">Escritura guiada</h2>
            <p className="mt-1 text-sm text-tinta/70">Transcribe como en un software de mecanografía: escribe y el texto se revela a tu ritmo.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['facil', 'intermedio', 'dificil'] as Nivel[]).map((n) => (
              <button
                key={n}
                type="button"
                className={nivel === n ? 'btn-primary !py-1.5 !px-3 text-sm' : 'btn-secundario !py-1.5 !px-3 text-sm'}
                onClick={() => reiniciar(n)}
                disabled={!texto}
              >
                {n === 'facil' ? 'Fácil' : n === 'intermedio' ? 'Intermedio' : 'Difícil'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-56 flex-1 text-sm font-semibold">
            Texto
            <select className="input mt-1" value={documentoId} onChange={(e) => void elegirDocumento(e.target.value)}>
              <option value="">— Elegir documento —</option>
              {documentos.map((d) => <option key={d.id} value={d.id}>{d.titulo}</option>)}
            </select>
          </label>
          <button type="button" className="btn-primary" onClick={() => reiniciar(nivel)} disabled={!texto}>
            {iniciado ? 'Reiniciar' : 'Empezar'}
          </button>
        </div>
        {!documentos.length && <p className="text-xs text-tinta/60">Primero <Link to="/documentos" className="enlace">crea un texto</Link>.</p>}
        <p className="text-xs text-lavanda-500">
          {nivel === 'facil' && 'Fácil: todo el texto es guía tenue; se vuelve claro al escribirlo.'}
          {nivel === 'intermedio' && 'Intermedio: palabras clave ocultas dentro del flujo.'}
          {nivel === 'dificil' && 'Difícil: más palabras ocultas y menos guía.'}
          {' '}3 intentos por palabra.
        </p>
      </div>

      {texto && (
        <div className="tarjeta" onClick={enfocar}>
          {completado ? (
            <div className="py-8 text-center">
              <h3 className="text-2xl font-bold text-lavanda-700">¡Práctica terminada!</h3>
              <p className="mt-2 text-sm text-tinta/70">{aciertos} de {total} palabras correctas.</p>
              <button type="button" className="btn-primary mt-5" onClick={() => reiniciar(nivel)}>Repetir</button>
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.2em] text-lavanda-400">
                <span>{iniciado ? `Palabra ${indice + 1} / ${total}` : 'Listo para transcribir'}</span>
                <span>{aciertos} correctas · {erroresPalabra > 0 ? `error ${erroresPalabra}/3` : 'flujo continuo'}</span>
              </div>

              <div className="relative rounded-2xl bg-white/70 px-5 py-6 text-lg leading-10 text-tinta/85 sm:text-xl">
                <input
                  ref={inputRef}
                  className="absolute h-0 w-0 opacity-0"
                  value={iniciado ? escritura : ''}
                  onChange={(e) => manejarCambio(e.target.value)}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete="off"
                  aria-label="Escribe aquí para transcribir"
                />
                <p className="m-0 whitespace-pre-wrap break-words">
                  {segmentos.map((seg, si) => {
                    if (seg.tipo === 'texto') {
                      const prev = segmentos[si - 1];
                      if (prev?.tipo === 'token') return null;
                      return <span key={si}>{seg.valor}</span>;
                    }
                    const i = seg.tokenIndex!;
                    const estado = estados[i];
                    const esActual = iniciado && i === indice;
                    const oculto = ocultas.has(i);
                    const gap = objetivoPara(i).slice(seg.valor.length);

                    if (estado === 'correcta') {
                      return <span key={si}><span className="text-lavanda-700">{seg.valor}</span><span>{gap}</span></span>;
                    }
                    if (estado === 'revelada') {
                      return <span key={si}><span className="rounded bg-cerezo-50 px-0.5 text-cerezo-500 underline decoration-cerezo-300">{seg.valor}</span><span>{gap}</span></span>;
                    }
                    if (esActual) {
                      const chars = seg.valor.split('');
                      const objetivo = seg.valor + gap;
                      return (
                        <span key={si} className="rounded bg-lavanda-50/70 px-0.5">
                          {objetivo.split('').map((ch, ci) => {
                            const escrito = escritura[ci];
                            const enGap = ci >= chars.length;
                            if (escrito === undefined) {
                              const esCursor = ci === escritura.length;
                              const guia = enGap ? ch : (oculto ? '_' : ch);
                              const claseGuia = esCursor
                                ? 'border-b-2 border-lavanda-500 text-lavanda-400'
                                : enGap
                                  ? 'text-tinta/40'
                                  : oculto ? 'text-lavanda-300' : 'text-tinta/35';
                              return <span key={ci} className={claseGuia}>{guia === ' ' ? '\u00A0' : guia}</span>;
                            }
                            const ok = coincide(ch, escrito);
                            const mostrado = ok ? ch : escrito;
                            return <span key={ci} className={ok ? 'text-lavanda-700' : 'bg-cerezo-100 text-cerezo-600'}>{mostrado === ' ' ? '\u00A0' : mostrado}</span>;
                          })}
                          {erroresPalabra > 0 && <span className="ml-1 align-middle text-xs text-cerezo-400">{erroresPalabra}/3</span>}
                        </span>
                      );
                    }
                    if (oculto) {
                      return <span key={si}><span className="rounded bg-lavanda-100/70 px-0.5 text-transparent select-none">{seg.valor.replace(/\S/g, '_')}</span><span className={iniciado ? 'text-tinta/25' : 'text-tinta/70'}>{gap}</span></span>;
                    }
                    return <span key={si}><span className={iniciado ? 'text-tinta/25' : 'text-tinta/70'}>{seg.valor}</span><span className={iniciado ? 'text-tinta/25' : 'text-tinta/70'}>{gap}</span></span>;
                  })}
                </p>
              </div>
              {iniciado && !completado && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn-secundario" onClick={() => tokens[indice] && hablar(tokens[indice].texto, { ...preferencias, idioma })}>🔊 Repetir palabra</button>
                  <span className="self-center text-xs text-tinta/55">Escribe directo, incluyendo espacios y signos; usa retroceso para corregir.</span>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
