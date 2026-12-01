import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ControlesVoz } from '../../components/ControlesVoz';
import { DiagnosticoVoz } from '../../components/DiagnosticoVoz';
import { FlashcardsSRS } from '../../components/FlashcardsSRS';
import { VisorTexto } from '../../components/VisorTexto';
import { useDocumentos } from '../../hooks/useDocumentos';
import { usePreferencias } from '../../hooks/usePreferencias';
import { api } from '../../lib/api';
import { activarPantallaCompleta, salirPantallaCompleta } from '../../lib/fullscreen';
import { detectarPalabrasClave } from '../../lib/keywords';
import { useSpeech } from '../../lib/speech';
import type { PalabraClave } from '../../types';

export function Memorizar() {
  const { documentos } = useDocumentos();
  const { preferencias, actualizar } = usePreferencias();
  const { voces, hablando, indice, hablar, pausar, reanudar, detener, soportado, conVoz } = useSpeech();
  const [documentoId, setDocumentoId] = useState('');
  const [texto, setTexto] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [palabras, setPalabras] = useState<PalabraClave[]>([]);
  const [ocultar, setOcultar] = useState(false);
  const [editable, setEditable] = useState(false);
  const [aviso, setAviso] = useState('');
  const [vista, setVista] = useState<'visual' | 'tarjetas'>('visual');

  const elegir = async (id: string) => {
    setDocumentoId(id);
    detener();
    if (!id) {
      setTexto('');
      setPalabras([]);
      return;
    }
    const [{ documento }, { palabras: guardadas }] = await Promise.all([
      api.obtenerDocumento(id),
      api.obtenerPalabras(id),
    ]);
    setTexto(documento.contenido);
    setIdioma(documento.idioma);
    actualizar({ idioma: documento.idioma });
    setPalabras(guardadas.length ? guardadas : detectarPalabrasClave(documento.contenido, documento.idioma));
  };

  const alternar = (palabra: string, posicion: number) => {
    setPalabras((anteriores) => {
      const existe = anteriores.some((item) => item.posicion === posicion);
      return existe
        ? anteriores.filter((item) => item.posicion !== posicion)
        : [...anteriores, { texto: palabra, posicion }].sort((a, b) => a.posicion - b.posicion);
    });
  };

  const guardar = async () => {
    if (!documentoId) return;
    await api.guardarPalabras(documentoId, palabras);
    setAviso(`${palabras.length} palabras clave guardadas.`);
  };

  const reproducir = () => {
    if (!texto.trim()) {
      setAviso('Elige un texto primero.');
      return;
    }
    hablar(texto, { ...preferencias, idioma });
  };

  return (
    <div className="space-y-6">
      <div className="panel-cute">
        <p className="etiqueta">✦ Módulo 02</p>
        <h1 className="titulo mt-3">{vista === 'tarjetas' ? 'Flashcards con repetición espaciada' : 'Memorización visual'}</h1>
        <p className="mt-3 text-sm leading-relaxed text-tinta/75">
          {vista === 'tarjetas'
            ? 'Repasa tarjetas generadas a partir de tus textos. El sistema programa cada repaso según tus aciertos, como un pequeño recordatorio amable.'
            : 'Las palabras clave se muestran más grandes. Ocúltalas para recordarlas sin mirar y dale un empujoncito a tu memoria.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={vista === 'visual' ? 'btn-primary !py-2' : 'btn-secundario !py-2'}
          onClick={() => setVista('visual')}
        >
          Texto visual
        </button>
        <button
          type="button"
          className={vista === 'tarjetas' ? 'btn-primary !py-2' : 'btn-secundario !py-2'}
          onClick={() => setVista('tarjetas')}
        >
          Flashcards SRS
        </button>
      </div>

      {vista === 'tarjetas' ? (
        <FlashcardsSRS />
      ) : (
        <>
      <DiagnosticoVoz soportado={soportado} conVoz={conVoz} cantidad={voces.length} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section id="visor-memorizar" className="tarjeta min-h-64 bg-white">
          <div className="mb-4 flex flex-wrap gap-2">
            <button className={`btn ${ocultar ? 'bg-cerezo-300 text-white' : 'btn-secundario'} !py-2`} onClick={() => setOcultar((v) => !v)}>
              {ocultar ? 'Mostrar palabras' : 'Ocultar palabras'}
            </button>
            <button className={`btn ${editable ? 'bg-lavanda-500 text-white' : 'btn-secundario'} !py-2`} onClick={() => setEditable((v) => !v)}>
              {editable ? 'Editando keywords' : 'Editar keywords'}
            </button>
            <button className="btn-secundario !py-2" onClick={() => void activarPantallaCompleta('visor-memorizar')}>⛶ Pantalla completa</button>
            <button className="btn-secundario !py-2" onClick={() => void salirPantallaCompleta()}>Salir</button>
          </div>

          {texto ? (
            <div className="space-y-4">
              <VisorTexto texto={texto} indiceActivo={indice} palabras={palabras} ocultar={ocultar} editable={editable} onAlternar={alternar} variante="memorizar" />
              <p className="text-center text-xs text-lavanda-500">
                {palabras.length} palabras clave · palabra {indice >= 0 ? indice + 1 : '—'} de {texto.trim().split(/\s+/).length}
              </p>
              <div className="sticky bottom-3 z-10 mx-auto flex w-full max-w-xl items-center justify-center gap-2 rounded-full border border-lavanda-100 bg-white/95 px-3 py-2 shadow-cute backdrop-blur">
                <button className="btn-primary !rounded-full !px-4 !py-2" onClick={reproducir} disabled={hablando} aria-label="Reproducir">▶</button>
                <button className="btn-secundario !rounded-full !px-4 !py-2" onClick={pausar} disabled={!hablando} aria-label="Pausar">⏸</button>
                <button className="btn-secundario !rounded-full !px-4 !py-2" onClick={reanudar} aria-label="Reanudar">▶↺</button>
                <button className="btn-secundario !rounded-full !px-4 !py-2" onClick={detener} aria-label="Detener">■</button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-tinta/60">Selecciona un texto para comenzar.</p>
          )}
          {aviso && <p className="mt-3 text-sm text-cerezo-500">{aviso}</p>}
        </section>

        <aside className="space-y-4">
          <div className="tarjeta space-y-3">
            <h3 className="font-bold text-lavanda-700">Texto a memorizar</h3>
            <select className="input" value={documentoId} onChange={(e) => void elegir(e.target.value)}>
              <option value="">— Elegir documento —</option>
              {documentos.map((documento) => (
                <option key={documento.id} value={documento.id}>{documento.titulo}</option>
              ))}
            </select>
            {!documentos.length && <p className="text-xs text-tinta/60">Aún no tienes textos. <Link to="/documentos" className="enlace">Crea uno</Link>.</p>}
            <button className="btn-cerezo w-full" onClick={() => void guardar()} disabled={!documentoId}>Guardar palabras clave</button>
            <button
              className="btn-secundario w-full"
              onClick={() => setPalabras(detectarPalabrasClave(texto, idioma))}
              disabled={!texto}
            >
              Detectar automáticamente
            </button>
          </div>
          <ControlesVoz preferencias={preferencias} voces={voces} onChange={actualizar} />
        </aside>
      </div>
        </>
      )}
    </div>
  );
}
