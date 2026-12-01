import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DiagnosticoVoz } from '../../components/DiagnosticoVoz';
import { QuizComprension } from '../../components/QuizComprension';
import { useDocumentos } from '../../hooks/useDocumentos';
import { usePreferencias } from '../../hooks/usePreferencias';
import { api } from '../../lib/api';
import { activarPantallaCompleta, salirPantallaCompleta } from '../../lib/fullscreen';
import { detectarPalabrasClave } from '../../lib/keywords';
import { useSpeech } from '../../lib/speech';
import { normalizarRespuesta } from '../../lib/validacion';
import type { PalabraClave } from '../../types';

export function Practica() {
  const { documentos } = useDocumentos();
  const { preferencias } = usePreferencias();
  const { voces, hablar, detener, soportado, conVoz } = useSpeech();
  const [documentoId, setDocumentoId] = useState('');
  const [palabras, setPalabras] = useState<PalabraClave[]>([]);
  const [indice, setIndice] = useState(0);
  const [respuesta, setRespuesta] = useState('');
  const [resultado, setResultado] = useState<'correcto' | 'incorrecto' | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [activo, setActivo] = useState(false);
  const [terminado, setTerminado] = useState(false);
  const [vista, setVista] = useState<'escritura' | 'comprension'>('escritura');
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  const elegir = async (id: string) => {
    setDocumentoId(id);
    setActivo(false);
    setTerminado(false);
    detener();
    setPalabras([]);
    setIndice(0);
    setRespuesta('');
    setResultado(null);
    setAciertos(0);
    if (!id) return;
    const [{ documento }, { palabras: guardadas }] = await Promise.all([
      api.obtenerDocumento(id),
      api.obtenerPalabras(id),
    ]);
    const lista = guardadas.length
      ? guardadas
      : detectarPalabrasClave(documento.contenido, documento.idioma);
    setPalabras(lista.slice(0, 15));
  };

  useEffect(() => {
    if (!activo || !palabras.length || !palabras[indice]) return;
    hablar(palabras[indice].texto, { ...preferencias, idioma: 'es' });
    // La voz se reproduce al avanzar; no dependemos de eventos del navegador para corregir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice, activo]);

  const actual = palabras[indice];

  const comenzar = () => {
    if (!palabras.length) return;
    setIndice(0);
    setAciertos(0);
    setTerminado(false);
    setRespuesta('');
    setResultado(null);
    setActivo(true);
  };

  const comprobar = () => {
    if (!actual || !respuesta.trim() || resultado) return;
    const esCorrecto = normalizarRespuesta(respuesta) === normalizarRespuesta(actual.texto);
    setResultado(esCorrecto ? 'correcto' : 'incorrecto');
    if (esCorrecto) setAciertos((valor) => valor + 1);
    temporizador.current = setTimeout(() => {
      if (indice + 1 >= palabras.length) {
        setActivo(false);
        setTerminado(true);
      } else {
        setIndice((valor) => valor + 1);
        setRespuesta('');
        setResultado(null);
      }
    }, 900);
  };

  const porcentaje = palabras.length ? Math.round((aciertos / palabras.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="panel-cute">
        <p className="etiqueta">✦ Módulo 03</p>
        <h1 className="titulo mt-3">{vista === 'comprension' ? 'Práctica de comprensión' : 'Práctica de escritura'}</h1>
        <p className="mt-3 text-sm leading-relaxed text-tinta/75">
          {vista === 'comprension'
            ? 'Responde preguntas generadas a partir de tus textos para comprobar cuánto has entendido. Cada intento te ayuda a aprender.'
            : 'Escucha cada palabra y escríbela. La corrección es guiada: avanzamos cuando compruebas tu respuesta, sin prisas.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={vista === 'escritura' ? 'btn-primary !py-2' : 'btn-secundario !py-2'}
          onClick={() => setVista('escritura')}
        >
          Escritura guiada
        </button>
        <button
          type="button"
          className={vista === 'comprension' ? 'btn-primary !py-2' : 'btn-secundario !py-2'}
          onClick={() => setVista('comprension')}
        >
          Quiz de comprensión
        </button>
      </div>

      {vista === 'comprension' ? (
        <QuizComprension />
      ) : (
        <>
      <DiagnosticoVoz soportado={soportado} conVoz={conVoz} cantidad={voces.length} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section id="visor-practica" className="tarjeta min-h-80">
          {!palabras.length ? (
            <p className="text-sm text-tinta/60">Elige un texto para empezar.</p>
          ) : terminado ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-lavanda-600">¡Práctica terminada!</h2>
              <p className="mt-3 text-lg">
                {aciertos} de {palabras.length} palabras correctas · <strong>{porcentaje}%</strong> de precisión
              </p>
              <button className="btn-primary mt-6" onClick={comenzar}>Repetir</button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-lavanda-500">
                  Palabra {indice + 1} de {palabras.length}
                </p>
                <div className="flex gap-2">
                  <button className="btn-secundario !py-1.5" onClick={() => void activarPantallaCompleta('visor-practica')}>⛶ Completa</button>
                  <button className="btn-secundario !py-1.5" onClick={() => void salirPantallaCompleta()}>Salir</button>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-lavanda-50 to-cerezo-50 px-6 py-10 text-center">
                <p className="text-5xl font-extrabold tracking-widest text-lavanda-700">
                  {resultado ? actual.texto : `${actual.texto.charAt(0)}${'_'.repeat(Math.max(actual.texto.length - 1, 1))}`}
                </p>
                <p className="mt-3 text-sm text-tinta/60">
                  {resultado === 'correcto' ? '✓ Correcto' : resultado === 'incorrecto' ? `✗ Era “${actual.texto}”` : 'Escribe lo que escuchas'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button className="btn-secundario" onClick={() => hablar(actual.texto, { ...preferencias, idioma: 'es' })}>
                  🔊 Repetir palabra
                </button>
                {!activo && <button className="btn-primary" onClick={comenzar}>Empezar</button>}
              </div>

              {activo && (
                <form
                  onSubmit={(evento) => {
                    evento.preventDefault();
                    comprobar();
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    className="input flex-1"
                    autoFocus
                    value={respuesta}
                    onChange={(evento) => setRespuesta(evento.target.value)}
                    placeholder="Escribe la palabra…"
                    disabled={Boolean(resultado)}
                  />
                  <button className="btn-primary" disabled={Boolean(resultado) || !respuesta.trim()}>Comprobar</button>
                </form>
              )}
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="tarjeta space-y-3">
            <h3 className="font-bold text-lavanda-700">Texto a practicar</h3>
            <select className="input" value={documentoId} onChange={(e) => void elegir(e.target.value)}>
              <option value="">— Elegir documento —</option>
              {documentos.map((documento) => (
                <option key={documento.id} value={documento.id}>{documento.titulo}</option>
              ))}
            </select>
            {!documentos.length && <p className="text-xs text-tinta/60">Primero <Link to="/documentos" className="enlace">crea un texto</Link>.</p>}
            <p className="text-xs text-lavanda-500">
              Para cambiar la voz o la velocidad, abre tus <Link to="/preferencias" className="enlace">ajustes de voz</Link>.
            </p>
          </div>
        </aside>
      </div>
        </>
      )}
    </div>
  );
}
