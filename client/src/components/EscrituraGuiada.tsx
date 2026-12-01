import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentos } from '../hooks/useDocumentos';
import { usePreferencias } from '../hooks/usePreferencias';
import { api } from '../lib/api';
import { detectarPalabrasClave, tokenizarConPosiciones, type Token } from '../lib/keywords';
import { useSpeech } from '../lib/speech';
import { normalizarRespuesta } from '../lib/validacion';

type Nivel = 'facil' | 'intermedio' | 'dificil';

function elegirOcultas(tokens: Token[], keywords: { posicion: number }[], nivel: Nivel): Set<number> {
  if (nivel === 'facil') return new Set();
  const setKeywords = new Set(keywords.map((k) => k.posicion));
  const candidatos = tokens
    .map((t, i) => ({ i, t }))
    .filter(({ i, t }) => t.texto.length > 2 && (setKeywords.has(i) || t.texto.length > 4));
  const proporcion = nivel === 'intermedio' ? 0.22 : 0.45;
  const cantidad = Math.max(3, Math.round(candidatos.length * proporcion));
  const elegidos = candidatos
    .sort((a, b) => (setKeywords.has(b.i) ? 1 : 0) - (setKeywords.has(a.i) ? 1 : 0) || a.i - b.i)
    .slice(0, cantidad);
  return new Set(elegidos.map((e) => e.i));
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
  const [entrada, setEntrada] = useState('');
  const [intentos, setIntentos] = useState(0);
  const [error, setError] = useState(false);
  const [resueltos, setResueltos] = useState<Record<number, 'correcto' | 'revelado'>>({});
  const [ocultas, setOcultas] = useState<Set<number>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  const tokens = useMemo(() => tokenizarConPosiciones(texto), [texto]);
  const total = tokens.length;
  const actual = tokens[indice];
  const completado = iniciado && indice >= total;
  const aciertos = Object.values(resueltos).filter((v) => v === 'correcto').length;

  useEffect(() => {
    if (iniciado && !completado) inputRef.current?.focus();
  }, [iniciado, indice, completado]);

  useEffect(() => () => detener(), [detener]);

  const elegirDocumento = async (id: string) => {
    setDocumentoId(id);
    detener();
    setIniciado(false);
    setResueltos({});
    setIndice(0);
    setEntrada('');
    setIntentos(0);
    setError(false);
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
    setEntrada('');
    setIntentos(0);
    setError(false);
    setResueltos({});
    if (tokens[0]) hablar(tokens[0].texto, { ...preferencias, idioma });
  };

  const avanzar = (estado: 'correcto' | 'revelado') => {
    setResueltos((prev) => ({ ...prev, [indice]: estado }));
    const siguiente = indice + 1;
    setIndice(siguiente);
    setEntrada('');
    setIntentos(0);
    setError(false);
    if (tokens[siguiente]) {
      hablar(tokens[siguiente].texto, { ...preferencias, idioma });
    } else {
      detener();
    }
  };

  const comprobar = () => {
    if (!actual) return;
    const ok = normalizarRespuesta(entrada) === normalizarRespuesta(actual.texto);
    if (ok) {
      avanzar('correcto');
      return;
    }
    const nuevosIntentos = intentos + 1;
    setIntentos(nuevosIntentos);
    setError(true);
    setEntrada('');
    if (nuevosIntentos >= 3) {
      avanzar('revelado');
    }
  };

  const esOculta = (i: number) => ocultas.has(i);

  return (
    <section className="space-y-4">
      <div className="tarjeta-lavanda space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-lavanda-700">Escritura guiada</h2>
            <p className="mt-1 text-sm text-tinta/70">Transcribe el texto mientras lo escuchas. Escribe directamente sobre cada palabra.</p>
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
          {nivel === 'facil' && 'Fácil: todo el texto es guía tenue; se vuelve claro al escribirlo bien.'}
          {nivel === 'intermedio' && 'Intermedio: algunas palabras clave están ocultas; debes recordarlas.'}
          {nivel === 'dificil' && 'Difícil: más palabras ocultas y menos guía visual.'}
          {' '}3 intentos por palabra antes de mostrar la correcta.
        </p>
      </div>

      {texto && (
        <div className="tarjeta">
          {completado ? (
            <div className="py-8 text-center">
              <h3 className="text-2xl font-bold text-lavanda-700">¡Práctica terminada!</h3>
              <p className="mt-2 text-sm text-tinta/70">{aciertos} de {total} palabras correctas a la primera o dentro de los intentos.</p>
              <button type="button" className="btn-primary mt-5" onClick={() => reiniciar(nivel)}>Repetir</button>
            </div>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.2em] text-lavanda-400">
                <span>{iniciado ? `Palabra ${indice + 1} / ${total}` : 'Listo para transcribir'}</span>
                <span>{aciertos} correctas</span>
              </div>
              <div className="rounded-2xl bg-white/70 px-5 py-6 text-lg leading-10 text-tinta/85 sm:text-xl">
                {tokens.map((token, i) => {
                  const estado = resueltos[i];
                  const esActual = iniciado && i === indice;
                  const oculto = esOculta(i);

                  if (estado === 'correcto') {
                    return <span key={i} className="mr-1.5 inline-block rounded px-1 text-lavanda-700">{token.texto}</span>;
                  }
                  if (estado === 'revelado') {
                    return <span key={i} className="mr-1.5 inline-block rounded bg-cerezo-50 px-1 text-cerezo-500 underline decoration-cerezo-300">{token.texto}</span>;
                  }
                  if (esActual) {
                    const ancho = Math.max(token.texto.length, 4);
                    return (
                      <span key={i} className="mr-1.5 inline-block align-baseline">
                        <input
                          ref={inputRef}
                          className={`input !inline-block !w-auto !px-2 !py-1 text-base sm:text-lg ${error ? 'border-cerezo-400 bg-cerezo-50' : 'border-lavanda-300 bg-lavanda-50/40'}`}
                          style={{ width: `${ancho + 2}ch` }}
                          value={entrada}
                          onChange={(e) => { setEntrada(e.target.value); setError(false); }}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); comprobar(); } }}
                          autoCapitalize="off"
                          autoCorrect="off"
                          spellCheck={false}
                          aria-label={`Escribe la palabra ${i + 1}`}
                        />
                        <span className="ml-1 text-xs text-cerezo-400">{error ? `Intento ${intentos}/3` : ''}</span>
                      </span>
                    );
                  }
                  if (oculto) {
                    return <span key={i} className="mr-1.5 inline-block rounded bg-lavanda-100/70 px-2 text-transparent select-none">{'_'.repeat(Math.max(token.texto.length, 3))}</span>;
                  }
                  return <span key={i} className={`mr-1.5 inline-block rounded px-1 ${iniciado ? 'text-tinta/25' : 'text-tinta/70'}`}>{token.texto}</span>;
                })}
              </div>
              {iniciado && !completado && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn-primary" onClick={comprobar}>Comprobar</button>
                  <button type="button" className="btn-secundario" onClick={() => actual && hablar(actual.texto, { ...preferencias, idioma })}>🔊 Repetir palabra</button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
