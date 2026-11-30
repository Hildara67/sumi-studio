import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { generarTarjetas } from '../lib/gemini.js';
import { requireAuth } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../middleware/error.js';
import { calcularSiguienteRevision } from '../utils/srs.js';

export const tarjetasRouter = Router();
tarjetasRouter.use(requireAuth);

const limiteGeneracion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? 'sin-sesion',
  message: { error: 'Has generado muchas tarjetas. Espera unos minutos.' },
});

const generarSchema = z.object({
  documento_id: z.string().uuid(),
  cantidad: z.number().int().min(3).max(12).optional(),
});

const revisarSchema = z.object({
  acierto: z.boolean(),
});

interface DocumentoRow {
  id: string;
  titulo: string;
  contenido: string;
}

interface TarjetaRow {
  id: string;
  documento_id: string;
  frente: string;
  dorso: string;
  nivel: number;
  proxima_revision: Date;
  created_at: Date;
}

tarjetasRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const documentoId = z.string().uuid().parse(req.query.documento_id);
    const documento = await query<{ id: string }>(
      'SELECT id FROM documentos WHERE id = $1 AND usuario_id = $2',
      [documentoId, req.user!.id],
    );
    if (!documento.rows.length) throw new ApiError(404, 'Documento no encontrado');

    const result = await query<TarjetaRow>(
      `SELECT id, documento_id, frente, dorso, nivel, proxima_revision, created_at
       FROM tarjetas
       WHERE usuario_id = $1 AND documento_id = $2
       ORDER BY proxima_revision ASC, created_at ASC`,
      [req.user!.id, documentoId],
    );
    res.json({ tarjetas: result.rows });
  }),
);

tarjetasRouter.post(
  '/generar',
  limiteGeneracion,
  asyncHandler(async (req, res) => {
    const data = generarSchema.parse(req.body);
    const documento = await query<DocumentoRow>(
      'SELECT id, titulo, contenido FROM documentos WHERE id = $1 AND usuario_id = $2',
      [data.documento_id, req.user!.id],
    );
    if (!documento.rows.length) throw new ApiError(404, 'Documento no encontrado');

    const actual = documento.rows[0];
    const generadas = await generarTarjetas(actual.contenido, actual.titulo, data.cantidad ?? 8);

    const insertadas: TarjetaRow[] = [];
    for (const tarjeta of generadas) {
      const result = await query<TarjetaRow>(
        `INSERT INTO tarjetas (usuario_id, documento_id, frente, dorso, nivel, proxima_revision)
         VALUES ($1, $2, $3, $4, 0, now())
         RETURNING id, documento_id, frente, dorso, nivel, proxima_revision, created_at`,
        [req.user!.id, actual.id, tarjeta.frente, tarjeta.dorso],
      );
      insertadas.push(result.rows[0]);
    }

    res.status(201).json({ tarjetas: insertadas });
  }),
);

tarjetasRouter.post(
  '/:id/revisar',
  asyncHandler(async (req, res) => {
    const id = z.string().uuid().parse(req.params.id);
    const { acierto } = revisarSchema.parse(req.body);

    const actual = await query<TarjetaRow>(
      `SELECT id, documento_id, frente, dorso, nivel, proxima_revision, created_at
       FROM tarjetas
       WHERE id = $1 AND usuario_id = $2`,
      [id, req.user!.id],
    );
    if (!actual.rows.length) throw new ApiError(404, 'Tarjeta no encontrada');

    const siguiente = calcularSiguienteRevision(actual.rows[0].nivel, acierto);
    const result = await query<TarjetaRow>(
      `UPDATE tarjetas
       SET nivel = $2, proxima_revision = $3, updated_at = now()
       WHERE id = $1 AND usuario_id = $4
       RETURNING id, documento_id, frente, dorso, nivel, proxima_revision, created_at`,
      [id, siguiente.nivel, siguiente.proximaRevision, req.user!.id],
    );

    res.json({ tarjeta: result.rows[0] });
  }),
);
