import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useDocumentos } from '../hooks/useDocumentos';
import { api } from '../lib/api';
import type { Cuestionario, PreguntaQuiz } from '../types';

export function QuizComprension() {
  const { documentos } = useDocumentos();
  const [documentoId, setDocumentoId] = useState('');
  const [cuestionario, setCuestionario] = useState<Cuestionario | null>(null);
  const [indice, setIndice] = useState(0);
  const [seleccion, setSeleccion] = useState<number | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [terminado, setTerminado] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState('');

  const elegir = (id: string) => {
    setDocumentoId(id);
    setCuestionario(null);
    setIndice(0);
    setSeleccion(null);
    setAciertos(0);
    setTerminado(false);
    setError('');
  };

  const generar = async () => {
    if (!documentoId || generando) return;
    setGenerando(true);
    setError('');
    try {
      const { cuestionario: nuevo } = await api.generarCuestionario(documentoId, 6);
      setCuestionario(nuevo);
      setIndice(0);
      setSeleccion(null);
      setAciertos(0);
      setTerminado(false);
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo generar el quiz.');
    } finally {
      setGenerando(false);
    }
  };

  const actual: PreguntaQuiz | undefined = cuestionario?.preguntas[indice];

  const responder = (opcion: number) => {
    if (seleccion !== null || !actual) return;
    setSeleccion(opcion);
    if (opcion === actual.correcta) setAciertos((valor) => valor + 1);
  };

  const siguiente = () => {
    if (!cuestionario) return;
    if (indice + 1 >= cuestionario.preguntas.length) {
      setTerminado(true);
      return;
    }
    setIndice((valor) => valor + 1);
    setSeleccion(null);
  };

  const reiniciar = () => {
    setIndice(0);
    setSeleccion(null);
    setAciertos(0);
    setTerminado(false);
  };

  return (
    <section className="space-y-4">
      <div className="tarjeta-lavanda space-y-4">
        <div>
          <h2 className="text-xl font-bold text-lavanda-700">Quiz de comprensión</h2>
          <p className="mt-1 text-sm text-tinta/70">
            La IA lee tu texto y crea preguntas de comprensión con cuatro opciones. Ideal para comprobar si entendiste
            lo que escuchaste.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-56 flex-1 text-sm font-semibold">
            Texto
            <select className="input mt-1" value={documentoId} onChange={(evento) => elegir(evento.target.value)}>
              <option value="">— Elegir documento —</option>
              {documentos.map((documento) => (
                <option key={documento.id} value={documento.id}>
                  {documento.titulo}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn-primary" onClick={() => void generar()} disabled={!documentoId || generando}>
            {generando ? 'Generando…' : cuestionario ? 'Generar otro quiz' : 'Generar quiz'}
          </button>
        </div>
        {!documentos.length && (
          <p className="text-xs text-tinta/60">
            Primero <Link to="/documentos" className="enlace">crea un texto</Link> para poder generar preguntas.
          </p>
        )}
        {error && <p className="rounded-xl bg-cerezo-100 px-3 py-2 text-sm text-cerezo-600">{error}</p>}
      </div>

      {!cuestionario ? (
        <div className="tarjeta text-sm text-tinta/65">
          Elige un texto y pulsa «Generar quiz». Las preguntas se basan solo en el contenido de ese documento.
        </div>
      ) : terminado ? (
        <div className="tarjeta text-center">
          <p className="etiqueta">Resultado</p>
          <h3 className="mt-2 text-3xl font-extrabold text-lavanda-700">
            {aciertos} / {cuestionario.preguntas.length}
          </h3>
          <p className="mt-2 text-sm text-tinta/70">
            {aciertos === cuestionario.preguntas.length
              ? 'Comprensión perfecta. Puedes subir el nivel con otro texto.'
              : 'Repasa el resumen o vuelve a escuchar el dictado y prueba de nuevo.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-primary" onClick={reiniciar}>Repetir quiz</button>
            <button type="button" className="btn-secundario" onClick={() => void generar()} disabled={generando}>
              Generar otro
            </button>
          </div>
        </div>
      ) : actual ? (
        <div className="tarjeta" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-widest text-cerezo-500">
              Pregunta {indice + 1} de {cuestionario.preguntas.length}
            </p>
            <p className="text-xs text-lavanda-500">{aciertos} aciertos</p>
          </div>
          <h3 className="mt-3 text-lg font-bold text-lavanda-700">{actual.pregunta}</h3>
          <div className="mt-4 space-y-2">
            {actual.opciones.map((opcion, posicion) => {
              const esCorrecta = posicion === actual.correcta;
              const esSeleccionada = posicion === seleccion;
              const clases =
                seleccion === null
                  ? 'border-lavanda-200 bg-white/80 hover:border-lavanda-400 hover:bg-lavanda-50'
                  : esCorrecta
                    ? 'border-green-300 bg-green-50 text-green-800'
                    : esSeleccionada
                      ? 'border-cerezo-400 bg-cerezo-100 text-cerezo-700'
                      : 'border-lavanda-100 bg-white/60 text-tinta/55';
              return (
                <button
                  key={`${opcion}-${posicion}`}
                  type="button"
                  onClick={() => responder(posicion)}
                  disabled={seleccion !== null}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${clases}`}
                >
                  <span className="font-bold">{String.fromCharCode(65 + posicion)}.</span>
                  <span>{opcion}</span>
                </button>
              );
            })}
          </div>
          {seleccion !== null && (
            <div className="mt-4 rounded-xl bg-lavanda-50 px-4 py-3 text-sm text-tinta/75">
              <p className="font-bold text-lavanda-700">
                {seleccion === actual.correcta ? '✓ Correcto' : '✗ Respuesta incorrecta'}
              </p>
              <p className="mt-1">{actual.explicacion}</p>
            </div>
          )}
          <button type="button" className="btn-primary mt-4" onClick={siguiente} disabled={seleccion === null}>
            {indice + 1 >= cuestionario.preguntas.length ? 'Ver resultado' : 'Siguiente pregunta'}
          </button>
        </div>
      ) : null}
    </section>
  );
}
