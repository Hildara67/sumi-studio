import { describe, expect, it } from 'vitest';
import { enlacesMenu } from '../client/src/lib/navegacion';

describe('barra de navegación', () => {
  it('mantiene el orden exacto solicitado', () => {
    expect(enlacesMenu.map(({ texto }) => texto)).toEqual([
      'Inicio',
      'Métodos',
      'Dictado',
      'Memorizar',
      'Práctica',
      'Mis textos',
      'Proyecto',
      'Aprende Más',
      'Ayuda',
    ]);
  });

  it('no incluye Preferencias en el menú', () => {
    expect(
      enlacesMenu.some(({ texto, ruta }) => texto === 'Preferencias' || ruta === '/preferencias'),
    ).toBe(false);
  });
});
