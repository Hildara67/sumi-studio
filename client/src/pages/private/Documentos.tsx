import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import type { Documento, RespuestaDocumentos } from '../../types';

const IDIOMAS = [
  ['es', 'Español'],
  ['en', 'Inglés'],
  ['fr', 'Francés'],
  ['de', 'Alemán'],
  ['it', 'Italiano'],
  ['pt', 'Portugués'],
];

export function Documentos() {
  const navigate = useNavigate();
  const [respuesta, setRespuesta] = useState<RespuestaDocumentos>({ items: [], total: 0, limit: 10, offset: 0 });
  const [busqueda, setBusqueda] = useState('');
  const [offset, setOffset] = useState(0);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [error, setError] = useState('');

  const cargar = () => {
    api
      .listarDocumentos(busqueda, 10, offset)
      .then(setRespuesta)
      .catch((fallo) => setError(fallo instanceof Error ? fallo.message : 'Error al cargar'));
  };

  useEffect(cargar, [busqueda, offset]);

  const crear = async (evento: FormEvent) => {
    evento.preventDefault();
    setError('');
    try {
      await api.crearDocumento({ titulo, contenido, idioma });
      setTitulo('');
      setContenido('');
      setOffset(0);
      cargar();
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo guardar');
    }
  };

  const borrar = async (documento: Documento) => {
    if (!window.confirm(`¿Eliminar “${documento.titulo}”?`)) return;
    await api.eliminarDocumento(documento.id);
    cargar();
  };

  return (
    <div className="space-y-8">
      <div className="panel-cute">
        <p className="etiqueta">Biblioteca</p>
        <h1 className="titulo mt-3">Mis textos</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-tinta/75">
          Tu rinconcito de lectura. Crea, edita y organiza los textos que usarás en Dictado, Memorizar y Práctica.
        </p>
      </div>

      <section className="tarjeta-lavanda flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-cerezo-500">Asistente de estudio</p>
          <h2 className="mt-1 text-lg font-bold text-lavanda-700">Convierte un PDF en material de repaso</h2>
          <p className="mt-1 max-w-2xl text-sm text-tinta/70">
            Sube un PDF y obtén un resumen, puntos clave y preguntas. También puedes preguntarle dudas y guardar el
            resumen como texto de dictado.
          </p>
        </div>
        <button
          type="button"
          className="btn-cerezo"
          onClick={() => window.dispatchEvent(new Event('sumi:abrir-asistente'))}
        >
          Abrir asistente
        </button>
      </section>

      <section className="tarjeta-lavanda">
        <h2 className="mb-4 text-lg font-bold text-lavanda-600">Nuevo texto</h2>
        <form onSubmit={crear} className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-semibold md:col-span-1">
            Título
            <input className="input mt-1" required maxLength={80} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Capítulo 1" />
          </label>
          <label className="block text-sm font-semibold md:col-span-1">
            Idioma
            <select className="input mt-1" value={idioma} onChange={(e) => setIdioma(e.target.value)}>
              {IDIOMAS.map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold md:col-span-2">
            Contenido
            <textarea className="input mt-1 min-h-32 resize-y" required maxLength={20000} value={contenido} onChange={(e) => setContenido(e.target.value)} placeholder="Pega aquí tu texto…" />
          </label>
          <div className="md:col-span-2">
            <button className="btn-primary">Guardar texto</button>
          </div>
        </form>
        {error && <p className="mt-3 text-sm text-cerezo-500">{error}</p>}
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-lavanda-600">Guardados ({respuesta.total})</h2>
          <input
            className="input max-w-xs"
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setOffset(0); }}
            placeholder="Buscar por título…"
          />
        </div>

        {respuesta.items.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {respuesta.items.map((documento) => (
              <article key={documento.id} className="tarjeta-cerezo">
                <h3 className="font-display text-lg text-lavanda-700">{documento.titulo}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-cerezo-500">{documento.idioma}</p>
                <p className="mt-2 line-clamp-3 text-sm text-tinta/70">{documento.contenido}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="btn-secundario !py-1.5" onClick={() => navigate(`/documentos/${documento.id}`)}>Editar</button>
                  <Link to="/app" className="btn-secundario !py-1.5">Dictar</Link>
                  <button className="btn !bg-cerezo-100 !py-1.5 !text-cerezo-600 hover:!bg-cerezo-200" onClick={() => void borrar(documento)}>Eliminar</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="tarjeta text-center">
            <p className="text-3xl" aria-hidden="true">🌱</p>
            <p className="mt-2 font-display text-lg text-lavanda-700">Tu biblioteca está esperando</p>
            <p className="mt-1 text-sm text-tinta/60">Crea tu primer texto arriba y empieza a estudiar a tu ritmo.</p>
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button className="btn-secundario" disabled={offset === 0} onClick={() => setOffset((v) => Math.max(0, v - 10))}>Anterior</button>
          <span className="text-sm text-tinta/60">
            {respuesta.total ? `${offset + 1}–${Math.min(offset + 10, respuesta.total)} de ${respuesta.total}` : '0 resultados'}
          </span>
          <button className="btn-secundario" disabled={offset + 10 >= respuesta.total} onClick={() => setOffset((v) => v + 10)}>Siguiente</button>
        </div>
      </section>
    </div>
  );
}
