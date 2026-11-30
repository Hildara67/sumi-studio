import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/error.js';

let cliente: GoogleGenAI | null = null;

export function asistenteConfigurado(): boolean {
  return Boolean(env.GEMINI_API_KEY);
}

function obtenerCliente(): GoogleGenAI {
  if (!env.GEMINI_API_KEY) {
    throw new ApiError(
      503,
      'El asistente de IA todavía no está configurado. Añade GEMINI_API_KEY en el servidor.',
    );
  }
  if (!cliente) cliente = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  return cliente;
}

const esquemaResumen = z.object({
  titulo: z.string().trim().min(1).transform((valor) => valor.slice(0, 160)),
  resumen: z.string().trim().min(40).transform((valor) => valor.slice(0, 12000)),
  puntos_clave: z.array(z.string().trim().min(1)).min(1).max(12),
  preguntas: z.array(z.string().trim().min(1)).min(1).max(12),
});

export type ResumenGenerado = z.infer<typeof esquemaResumen>;

const esquemaPregunta = z.object({
  pregunta: z.string().trim().min(3).max(500),
  opciones: z.array(z.string().trim().min(1).max(300)).length(4),
  correcta: z.number().int().min(0).max(3),
  explicacion: z.string().trim().min(1).max(800),
});

const esquemaCuestionario = z.object({
  preguntas: z.array(esquemaPregunta).min(3).max(12),
});

export type PreguntaQuiz = z.infer<typeof esquemaPregunta>;

const esquemaTarjeta = z.object({
  frente: z.string().trim().min(3).transform((valor) => valor.slice(0, 200)),
  dorso: z.string().trim().min(1).transform((valor) => valor.slice(0, 400)),
});

const esquemaTarjetas = z.object({
  tarjetas: z.array(esquemaTarjeta).min(3).max(15),
});

export type TarjetaGenerada = z.infer<typeof esquemaTarjeta>;

const ESQUEMA_JSON_RESUMEN = {
  type: 'object',
  properties: {
    titulo: { type: 'string' },
    resumen: { type: 'string' },
    puntos_clave: { type: 'array', items: { type: 'string' } },
    preguntas: { type: 'array', items: { type: 'string' } },
  },
  required: ['titulo', 'resumen', 'puntos_clave', 'preguntas'],
};

const ESQUEMA_JSON_QUIZ = {
  type: 'object',
  properties: {
    preguntas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          pregunta: { type: 'string' },
          opciones: { type: 'array', items: { type: 'string' } },
          correcta: { type: 'integer' },
          explicacion: { type: 'string' },
        },
        required: ['pregunta', 'opciones', 'correcta', 'explicacion'],
      },
    },
  },
  required: ['preguntas'],
};

const ESQUEMA_JSON_TARJETAS = {
  type: 'object',
  properties: {
    tarjetas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          frente: { type: 'string' },
          dorso: { type: 'string' },
        },
        required: ['frente', 'dorso'],
      },
    },
  },
  required: ['tarjetas'],
};

function parsearJson<T>(texto: string | undefined, descripcion: string): T {
  if (!texto?.trim()) {
    throw new ApiError(502, `La IA no devolvió ${descripcion}. Inténtalo de nuevo.`);
  }
  try {
    return JSON.parse(texto) as T;
  } catch {
    const bloque = texto.match(/\{[\s\S]*\}/);
    if (bloque) {
      try {
        return JSON.parse(bloque[0]) as T;
      } catch {
        // Se informa abajo con un mensaje entendible.
      }
    }
    throw new ApiError(502, `La IA devolvió ${descripcion} en un formato inesperado.`);
  }
}

function errorGemini(error: unknown): never {
  console.error('Error del asistente Gemini:', error);
  if (error instanceof ApiError) throw error;
  throw new ApiError(
    502,
    'El asistente de IA no pudo completar la solicitud. Revisa la clave de Gemini o inténtalo más tarde.',
  );
}

async function esperarArchivoActivo(ai: GoogleGenAI, nombre: string) {
  let archivo = await ai.files.get({ name: nombre });
  for (let intento = 0; intento < 30; intento += 1) {
    if (archivo.state === 'ACTIVE') return archivo;
    if (archivo.state === 'FAILED') {
      throw new ApiError(502, 'No se pudo procesar el PDF. Comprueba que no esté dañado.');
    }
    await new Promise((resolver) => setTimeout(resolver, 1500));
    archivo = await ai.files.get({ name: nombre });
  }
  throw new ApiError(504, 'El PDF tardó demasiado en procesarse. Inténtalo de nuevo.');
}

