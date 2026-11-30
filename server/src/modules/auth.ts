import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, ApiError } from '../middleware/error.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { clearAuthCookie, setAuthCookie } from '../utils/token.js';

export const authRouter = Router();

const registerSchema = z.object({
  nombre: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(128),
});

interface UserRow {
  id: string;
  nombre: string;
  email: string;
  password_hash: string;
}

authRouter.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const exists = await query('SELECT 1 FROM usuarios WHERE email = $1', [data.email]);
    if (exists.rowCount) throw new ApiError(409, 'Ese correo ya está registrado');

    const hash = await hashPassword(data.password);
    const result = await query<{ id: string; nombre: string; email: string }>(
      'INSERT INTO usuarios (nombre, email, password_hash) VALUES ($1, $2, $3) RETURNING id, nombre, email',
      [data.nombre, data.email, hash],
    );
    await query('INSERT INTO preferencias (usuario_id) VALUES ($1)', [result.rows[0].id]);
    const user = result.rows[0];
    setAuthCookie(res, { sub: user.id, email: user.email });
    res.status(201).json({ user });
  }),
);

authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const result = await query<UserRow>('SELECT * FROM usuarios WHERE email = $1', [data.email]);
    const user = result.rows[0];
    if (!user || !(await verifyPassword(data.password, user.password_hash))) {
      throw new ApiError(401, 'Correo o contraseña incorrectos');
    }
    setAuthCookie(res, { sub: user.id, email: user.email });
    res.json({ user: { id: user.id, nombre: user.nombre, email: user.email } });
  }),
);

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query<{ id: string; nombre: string; email: string; created_at: Date }>(
      'SELECT id, nombre, email, created_at FROM usuarios WHERE id = $1',
      [req.user!.id],
    );
    if (!result.rows.length) throw new ApiError(404, 'Usuario no encontrado');
    res.json({ user: result.rows[0] });
  }),
);
