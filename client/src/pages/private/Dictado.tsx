import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ControlesVoz } from '../../components/ControlesVoz';
import { DiagnosticoVoz } from '../../components/DiagnosticoVoz';
import { VisorTexto } from '../../components/VisorTexto';
import { useDocumentos } from '../../hooks/useDocumentos';
import { usePreferencias } from '../../hooks/usePreferencias';
import { api } from '../../lib/api';
import { useSpeech } from '../../lib/speech';

const IDIOMAS = [
  ['es', 'Español'],
  ['en', 'Inglés'],
  ['fr', 'Francés'],
  ['de', 'Alemán'],
  ['it', 'Italiano'],
  ['pt', 'Portugués'],
];

export function Dictado() {
  const { documentos } = useDocumentos();
  const { preferencias, actualizar, guardar } = usePreferencias();
  const { voces, hablando, indice, hablar, pausar, reanudar, detener, soportado, conVoz } = useSpeech();
  const [documentoId, setDocumentoId] = useState('');
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [aviso, setAviso] = useState('');
  const [pantallaCompleta, setPantallaCompleta] = useState(false);
  const visorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const alCambiar = () => setPantallaCompleta(document.fullscreenElement === visorRef.current);
    document.addEventListener('fullscreenchange', alCambiar);
    return () => document.removeEventListener('fullscreenchange', alCambiar);
  }, []);

  const alternarPantallaCompleta = async () => {
    try {
      if (document.fullscreenElement === visorRef.current) {
        await document.exitFullscreen();
      } else {
        await visorRef.current?.requestFullscreen();
      }
    } catch {
      setAviso('No se pudo activar la pantalla completa en este navegador.');
    }
  };

  const elegirDocumento = async (id: string) => {
    setDocumentoId(id);
    detener();
    if (!id) {
      setTitulo('');
      setTexto('');
      return;
    }
    const { documento } = await api.obtenerDocumento(id);
    setTitulo(documento.titulo);
    setTexto(documento.contenido);
    setIdioma(documento.idioma);
    actualizar({ idioma: documento.idioma });
  };

  const reproducir = () => {
    if (!texto.trim()) {
      setAviso('Escribe o elige un texto primero.');
      return;
    }
    setAviso('');
    hablar(texto, { ...preferencias, idioma });
  };

  const guardarAjustes = async () => {
    await guardar({ ...preferencias, idioma });
    setAviso('Ajustes guardados en tu cuenta.');
  };

  return (
    <div className="space-y-6">
      <div className="panel-cute flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="etiqueta">✦ Módulo 01</p>
          <h1 className="titulo mt-3">Dictado</h1>
          <p className="mt-3 text-sm leading-relaxed text-tinta/75">
            Escucha tu texto y escríbelo en tu libreta a tu ritmo. La reproducción te guía con una ventana sencilla para que puedas concentrarte en escuchar.
          </p>
        </div>
        <Link to="/documentos" className="btn-secundario">Ir a mis textos</Link>
      </div>

      <DiagnosticoVoz soportado={soportado} conVoz={conVoz} cantidad={voces.length} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          {texto ? (
            <div
              ref={visorRef}
              className={`tarjeta space-y-4 ${pantallaCompleta ? 'overflow-auto !rounded-none !border-0 bg-marfil p-6' : ''}`}
            >
              <div className={`${pantallaCompleta ? 'top-0' : 'top-20'} sticky z-10 -mx-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/90 px-3 py-2 shadow-sm backdrop-blur`}>
                <h2 className="font-bold text-lavanda-600">Texto en curso</h2>
                <div className="flex flex-wrap gap-2">
                  <button className="btn-primary !px-3 !py-1.5 text-sm" onClick={reproducir} disabled={hablando}>▶</button>
                  <button className="btn-secundario !px-3 !py-1.5 text-sm" onClick={pausar} disabled={!hablando}>⏸</button>
                  <button className="btn-secundario !px-3 !py-1.5 text-sm" onClick={reanudar}>▶↺</button>
                  <button className="btn-secundario !px-3 !py-1.5 text-sm" onClick={detener}>■</button>
                  <button className="btn-secundario !px-3 !py-1.5 text-sm" onClick={() => void alternarPantallaCompleta()} title="Pantalla completa">
                    {pantallaCompleta ? 'Salir' : '⛶ Pantalla grande'}
                  </button>
                </div>
              </div>
              <VisorTexto texto={texto} indiceActivo={indice} palabras={[]} variante="dictado" />
              <p className="text-xs text-lavanda-500">{texto.trim() ? texto.trim().split(/\s+/).length : 0} palabras</p>
            </div>
          ) : (
            <div className="tarjeta text-sm text-tinta/60">Elige o pega un texto para comenzar.</div>
          )}

          <details className="tarjeta">
            <summary className="cursor-pointer font-bold text-lavanda-700">Editar / pegar texto</summary>
            <div className="mt-4 space-y-4">
              <label className="block text-sm font-semibold">
                Título
                <input className="input mt-1" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={80} placeholder="Mi texto" />
              </label>
              <label className="block text-sm font-semibold">
                Idioma del texto
                <select className="input mt-1" value={idioma} onChange={(e) => setIdioma(e.target.value)}>
                  {IDIOMAS.map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Contenido
                <textarea
                  className="input mt-1 min-h-40 resize-y"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  maxLength={20000}
                  placeholder="Pega aquí el texto que quieres escuchar…"
                />
              </label>
            </div>
          </details>
        </section>

        <aside className="space-y-4">
          <div className="tarjeta space-y-3">
            <h3 className="font-bold text-lavanda-700">Texto a dictar</h3>
            <select className="input" value={documentoId} onChange={(evento) => void elegirDocumento(evento.target.value)}>
              <option value="">— Escribir un texto nuevo —</option>
              {documentos.map((documento) => (
                <option key={documento.id} value={documento.id}>{documento.titulo}</option>
              ))}
            </select>
            {!documentos.length && <p className="text-xs text-tinta/60">Aún no tienes textos. <Link to="/documentos" className="enlace">Crea uno</Link>.</p>}
            <button className="btn-cerezo w-full" onClick={() => void guardarAjustes()}>Guardar ajustes</button>
            {aviso && <p className="text-sm text-cerezo-500">{aviso}</p>}
          </div>
          <ControlesVoz preferencias={preferencias} voces={voces} onChange={actualizar} />
        </aside>
      </div>
    </div>
  );
}
