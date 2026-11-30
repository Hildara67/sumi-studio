import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/error.js';

export const preferenciasRouter = Router();
preferenciasRouter.use(requireAuth);

const schema = z.object({
  velocidad: z.number().min(0.5).max(2),
  tono: z.number().min(0).max(2),
  volumen: z.number().min(0).max(1),
  voz: z.string().max(200).default(''),
  idioma: z.string().regex(/^[a-z]{2}(-[A-Za-z]{2,4})?$/).default('es'),
});

const defaults = {
  velocidad: 1,
  tono: 1,
  volumen: 1,
  voz: '',
  idioma: 'es',
};

preferenciasRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const result = await query(
      'SELECT velocidad, tono, volumen, voz, idioma FROM preferencias WHERE usuario_id = $1',
      [req.user!.id],
    );
    res.json({ preferencias: result.rows[0] ?? defaults });
  }),
);

preferenciasRouter.put(
  '/',
  asyncHandler(async (req, res) => {
    const data = schema.parse(req.body);
    const result = await query(
      `INSERT INTO preferencias (usuario_id, velocidad, tono, volumen, voz, idioma)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (usuario_id) DO UPDATE SET
         velocidad = EXCLUDED.velocidad, tono = EXCLUDED.tono,
         volumen = EXCLUDED.volumen, voz = EXCLUDED.voz, idioma = EXCLUDED.idioma
       RETURNING velocidad, tono, volumen, voz, idioma`,
      [req.user!.id, data.velocidad, data.tono, data.volumen, data.voz, data.idioma],
    );
    res.json({ preferencias: result.rows[0] });
  }),
);
