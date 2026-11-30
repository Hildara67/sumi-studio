import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDocumentos } from '../hooks/useDocumentos';
import { api } from '../lib/api';
import type { Tarjeta } from '../types';

function fechaCorta(valor: string): string {
  return new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(valor));
}

export function FlashcardsSRS() {
  const { documentos } = useDocumentos();
  const [documentoId, setDocumentoId] = useState('');
  const [tarjetas, setTarjetas] = useState<Tarjeta[]>([]);
  const [mostrar, setMostrar] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [revisando, setRevisando] = useState(false);
  const [error, setError] = useState('');

  const pendientes = tarjetas.filter(
    (tarjeta) => new Date(tarjeta.proxima_revision).getTime() <= Date.now(),
  );
  const actual = pendientes[0];
  const proxima = [...tarjetas]
    .map((tarjeta) => new Date(tarjeta.proxima_revision).getTime())
    .filter((valor) => valor > Date.now())
    .sort((a, b) => a - b)[0];

  useEffect(() => {
    setMostrar(false);
  }, [actual?.id]);

  const elegir = async (id: string) => {
    setDocumentoId(id);
    setTarjetas([]);
    setMostrar(false);
    setError('');
    if (!id) return;
    setCargando(true);
    try {
      const respuesta = await api.listarTarjetas(id);
      setTarjetas(respuesta.tarjetas);
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudieron cargar las tarjetas.');
    } finally {
      setCargando(false);
    }
  };

  const generar = async () => {
    if (!documentoId || generando) return;
    setGenerando(true);
    setError('');
    try {
      const respuesta = await api.generarTarjetas(documentoId, 8);
      setTarjetas((anteriores) => {
        const nuevas = respuesta.tarjetas.filter(
          (tarjeta) => !anteriores.some((item) => item.frente === tarjeta.frente),
        );
        return [...anteriores, ...nuevas];
      });
      setMostrar(false);
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudieron generar las tarjetas.');
    } finally {
      setGenerando(false);
    }
  };

  const revisar = async (acierto: boolean) => {
    if (!actual || revisando) return;
    setRevisando(true);
    setError('');
    try {
      const { tarjeta } = await api.revisarTarjeta(actual.id, acierto);
      setTarjetas((anteriores) => anteriores.map((item) => (item.id === tarjeta.id ? tarjeta : item)));
      setMostrar(false);
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo guardar la revisión.');
    } finally {
      setRevisando(false);
    }
  };

  const repasarTodo = () => {
    setTarjetas((anteriores) =>
      anteriores.map((tarjeta) => ({ ...tarjeta, proxima_revision: new Date(0).toISOString() })),
    );
    setMostrar(false);
  };

  return (
    <section className="space-y-4">
      <div className="tarjeta-lavanda space-y-4">
        <div>
          <h2 className="text-xl font-bold text-lavanda-700">Flashcards con repetición espaciada</h2>
          <p className="mt-1 text-sm text-tinta/70">
            Genera tarjetas a partir de un texto. Las que aciertas vuelven más tarde; las que fallas regresan antes.
            El progreso se guarda en tu cuenta.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-56 flex-1 text-sm font-semibold">
            Texto
            <select className="input mt-1" value={documentoId} onChange={(evento) => void elegir(evento.target.value)}>
              <option value="">— Elegir documento —</option>
              {documentos.map((documento) => (
                <option key={documento.id} value={documento.id}>
                  {documento.titulo}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn-cerezo" onClick={() => void generar()} disabled={!documentoId || generando}>
            {generando ? 'Generando…' : 'Generar tarjetas con IA'}
          </button>
        </div>
        {!documentos.length && (
          <p className="text-xs text-tinta/60">
            Primero <Link to="/documentos" className="enlace">crea un texto</Link> para generar tarjetas.
          </p>
        )}
        {error && <p className="rounded-xl bg-cerezo-100 px-3 py-2 text-sm text-cerezo-600">{error}</p>}
      </div>

      {cargando ? (
        <div className="tarjeta text-sm text-tinta/65">Cargando tarjetas…</div>
      ) : !documentoId ? (
        <div className="tarjeta text-sm text-tinta/65">Elige un texto para empezar a repasar.</div>
      ) : !tarjetas.length ? (
        <div className="tarjeta text-sm text-tinta/65">
          Todavía no hay tarjetas para este texto. Pulsa «Generar tarjetas con IA» para crear la primera baraja.
        </div>
      ) : actual ? (
        <div className="tarjeta" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-widest text-cerezo-500">
              {pendientes.length} {pendientes.length === 1 ? 'tarjeta pendiente' : 'tarjetas pendientes'}
            </p>
            <p className="text-xs text-lavanda-500">
              Nivel {actual.nivel}/6 · {tarjetas.length - pendientes.length} repasadas
            </p>
          </div>

          <button
            type="button"
            className="mt-4 w-full rounded-2xl bg-gradient-to-br from-lavanda-50 to-cerezo-50 px-5 py-10 text-center transition hover:from-lavanda-100 hover:to-cerezo-100"
            onClick={() => setMostrar((valor) => !valor)}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-lavanda-500">
              {mostrar ? 'Respuesta' : 'Pregunta'}
            </p>
            <p className="mt-3 text-xl font-bold text-lavanda-700">{mostrar ? actual.dorso : actual.frente}</p>
            {!mostrar && <p className="mt-4 text-xs text-tinta/55">Pulsa la tarjeta para revelar la respuesta.</p>}
          </button>

          {mostrar && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn-secundario flex-1" onClick={() => void revisar(false)} disabled={revisando}>
                No la recordé
              </button>
              <button type="button" className="btn-primary flex-1" onClick={() => void revisar(true)} disabled={revisando}>
                La recordé
              </button>
            </div>
          )}

          <p className="mt-3 text-xs text-lavanda-500">
            La próxima revisión se calcula automáticamente según tu respuesta.
          </p>
        </div>
      ) : (
        <div className="tarjeta text-center">
          <h3 className="text-xl font-bold text-lavanda-700">Todo al día 🌸</h3>
          <p className="mt-2 text-sm text-tinta/70">
            No quedan tarjetas pendientes para hoy.
            {proxima ? ` La siguiente revisión será el ${fechaCorta(new Date(proxima).toISOString())}.` : ''}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-secundario" onClick={repasarTodo}>Repasar de todos modos</button>
            <button type="button" className="btn-cerezo" onClick={() => void generar()} disabled={generando}>
              Añadir más tarjetas
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
