import { app } from './app.js';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { ensureSchema } from './db/schema.js';

await ensureSchema();

app.listen(env.PORT, () => {
  console.log(`✓ Sumi Studio escuchando en http://localhost:${env.PORT}`);
});

process.on('SIGTERM', async () => {
  await pool.end();
  process.exit(0);
});
