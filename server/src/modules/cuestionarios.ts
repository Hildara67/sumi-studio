import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { generarCuestionario } from '../lib/gemini.js';
import { requireAuth } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../middleware/error.js';

export const cuestionariosRouter = Router();
cuestionariosRouter.use(requireAuth);

const limiteGeneracion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? 'sin-sesion',
  message: { error: 'Has generado muchos cuestionarios. Espera unos minutos.' },
});

const crearSchema = z.object({
  documento_id: z.string().uuid(),
  cantidad: z.number().int().min(3).max(10).optional(),
});

interface DocumentoRow {
  id: string;
  titulo: string;
  contenido: string;
}

interface CuestionarioRow {
  id: string;
  documento_id: string | null;
  titulo: string;
  preguntas: unknown[];
  created_at: Date;
}

cuestionariosRouter.post(
  '/',
  limiteGeneracion,
  asyncHandler(async (req, res) => {
    const data = crearSchema.parse(req.body);
    const documento = await query<DocumentoRow>(
      'SELECT id, titulo, contenido FROM documentos WHERE id = $1 AND usuario_id = $2',
      [data.documento_id, req.user!.id],
    );
    if (!documento.rows.length) throw new ApiError(404, 'Documento no encontrado');

    const actual = documento.rows[0];
    const preguntas = await generarCuestionario(actual.contenido, actual.titulo, data.cantidad ?? 6);
    const result = await query<CuestionarioRow>(
      `INSERT INTO cuestionarios (usuario_id, documento_id, titulo, preguntas)
       VALUES ($1, $2, $3, $4::jsonb)
       RETURNING id, documento_id, titulo, preguntas, created_at`,
      [req.user!.id, actual.id, `Quiz: ${actual.titulo}`.slice(0, 120), JSON.stringify(preguntas)],
    );

    res.status(201).json({ cuestionario: result.rows[0] });
  }),
);

cuestionariosRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const result = await query<CuestionarioRow>(
      `SELECT id, documento_id, titulo, preguntas, created_at
       FROM cuestionarios
       WHERE id = $1 AND usuario_id = $2`,
      [id, req.user!.id],
    );
    if (!result.rows.length) throw new ApiError(404, 'Cuestionario no encontrado');
    res.json({ cuestionario: result.rows[0] });
  }),
);
