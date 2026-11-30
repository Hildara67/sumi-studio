import bcrypt from 'bcryptjs';
import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../server/src/utils/password';

describe('contraseñas hasheadas', () => {
  it('nunca guarda la contraseña en texto plano', async () => {
    const hash = await hashPassword('demo1234');
    expect(hash).not.toBe('demo1234');
    expect(hash.startsWith('$2')).toBe(true);
  }, 15000);

  it('verifica la contraseña correcta y rechaza una incorrecta', async () => {
    const hash = await bcrypt.hash('demo1234', 4);
    expect(await verifyPassword('demo1234', hash)).toBe(true);
    expect(await verifyPassword('otra-clave', hash)).toBe(false);
  });
});
