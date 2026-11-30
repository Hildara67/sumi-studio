import { Router } from 'express';
import { z } from 'zod';
import { pool, query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../middleware/error.js';

export const documentosRouter = Router();
documentosRouter.use(requireAuth);

const idioma = z.string().regex(/^[a-z]{2}(-[A-Za-z]{2,4})?$/, 'Idioma no válido');

const crearSchema = z.object({
  titulo: z.string().trim().min(1).max(80),
  contenido: z.string().trim().min(1).max(20000),
  idioma: idioma.default('es'),
});

const editarSchema = crearSchema.partial();

const palabrasSchema = z.object({
  palabras: z
    .array(
      z.object({
        texto: z.string().trim().min(1).max(120),
        posicion: z.number().int().nonnegative(),
      }),
    )
    .max(500),
});

interface DocumentoRow {
  id: string;
  usuario_id: string;
  titulo: string;
  contenido: string;
  idioma: string;
  created_at: Date;
  updated_at: Date;
}

async function getOwned(id: string, userId: string): Promise<DocumentoRow> {
  const result = await query<DocumentoRow>(
    'SELECT * FROM documentos WHERE id = $1 AND usuario_id = $2',
    [id, userId],
  );
  if (!result.rows.length) throw new ApiError(404, 'Documento no encontrado');
  return result.rows[0];
}

documentosRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const params = [req.user!.id, `%${search}%`, limit, offset];

    const [total, items] = await Promise.all([
      query<{ total: string }>(
        'SELECT count(*)::text AS total FROM documentos WHERE usuario_id = $1 AND ($2 = \'\' OR titulo ILIKE $2)',
        params.slice(0, 2),
      ),
      query<Omit<DocumentoRow, 'usuario_id'>>(
        `SELECT id, titulo, idioma, created_at, updated_at,
                left(contenido, 140) AS contenido
         FROM documentos
         WHERE usuario_id = $1 AND ($2 = '' OR titulo ILIKE $2)
         ORDER BY updated_at DESC
         LIMIT $3 OFFSET $4`,
        params,
      ),
    ]);

    res.json({ items: items.rows, total: Number(total.rows[0].total), limit, offset });
  }),
);

documentosRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = crearSchema.parse(req.body);
    const result = await query<DocumentoRow>(
      'INSERT INTO documentos (usuario_id, titulo, contenido, idioma) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user!.id, data.titulo, data.contenido, data.idioma],
    );
    res.status(201).json({ documento: result.rows[0] });
  }),
);

documentosRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json({ documento: await getOwned(req.params.id, req.user!.id) });
  }),
);

documentosRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    await getOwned(req.params.id, req.user!.id);
    const data = editarSchema.parse(req.body);
    if (!Object.keys(data).length) throw new ApiError(400, 'No hay cambios que aplicar');
    const result = await query<DocumentoRow>(
      `UPDATE documentos
       SET titulo = COALESCE($2, titulo),
           contenido = COALESCE($3, contenido),
           idioma = COALESCE($4, idioma)
       WHERE id = $1 AND usuario_id = $5
       RETURNING *`,
      [req.params.id, data.titulo ?? null, data.contenido ?? null, data.idioma ?? null, req.user!.id],
    );
    res.json({ documento: result.rows[0] });
  }),
);

documentosRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await getOwned(req.params.id, req.user!.id);
    await query('DELETE FROM documentos WHERE id = $1', [req.params.id]);
    res.status(204).end();
  }),
);

documentosRouter.get(
  '/:id/palabras-clave',
  asyncHandler(async (req, res) => {
    await getOwned(req.params.id, req.user!.id);
    const result = await query(
      'SELECT id, texto, posicion FROM palabras_clave WHERE documento_id = $1 ORDER BY posicion',
      [req.params.id],
    );
    res.json({ palabras: result.rows });
  }),
);

documentosRouter.put(
  '/:id/palabras-clave',
  asyncHandler(async (req, res) => {
    await getOwned(req.params.id, req.user!.id);
    const { palabras } = palabrasSchema.parse(req.body);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM palabras_clave WHERE documento_id = $1', [req.params.id]);
      for (const palabra of palabras) {
        await client.query(
          'INSERT INTO palabras_clave (documento_id, texto, posicion) VALUES ($1, $2, $3)',
          [req.params.id, palabra.texto, palabra.posicion],
        );
      }
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    res.json({ palabras });
  }),
);
