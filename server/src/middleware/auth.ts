import type { RequestHandler } from 'express';
import { ApiError } from './error.js';
import { readToken, verifyToken } from '../utils/token.js';

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = readToken(req);
  if (!token) {
    next(new ApiError(401, 'Debes iniciar sesión'));
    return;
  }
  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch {
    next(new ApiError(401, 'Sesión no válida o expirada'));
  }
};
