import jwt from 'jsonwebtoken';
import type { CookieOptions, Request, Response } from 'express';
import { env, isProduction } from '../config/env.js';

export const COOKIE_NAME = 'sumi_token';

export interface TokenPayload {
  sub: string;
  email: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
}

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

export function setAuthCookie(res: Response, payload: TokenPayload): void {
  res.cookie(COOKIE_NAME, signToken(payload), cookieOptions);
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined });
}

export function readToken(req: Request): string | null {
  const value = req.cookies?.[COOKIE_NAME];
  return typeof value === 'string' ? value : null;
}
