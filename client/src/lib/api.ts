import type {
  Documento,
  PalabraClave,
  Preferencias,
  RespuestaDocumentos,
  Usuario,
} from '../types';

const BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `Error ${response.status}`;
    try {
      const body = await response.json();
      message = body.error ?? body.details?.[0]?.mensaje ?? message;
    } catch {
      // respuesta sin cuerpo JSON
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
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
};
