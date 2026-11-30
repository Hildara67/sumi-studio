import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const root = path.resolve(fileURLToPath(new URL('../../../', import.meta.url)));

/**
 * Aplica el esquema al arrancar. Es idempotente, así que los despliegues
 * existentes reciben las tablas nuevas sin pasos manuales.
 */
export async function ensureSchema(): Promise<void> {
  try {
    const schema = await readFile(path.join(root, 'sql/schema.sql'), 'utf8');
    await pool.query(schema);
    console.log('✓ Esquema de base de datos verificado');
  } catch (error) {
    console.error('⚠ No se pudo verificar el esquema de la base de datos:', error);
  }
}
