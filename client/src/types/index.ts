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
  pausaPalabras: number;
}

export interface RespuestaDocumentos {
  items: Documento[];
  total: number;
  limit: number;
  offset: number;
}

export interface ResumenIA {
  id: string;
  titulo: string;
  archivo_nombre: string;
  resumen: string;
  puntos_clave: string[];
  preguntas: string[];
  created_at: string;
}

export interface ResumenIAHistorial {
  id: string;
  titulo: string;
  archivo_nombre: string;
  created_at: string;
}

export interface MensajeIA {
  id?: string;
  rol: 'usuario' | 'asistente';
  contenido: string;
  created_at?: string;
}

export interface PreguntaQuiz {
  pregunta: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
}

export interface Cuestionario {
  id: string;
  documento_id: string | null;
  titulo: string;
  preguntas: PreguntaQuiz[];
  created_at: string;
}

export interface Tarjeta {
  id: string;
  documento_id: string;
  frente: string;
  dorso: string;
  nivel: number;
  proxima_revision: string;
  created_at: string;
}
