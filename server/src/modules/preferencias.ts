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
  pausaPalabras: z.number().min(0).max(3).default(0),
});

const defaults = {
  velocidad: 1,
  tono: 1,
  volumen: 1,
  voz: '',
  idioma: 'es',
  pausaPalabras: 0,
};

preferenciasRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const result = await query(
      'SELECT velocidad, tono, volumen, voz, idioma, pausa_palabras AS "pausaPalabras" FROM preferencias WHERE usuario_id = $1',
      [req.user!.id],
    );
    const row = result.rows[0];
    res.json({ preferencias: row ? { ...defaults, ...row } : defaults });
  }),
);

preferenciasRouter.put(
  '/',
  asyncHandler(async (req, res) => {
    const data = schema.parse(req.body);
    const result = await query(
      `INSERT INTO preferencias (usuario_id, velocidad, tono, volumen, voz, idioma, pausa_palabras)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (usuario_id) DO UPDATE SET
         velocidad = EXCLUDED.velocidad, tono = EXCLUDED.tono,
         volumen = EXCLUDED.volumen, voz = EXCLUDED.voz, idioma = EXCLUDED.idioma,
         pausa_palabras = EXCLUDED.pausa_palabras
       RETURNING velocidad, tono, volumen, voz, idioma, pausa_palabras AS "pausaPalabras"`,
      [req.user!.id, data.velocidad, data.tono, data.volumen, data.voz, data.idioma, data.pausaPalabras],
    );
    res.json({ preferencias: result.rows[0] });
  }),
);
