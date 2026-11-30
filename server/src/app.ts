import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { authRouter } from './modules/auth.js';
import { documentosRouter } from './modules/documentos.js';
import { preferenciasRouter } from './modules/preferencias.js';
import { asistenteRouter } from './modules/asistente.js';
import { cuestionariosRouter } from './modules/cuestionarios.js';
import { tarjetasRouter } from './modules/tarjetas.js';
import { errorHandler } from './middleware/error.js';

export const app = express();
const root = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const dist = path.join(root, 'client/dist');

app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  }),
);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 80,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiadas peticiones, intenta de nuevo en unos minutos' },
});
app.use('/api', apiLimiter);

app.use('/api/auth', authRouter);
app.use('/api/documentos', documentosRouter);
app.use('/api/preferencias', preferenciasRouter);
app.use('/api/asistente', asistenteRouter);
app.use('/api/cuestionarios', cuestionariosRouter);
app.use('/api/tarjetas', tarjetasRouter);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.use(express.static(dist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(dist, 'index.html'), (error) => {
    if (error) next();
  });
});

app.use(errorHandler);
