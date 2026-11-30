import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';
import { textoResumenParaDictado } from '../lib/resumen';
import type { MensajeIA, ResumenIA, ResumenIAHistorial } from '../types';

function IconoChispa({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.5c.55 4.6 2.9 6.95 7.5 7.5-4.6.55-6.95 2.9-7.5 7.5-.55-4.6-2.9-6.95-7.5-7.5 4.6-.55 6.95-2.9 7.5-7.5Z"
        fill="currentColor"
      />
      <path d="M19.1 16.2c.2 1.7 1.05 2.55 2.75 2.75-1.7.2-2.55 1.05-2.75 2.75-.2-1.7-1.05-2.55-2.75-2.75 1.7-.2 2.55-1.05 2.75-2.75Z" fill="currentColor" opacity=".8" />
      <circle cx="5" cy="17" r="1.4" fill="currentColor" opacity=".65" />
    </svg>
  );
}

function mensajeDe(fallo: unknown, porDefecto: string): string {
  return fallo instanceof Error && fallo.message ? fallo.message : porDefecto;
}

function introDe(resumen: ResumenIA): MensajeIA {
  return {
    rol: 'asistente',
    contenido: `He resumido «${resumen.titulo}». Puedes preguntarme por cualquier idea del documento o convertir el resumen en un texto de dictado.`,
  };
}

