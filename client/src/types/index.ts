export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  created_at?: string;
}

export interface Documento {
  id: string;
  titulo: string;
  contenido: string;
  idioma: string;
  created_at: string;
  updated_at: string;
}

export interface PalabraClave {
  id?: string;
  texto: string;
  posicion: number;
}

export interface Preferencias {
  velocidad: number;
  tono: number;
  volumen: number;
  voz: string;
  idioma: string;
}

export interface RespuestaDocumentos {
  items: Documento[];
  total: number;
  limit: number;
  offset: number;
}