export async function resumirPdf(
  pdf: Buffer,
  nombre: string,
): Promise<{ resumen: ResumenGenerado; archivoUri: string | null; archivoNombre: string }> {
  const ai = obtenerCliente();
  try {
    const subido = await ai.files.upload({
      file: new Blob([new Uint8Array(pdf)], { type: 'application/pdf' }),
      config: { mimeType: 'application/pdf', displayName: nombre },
    });
    if (!subido.name) throw new ApiError(502, 'Gemini no devolvió la referencia del PDF.');
    const archivo = await esperarArchivoActivo(ai, subido.name);
    if (!archivo.uri) throw new ApiError(502, 'Gemini no devolvió la ubicación del PDF.');

    const respuesta = await ai.interactions.create({
      model: env.GEMINI_MODEL,
      system_instruction:
        'Eres el asistente de estudio de Sumi Studio. Analizas documentos para convertirlos en material de repaso claro, fiel y fácil de escuchar. No inventes datos que no aparezcan en el documento.',
      input: [
        { type: 'document', uri: archivo.uri, mime_type: 'application/pdf' },
        {
          type: 'text',
          text: [
            'Analiza este PDF y prepara material de estudio en español.',
            'Devuelve un título breve, un resumen de 180 a 300 palabras, entre 5 y 8 puntos clave y entre 5 y 8 preguntas de estudio.',
            'Si el documento está en otro idioma, traduce la explicación al español y conserva los términos técnicos importantes.',
            'No incluyas datos personales del documento en el título.',
          ].join(' '),
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ESQUEMA_JSON_RESUMEN,
      },
    });

    const bruto = parsearJson<unknown>(respuesta.output_text, 'el resumen');
    const resumen = esquemaResumen.parse(bruto);
    return { resumen, archivoUri: archivo.uri, archivoNombre: nombre };
  } catch (error) {
    return errorGemini(error);
  }
}

interface MensajeHistorial {
  rol: 'usuario' | 'asistente';
  contenido: string;
}

interface OpcionesPregunta {
  archivoUri?: string | null;
  resumen: string;
  puntosClave: string[];
  historial: MensajeHistorial[];
  mensaje: string;
}

export async function responderPregunta(opciones: OpcionesPregunta): Promise<string> {
  const ai = obtenerCliente();

  const intentar = async (archivoUri?: string | null): Promise<string> => {
    const contenido: Array<
      { type: 'document'; uri: string; mime_type: string } | { type: 'text'; text: string }
    > = [];

    if (archivoUri) {
      contenido.push({ type: 'document', uri: archivoUri, mime_type: 'application/pdf' });
    }

    const historial = opciones.historial
      .slice(-12)
      .map((item) => `${item.rol === 'usuario' ? 'Estudiante' : 'Asistente'}: ${item.contenido}`)
      .join('\n');

    contenido.push({
      type: 'text',
      text: [
        'Contexto del documento:',
        opciones.resumen,
        opciones.puntosClave.length ? `Puntos clave:\n${opciones.puntosClave.map((p) => `- ${p}`).join('\n')}` : '',
        historial ? `Conversación anterior:\n${historial}` : '',
        `Pregunta actual del estudiante:\n${opciones.mensaje}`,
        'Responde en español, de forma directa y didáctica. Si el PDF adjunto no contiene la respuesta, dilo con claridad.',
      ]
        .filter(Boolean)
        .join('\n\n'),
    });

    const respuesta = await ai.interactions.create({
      model: env.GEMINI_MODEL,
      system_instruction:
        'Eres un tutor de estudio paciente y riguroso. Ayudas a comprender el documento, resumes ideas y propones ejemplos sin inventar información.',
      input: contenido,
    });

    const texto = respuesta.output_text?.trim();
    if (!texto) throw new ApiError(502, 'La IA no devolvió una respuesta. Inténtalo de nuevo.');
    return texto;
  };

  try {
    return await intentar(opciones.archivoUri);
  } catch (error) {
    if (opciones.archivoUri) {
      console.warn('No se pudo reutilizar el PDF en Gemini; se responde solo con el resumen.', error);
      try {
        return await intentar(null);
      } catch (fallo) {
        return errorGemini(fallo);
      }
    }
    return errorGemini(error);
  }
}

export async function generarCuestionario(
  texto: string,
  titulo: string,
  cantidad = 6,
): Promise<PreguntaQuiz[]> {
  const ai = obtenerCliente();
  const total = Math.min(Math.max(cantidad, 3), 10);
  try {
    const respuesta = await ai.interactions.create({
      model: env.GEMINI_MODEL,
      system_instruction:
        'Eres profesor y diseñas preguntas de comprensión lectora claras, sin ambigüedades y basadas solo en el texto proporcionado.',
      input: [
        {
          type: 'text',
          text: [
            `Texto titulado «${titulo}»:`,
            texto,
            `Genera exactamente ${total} preguntas de comprensión sobre este texto.`,
            'Cada pregunta debe tener 4 opciones, una sola respuesta correcta (índice 0 a 3) y una explicación breve.',
            'No repitas preguntas y no inventes información ausente del texto.',
          ].join('\n\n'),
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ESQUEMA_JSON_QUIZ,
      },
    });
    const bruto = parsearJson<unknown>(respuesta.output_text, 'el cuestionario');
    return esquemaCuestionario.parse(bruto).preguntas;
  } catch (error) {
    return errorGemini(error);
  }
}

export async function generarTarjetas(
  texto: string,
  titulo: string,
  cantidad = 8,
): Promise<TarjetaGenerada[]> {
  const ai = obtenerCliente();
  const total = Math.min(Math.max(cantidad, 3), 12);
  try {
    const respuesta = await ai.interactions.create({
      model: env.GEMINI_MODEL,
      system_instruction:
        'Eres un diseñador de material de repaso. Creas tarjetas de memoria concisas y verificables a partir de un texto.',
      input: [
        {
          type: 'text',
          text: [
            `Texto titulado «${titulo}»:`,
            texto,
            `Genera exactamente ${total} tarjetas de estudio.`,
            'La parte frontal debe ser una pregunta o concepto breve; la parte posterior, la respuesta concreta basada en el texto.',
            'Evita preguntas de sí/no y no inventes información.',
          ].join('\n\n'),
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ESQUEMA_JSON_TARJETAS,
      },
    });
    const bruto = parsearJson<unknown>(respuesta.output_text, 'las tarjetas');
    return esquemaTarjetas.parse(bruto).tarjetas;
  } catch (error) {
    return errorGemini(error);
  }
}