export function AsistenteFlotante() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const [enPantallaCompleta, setEnPantallaCompleta] = useState(false);
  const [configurado, setConfigurado] = useState<boolean | null>(null);
  const [historial, setHistorial] = useState<ResumenIAHistorial[]>([]);
  const [resumen, setResumen] = useState<ResumenIA | null>(null);
  const [mensajes, setMensajes] = useState<MensajeIA[]>([]);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [consentimiento, setConsentimiento] = useState(false);
  const [entrada, setEntrada] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [creando, setCreando] = useState(false);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const botonRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const actualizar = () => setEnPantallaCompleta(Boolean(document.fullscreenElement));
    actualizar();
    document.addEventListener('fullscreenchange', actualizar);
    return () => document.removeEventListener('fullscreenchange', actualizar);
  }, []);

  useEffect(() => {
    const abrir = () => setAbierto(true);
    window.addEventListener('sumi:abrir-asistente', abrir);
    return () => window.removeEventListener('sumi:abrir-asistente', abrir);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (evento: KeyboardEvent) => {
      if (evento.key !== 'Escape') return;
      setAbierto(false);
      botonRef.current?.focus();
    };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [abierto]);

  useEffect(() => {
    if (!abierto || !user) return;
    api
      .estadoAsistente()
      .then((respuesta) => setConfigurado(respuesta.configurado))
      .catch(() => setConfigurado(null));
    setCargandoHistorial(true);
    api
      .listarResumenes()
      .then((respuesta) => setHistorial(respuesta.resumenes))
      .catch(() => setHistorial([]))
      .finally(() => setCargandoHistorial(false));
  }, [abierto, user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [mensajes, enviando, procesando]);

  const cerrar = () => {
    setAbierto(false);
    botonRef.current?.focus();
  };

  const elegirArchivo = (seleccionado?: File) => {
    setError('');
    setAviso('');
    if (!seleccionado) return;
    if (!seleccionado.name.toLowerCase().endsWith('.pdf') && seleccionado.type !== 'application/pdf') {
      setError('Selecciona un archivo PDF.');
      return;
    }
    if (seleccionado.size > 10 * 1024 * 1024) {
      setError('El PDF no puede superar 10 MB.');
      return;
    }
    setArchivo(seleccionado);
  };

  const subirPdf = async () => {
    if (!archivo || !consentimiento || procesando) return;
    setProcesando(true);
    setError('');
    setAviso('');
    try {
      const { resumen: nuevo } = await api.resumirPdf(archivo);
      setResumen(nuevo);
      setMensajes([introDe(nuevo)]);
      setHistorial((anteriores) => [
        {
          id: nuevo.id,
          titulo: nuevo.titulo,
          archivo_nombre: nuevo.archivo_nombre,
          created_at: nuevo.created_at,
        },
        ...anteriores.filter((item) => item.id !== nuevo.id),
      ]);
      setArchivo(null);
      setConsentimiento(false);
      setAviso('Resumen listo. Ya puedes preguntar sobre el documento.');
    } catch (fallo) {
      setError(mensajeDe(fallo, 'No se pudo resumir el PDF.'));
    } finally {
      setProcesando(false);
    }
  };

  const abrirDelHistorial = async (id: string) => {
    if (!id) return;
    setCargandoHistorial(true);
    setError('');
    setAviso('');
    try {
      const respuesta = await api.obtenerResumen(id);
      setResumen(respuesta.resumen);
      setMensajes(respuesta.mensajes.length ? respuesta.mensajes : [introDe(respuesta.resumen)]);
    } catch (fallo) {
      setError(mensajeDe(fallo, 'No se pudo abrir ese resumen.'));
    } finally {
      setCargandoHistorial(false);
    }
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!resumen || !entrada.trim() || enviando) return;
    const texto = entrada.trim();
    setEntrada('');
    setError('');
    setAviso('');
    setMensajes((anteriores) => [...anteriores, { rol: 'usuario', contenido: texto }]);
    setEnviando(true);
    try {
      const respuesta = await api.chatearResumen(resumen.id, texto);
      setMensajes((anteriores) => [
        ...anteriores,
        {
          id: respuesta.mensajes.find((item) => item.rol === 'asistente')?.id,
          rol: 'asistente',
          contenido: respuesta.respuesta,
        },
      ]);
    } catch (fallo) {
      setError(mensajeDe(fallo, 'No se pudo enviar la pregunta.'));
      setMensajes((anteriores) => anteriores.slice(0, -1));
      setEntrada(texto);
    } finally {
      setEnviando(false);
    }
  };

  const crearTextoDictado = async () => {
    if (!resumen || creando) return;
    setCreando(true);
    setError('');
    try {
      await api.crearDocumento({
        titulo: resumen.titulo.slice(0, 80),
        contenido: textoResumenParaDictado(resumen.resumen, resumen.puntos_clave, resumen.preguntas),
        idioma: 'es',
      });
      setAviso('Texto guardado. Abriendo el dictado…');
      navigate('/app');
      cerrar();
    } catch (fallo) {
      setError(mensajeDe(fallo, 'No se pudo crear el texto de dictado.'));
    } finally {
      setCreando(false);
    }
  };

  const eliminarActual = async () => {
    if (!resumen || !window.confirm(`¿Eliminar el resumen «${resumen.titulo}»?`)) return;
    setError('');
    try {
      await api.eliminarResumen(resumen.id);
      setHistorial((anteriores) => anteriores.filter((item) => item.id !== resumen.id));
      setResumen(null);
      setMensajes([]);
      setAviso('Resumen eliminado.');
    } catch (fallo) {
      setError(mensajeDe(fallo, 'No se pudo eliminar el resumen.'));
    }
  };

  const reiniciar = () => {
    setResumen(null);
    setMensajes([]);
    setArchivo(null);
    setConsentimiento(false);
    setError('');
    setAviso('');
  };

  if (enPantallaCompleta) return null;

  return (
    <>
      <button
        ref={botonRef}
        type="button"
        onClick={() => setAbierto((valor) => !valor)}
        aria-label={abierto ? 'Cerrar asistente de estudio' : 'Abrir asistente de estudio'}
        aria-expanded={abierto}
        aria-controls="panel-asistente"
        className="group fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-cerezo-400 to-lavanda-500 text-white shadow-xl shadow-lavanda-500/30 transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-cerezo-200"
      >
        <span className="absolute inset-0 -z-10 rounded-full bg-cerezo-300/50 blur-xl transition group-hover:scale-125" />
        {abierto ? <span className="text-2xl leading-none">×</span> : <IconoChispa className="h-7 w-7" />}
        {procesando && (
          <span className="absolute inset-0 animate-ping rounded-full border-2 border-white/80" aria-hidden="true" />
        )}
      </button>

      {abierto &&
        createPortal(
          <section
            id="panel-asistente"
            role="dialog"
            aria-label="Asistente de estudio Sumi"
            className="fixed bottom-24 right-4 z-50 flex max-h-[min(78vh,680px)] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-cerezo-200 bg-white/95 shadow-2xl backdrop-blur-xl sm:right-6"
          >
            <header className="flex items-start justify-between gap-3 bg-gradient-to-r from-cerezo-50 via-white to-lavanda-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cerezo-400 to-lavanda-500 text-white">
                  <IconoChispa className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-lavanda-700">Asistente Sumi</p>
                  <p className="text-[11px] text-tinta/60">Resume PDF y responde tus dudas</p>
                </div>
              </div>
              <button
                type="button"
                onClick={cerrar}
                className="rounded-full px-2 py-1 text-xl leading-none text-lavanda-500 transition hover:bg-lavanda-100"
                aria-label="Cerrar asistente"
              >
                ×
              </button>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {!user ? (
                <div className="tarjeta-lavanda text-center">
                  <p className="text-sm text-tinta/75">
                    Inicia sesión para resumir tus PDF y guardar el historial de repaso.
                  </p>
                  <Link to="/login" onClick={cerrar} className="btn-primary mt-4">
                    Entrar
                  </Link>
                </div>
              ) : (
                <>
                  {configurado === false && (
                    <p className="rounded-xl border border-cerezo-200 bg-cerezo-50 px-3 py-2 text-xs text-cerezo-600">
                      La IA aún no está activada en el servidor. Añade <code>GEMINI_API_KEY</code> para usar el asistente.
                    </p>
                  )}
                  {error && <p className="rounded-xl bg-cerezo-100 px-3 py-2 text-xs text-cerezo-600">{error}</p>}
                  {aviso && <p className="rounded-xl bg-lavanda-100 px-3 py-2 text-xs text-lavanda-700">{aviso}</p>}

                  {!resumen ? (
                    <div className="space-y-4">
                      {historial.length > 0 && (
                        <label className="block text-xs font-semibold text-lavanda-700">
                          Resúmenes recientes
                          <select
                            className="input mt-1 !py-2"
                            defaultValue=""
                            disabled={cargandoHistorial}
                            onChange={(evento) => void abrirDelHistorial(evento.target.value)}
                          >
                            <option value="">— Abrir un resumen guardado —</option>
                            {historial.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.titulo}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <div className="rounded-2xl border-2 border-dashed border-lavanda-200 bg-lavanda-50/60 px-4 py-6 text-center">
                        <p className="text-sm font-semibold text-lavanda-700">Sube un PDF para estudiarlo</p>
                        <p className="mt-1 text-xs text-tinta/60">Resumen, ideas clave y preguntas en segundos.</p>
                        <input
                          id="pdf-asistente"
                          type="file"
                          accept="application/pdf,.pdf"
                          className="sr-only"
                          onChange={(evento) => {
                            elegirArchivo(evento.target.files?.[0]);
                            evento.target.value = '';
                          }}
                        />
                        <label htmlFor="pdf-asistente" className="btn-secundario mt-4 cursor-pointer !py-2">
                          Elegir PDF
                        </label>
                        {archivo && (
                          <p className="mt-3 text-xs text-tinta/70">
                            {archivo.name} · {(archivo.size / (1024 * 1024)).toFixed(1)} MB
                          </p>
                        )}
                      </div>

                      <label className="flex items-start gap-2 text-[11px] leading-relaxed text-tinta/65">
                        <input
                          type="checkbox"
                          checked={consentimiento}
                          onChange={(evento) => setConsentimiento(evento.target.checked)}
                          className="mt-0.5 accent-lavanda-500"
                        />
                        <span>
                          Entiendo que el PDF se envía a Google Gemini para generar el resumen. Evita subir documentos con
                          datos personales sensibles. El archivo no se guarda en Sumi Studio.
                        </span>
                      </label>

                      <button
                        type="button"
                        className="btn-primary w-full"
                        onClick={() => void subirPdf()}
                        disabled={!archivo || !consentimiento || procesando || configurado === false}
                      >
                        {procesando ? 'Leyendo y resumiendo…' : 'Resumir PDF'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-base font-bold text-lavanda-700">{resumen.titulo}</h2>
                          <button
                            type="button"
                            onClick={() => void eliminarActual()}
                            className="text-[11px] font-semibold text-cerezo-500 hover:text-cerezo-600"
                          >
                            Eliminar
                          </button>
                        </div>
                        <p className="mt-1 text-[11px] text-tinta/55">{resumen.archivo_nombre}</p>
                      </div>

                      <div className="rounded-2xl bg-lavanda-50/80 p-3">
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-tinta/80">{resumen.resumen}</p>
                      </div>

                      {resumen.puntos_clave.length > 0 && (
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wide text-lavanda-600">Puntos clave</h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-tinta/75">
                            {resumen.puntos_clave.map((punto, indice) => (
                              <li key={`${punto}-${indice}`} className="flex gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cerezo-300" />
                                <span>{punto}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {resumen.preguntas.length > 0 && (
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wide text-lavanda-600">Preguntas de repaso</h3>
                          <ul className="mt-2 space-y-1.5 text-sm text-tinta/75">
                            {resumen.preguntas.map((pregunta, indice) => (
                              <li key={`${pregunta}-${indice}`} className="flex gap-2">
                                <span className="text-cerezo-500">?</span>
                                <span>{pregunta}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-cerezo !py-2 !text-xs"
                          onClick={() => void crearTextoDictado()}
                          disabled={creando}
                        >
                          {creando ? 'Guardando…' : 'Usar resumen en Dictado'}
                        </button>
                        <button type="button" className="btn-secundario !py-2 !text-xs" onClick={reiniciar}>
                          Subir otro PDF
                        </button>
                      </div>

                      <div className="border-t border-lavanda-100 pt-3">
                        <h3 className="text-xs font-bold uppercase tracking-wide text-lavanda-600">Pregunta sobre el PDF</h3>
                        <div className="mt-2 space-y-2">
                          {mensajes.map((mensaje, indice) => (
                            <div
                              key={mensaje.id ?? `${mensaje.rol}-${indice}`}
                              className={
                                mensaje.rol === 'usuario'
                                  ? 'ml-8 rounded-2xl rounded-br-md bg-cerezo-100 px-3 py-2 text-sm text-tinta/85'
                                  : 'mr-8 rounded-2xl rounded-bl-md bg-lavanda-100/80 px-3 py-2 text-sm text-tinta/85'
                              }
                            >
                              {mensaje.contenido}
                            </div>
                          ))}
                          {enviando && (
                            <p className="mr-8 rounded-2xl rounded-bl-md bg-lavanda-100/80 px-3 py-2 text-sm text-lavanda-600">
                              Pensando…
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {user && resumen && (
              <form onSubmit={(evento) => void enviar(evento)} className="flex gap-2 border-t border-lavanda-100 bg-white/90 p-3">
                <input
                  className="input flex-1 !py-2"
                  value={entrada}
                  onChange={(evento) => setEntrada(evento.target.value)}
                  placeholder="Pregunta sobre el PDF…"
                  maxLength={2000}
                  disabled={enviando}
                />
                <button type="submit" className="btn-primary !px-4 !py-2" disabled={enviando || !entrada.trim()}>
                  Enviar
                </button>
              </form>
            )}
          </section>,
          document.body,
        )}
    </>
  );
}
