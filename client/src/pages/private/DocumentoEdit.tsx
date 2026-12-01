import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import type { Documento } from '../../types';

export function DocumentoEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [documento, setDocumento] = useState<Documento | null>(null);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [idioma, setIdioma] = useState('es');
  const [error, setError] = useState('');
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    if (!id) return;
    api
      .obtenerDocumento(id)
      .then(({ documento: actual }) => {
        setDocumento(actual);
        setTitulo(actual.titulo);
        setContenido(actual.contenido);
        setIdioma(actual.idioma);
      })
      .catch((fallo) => setError(fallo instanceof Error ? fallo.message : 'No se pudo cargar'));
  }, [id]);

  const guardar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!id) return;
    try {
      await api.actualizarDocumento(id, { titulo, contenido, idioma });
      setGuardado(true);
      setTimeout(() => setGuardado(false), 2500);
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo guardar');
    }
  };

  const borrar = async () => {
    if (!id || !documento) return;
    if (!window.confirm(`¿Eliminar “${documento.titulo}”?`)) return;
    await api.eliminarDocumento(id);
    navigate('/documentos');
  };

  if (error) return <p className="text-cerezo-500">{error}</p>;
  if (!documento) return <p className="text-lavanda-500">Cargando…</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="panel-cute">
        <p className="etiqueta">Biblioteca</p>
        <h1 className="titulo mt-3">Editar texto</h1>
        <p className="mt-3 text-sm leading-relaxed text-tinta/75">Los cambios se reflejan en dictado, memorización y práctica.</p>
      </div>
      <form onSubmit={guardar} className="tarjeta space-y-4">
        <label className="block text-sm font-semibold">
          Título
          <input className="input mt-1" required maxLength={80} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        </label>
        <label className="block text-sm font-semibold">
          Idioma
          <input className="input mt-1" value={idioma} onChange={(e) => setIdioma(e.target.value)} maxLength={20} />
        </label>
        <label className="block text-sm font-semibold">
          Contenido
          <textarea className="input mt-1 min-h-64 resize-y" required maxLength={20000} value={contenido} onChange={(e) => setContenido(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary">Guardar cambios</button>
          <button type="button" className="btn !bg-cerezo-100 !text-cerezo-600" onClick={() => void borrar()}>Eliminar</button>
          {guardado && <span className="self-center text-sm text-lavanda-600">✓ Cambios guardados</span>}
        </div>
      </form>
    </div>
  );
}
