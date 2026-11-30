import type {
  Cuestionario,
  Documento,
  MensajeIA,
  PalabraClave,
  Preferencias,
  ResumenIA,
  ResumenIAHistorial,
  RespuestaDocumentos,
  Tarjeta,
  Usuario,
} from '../types';

const BASE = '/api';

async function mensajeDeError(response: Response): Promise<string> {
  let message = `Error ${response.status}`;
  try {
    const body = await response.json();
    message = body.error ?? body.details?.[0]?.mensaje ?? message;
  } catch {
    // respuesta sin cuerpo JSON
  }
  return message;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) throw new Error(await mensajeDeError(response));

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

async function requestForm<T>(path: string, form: FormData): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    body: form,
  });

  if (!response.ok) throw new Error(await mensajeDeError(response));
  return (await response.json()) as T;
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const api = {
  register: (nombre: string, email: string, password: string) =>
    request<{ user: Usuario }>('/auth/register', json('POST', { nombre, email, password })),
  login: (email: string, password: string) =>
    request<{ user: Usuario }>('/auth/login', json('POST', { email, password })),
  logout: () => request<{ ok: boolean }>('/auth/logout', json('POST')),
  me: () => request<{ user: Usuario }>('/auth/me'),

  listarDocumentos: (search = '', limit = 10, offset = 0) =>
    request<RespuestaDocumentos>(
      `/documentos?search=${encodeURIComponent(search)}&limit=${limit}&offset=${offset}`,
    ),
  crearDocumento: (data: Pick<Documento, 'titulo' | 'contenido' | 'idioma'>) =>
    request<{ documento: Documento }>('/documentos', json('POST', data)),
  obtenerDocumento: (id: string) => request<{ documento: Documento }>(`/documentos/${id}`),
  actualizarDocumento: (id: string, data: Partial<Pick<Documento, 'titulo' | 'contenido' | 'idioma'>>) =>
    request<{ documento: Documento }>(`/documentos/${id}`, json('PATCH', data)),
  eliminarDocumento: (id: string) => request<void>(`/documentos/${id}`, json('DELETE')),

  obtenerPalabras: (id: string) =>
    request<{ palabras: PalabraClave[] }>(`/documentos/${id}/palabras-clave`),
  guardarPalabras: (id: string, palabras: PalabraClave[]) =>
    request<{ palabras: PalabraClave[] }>(`/documentos/${id}/palabras-clave`, json('PUT', { palabras })),

  obtenerPreferencias: () => request<{ preferencias: Preferencias }>('/preferencias'),
  guardarPreferencias: (preferencias: Preferencias) =>
    request<{ preferencias: Preferencias }>('/preferencias', json('PUT', preferencias)),

  estadoAsistente: () => request<{ configurado: boolean }>('/asistente/estado'),
  listarResumenes: () => request<{ resumenes: ResumenIAHistorial[] }>('/asistente/resumenes'),
  resumirPdf: (archivo: File) => {
    const form = new FormData();
    form.append('pdf', archivo);
    return requestForm<{ resumen: ResumenIA; archivo_nombre: string }>('/asistente/pdf', form);
  },
  obtenerResumen: (id: string) =>
    request<{ resumen: ResumenIA; mensajes: MensajeIA[] }>(`/asistente/${id}`),
  chatearResumen: (id: string, mensaje: string) =>
    request<{ respuesta: string; mensajes: MensajeIA[] }>(
      `/asistente/${id}/chat`,
      json('POST', { mensaje }),
    ),
  eliminarResumen: (id: string) => request<void>(`/asistente/${id}`, json('DELETE')),

  generarCuestionario: (documento_id: string, cantidad = 6) =>
    request<{ cuestionario: Cuestionario }>(
      '/cuestionarios',
      json('POST', { documento_id, cantidad }),
    ),
  obtenerCuestionario: (id: string) =>
    request<{ cuestionario: Cuestionario }>(`/cuestionarios/${id}`),

  listarTarjetas: (documento_id: string) =>
    request<{ tarjetas: Tarjeta[] }>(`/tarjetas?documento_id=${encodeURIComponent(documento_id)}`),
  generarTarjetas: (documento_id: string, cantidad = 8) =>
    request<{ tarjetas: Tarjeta[] }>('/tarjetas/generar', json('POST', { documento_id, cantidad })),
  revisarTarjeta: (id: string, acierto: boolean) =>
    request<{ tarjeta: Tarjeta }>(`/tarjetas/${id}/revisar`, json('POST', { acierto })),
};
