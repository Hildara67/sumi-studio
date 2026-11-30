import { Router, type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { z } from 'zod';
import { query } from '../db/pool.js';
import {
  asistenteConfigurado,
  responderPregunta,
  resumirPdf,
} from '../lib/gemini.js';
import { requireAuth } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../middleware/error.js';
import { esPdfValido, MAX_PDF_BYTES, tituloDesdeNombre } from '../utils/pdf.js';

export const asistenteRouter = Router();
asistenteRouter.use(requireAuth);

const subida = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_BYTES, files: 1 },
});

const recibirPdf: RequestHandler = (req, res, next) => {
  subida.single('pdf')(req, res, (error?: unknown) => {
    if (error) {
      next(new ApiError(400, 'No se pudo leer el PDF. Comprueba que pesa menos de 10 MB.'));
      return;
    }
    next();
  });
};

const limiteResumen = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? 'sin-sesion',
  message: { error: 'Has generado muchos resúmenes. Espera un poco antes de subir otro PDF.' },
});

const limiteChat = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? 'sin-sesion',
  message: { error: 'Has enviado muchos mensajes seguidos. Espera unos minutos.' },
});

const chatSchema = z.object({
  mensaje: z.string().trim().min(1, 'Escribe una pregunta').max(2000),
});

interface ResumenRow {
  id: string;
  usuario_id: string;
  titulo: string;
  archivo_nombre: string;
  archivo_uri: string | null;
  resumen: string;
  puntos_clave: string[];
  preguntas: string[];
  created_at: Date;
}

interface MensajeRow {
  id: string;
  rol: 'usuario' | 'asistente';
  contenido: string;
  created_at: Date;
}

async function getResumenOwned(id: string, usuarioId: string): Promise<ResumenRow> {
  const result = await query<ResumenRow>(
    'SELECT * FROM resumenes WHERE id = $1 AND usuario_id = $2',
    [id, usuarioId],
  );
  if (!result.rows.length) throw new ApiError(404, 'Resumen no encontrado');
  return result.rows[0];
}

asistenteRouter.get('/estado', (_req, res) => {
  res.json({ configurado: asistenteConfigurado() });
});

asistenteRouter.get(
  '/resumenes',
  asyncHandler(async (req, res) => {
    const result = await query<Pick<ResumenRow, 'id' | 'titulo' | 'archivo_nombre' | 'created_at'>>(
      `SELECT id, titulo, archivo_nombre, created_at
       FROM resumenes
       WHERE usuario_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [req.user!.id],
    );
    res.json({ resumenes: result.rows });
  }),
);

asistenteRouter.post(
  '/pdf',
  limiteResumen,
  recibirPdf,
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, 'Adjunta un archivo PDF.');
    if (!esPdfValido(req.file.buffer)) {
      throw new ApiError(400, 'El archivo no parece un PDF válido.');
    }

    const nombre = tituloDesdeNombre(req.file.originalname);
    const generado = await resumirPdf(req.file.buffer, nombre);
    const result = await query<ResumenRow>(
      `INSERT INTO resumenes
         (usuario_id, titulo, archivo_nombre, archivo_uri, resumen, puntos_clave, preguntas)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb)
       RETURNING *`,
      [
        req.user!.id,
        generado.resumen.titulo,
        req.file.originalname.slice(0, 255),
        generado.archivoUri,
        generado.resumen.resumen,
        JSON.stringify(generado.resumen.puntos_clave),
        JSON.stringify(generado.resumen.preguntas),
      ],
    );
    res.status(201).json({ resumen: result.rows[0], archivo_nombre: generado.archivoNombre });
  }),
);

asistenteRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const resumen = await getResumenOwned(id, req.user!.id);
    const mensajes = await query<MensajeRow>(
      `SELECT id, rol, contenido, created_at
       FROM conversaciones_ia
       WHERE resumen_id = $1 AND usuario_id = $2
       ORDER BY created_at ASC
       LIMIT 100`,
      [id, req.user!.id],
    );
    res.json({ resumen, mensajes: mensajes.rows });
  }),
);

asistenteRouter.post(
  '/:id/chat',
  limiteChat,
  asyncHandler(async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const { mensaje } = chatSchema.parse(req.body);
    const resumen = await getResumenOwned(id, req.user!.id);

    const historial = await query<Pick<MensajeRow, 'rol' | 'contenido'>>(
      `SELECT rol, contenido
       FROM conversaciones_ia
       WHERE resumen_id = $1
       ORDER BY created_at DESC
       LIMIT 12`,
      [id],
    );

    const respuesta = (
      await responderPregunta({
        archivoUri: resumen.archivo_uri,
        resumen: resumen.resumen,
        puntosClave: resumen.puntos_clave,
        historial: historial.rows.reverse(),
        mensaje,
      })
    ).slice(0, 8000);

    const guardados = await query<MensajeRow>(
      `INSERT INTO conversaciones_ia (resumen_id, usuario_id, rol, contenido)
       VALUES ($1, $2, 'usuario', $3), ($1, $2, 'asistente', $4)
       RETURNING id, rol, contenido, created_at`,
      [id, req.user!.id, mensaje, respuesta],
    );

    res.json({
      respuesta,
      mensajes: guardados.rows.sort((a, b) => {
        if (a.rol === b.rol) return 0;
        return a.rol === 'usuario' ? -1 : 1;
      }),
    });
  }),
);

asistenteRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    await getResumenOwned(id, req.user!.id);
    await query('DELETE FROM resumenes WHERE id = $1 AND usuario_id = $2', [id, req.user!.id]);
    res.status(204).end();
  }),
);
