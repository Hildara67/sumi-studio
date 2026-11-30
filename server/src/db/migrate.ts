import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';

const root = path.resolve(fileURLToPath(new URL('../../../', import.meta.url)));

async function run() {
  const schema = await readFile(path.join(root, 'sql/schema.sql'), 'utf8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(schema);
    if (process.env.SEED_DEMO !== 'false') {
      const seed = await readFile(path.join(root, 'sql/seed.sql'), 'utf8');
      const hash = bcrypt.hashSync('demo1234', 10);
      await client.query(seed.replace('__DEMO_HASH__', hash));
    }
    await client.query('COMMIT');
    console.log('✓ Migración aplicada correctamente');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((error) => {
  console.error('✗ Error en la migración:', error);
  process.exitCode = 1;
});
