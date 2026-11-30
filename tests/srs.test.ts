import { describe, expect, it } from 'vitest';
import { calcularSiguienteRevision, INTERVALOS_DIAS, NIVEL_MAXIMO } from '../server/src/utils/srs';

const ahora = new Date('2026-01-15T10:00:00.000Z');

describe('repetición espaciada', () => {
  it('sube un nivel y programa un día al acertar desde cero', () => {
    const resultado = calcularSiguienteRevision(0, true, ahora);
    expect(resultado.nivel).toBe(1);
    expect(resultado.proximaRevision.getTime() - ahora.getTime()).toBe(24 * 60 * 60 * 1000);
  });

  it('no supera el nivel máximo', () => {
    const resultado = calcularSiguienteRevision(NIVEL_MAXIMO, true, ahora);
    expect(resultado.nivel).toBe(NIVEL_MAXIMO);
    expect(resultado.proximaRevision.getTime() - ahora.getTime()).toBe(
      INTERVALOS_DIAS[NIVEL_MAXIMO] * 24 * 60 * 60 * 1000,
    );
  });

  it('baja un nivel al fallar y repasa pronto en el nivel cero', () => {
    const desdeTres = calcularSiguienteRevision(3, false, ahora);
    expect(desdeTres.nivel).toBe(2);

    const desdeCero = calcularSiguienteRevision(0, false, ahora);
    expect(desdeCero.nivel).toBe(0);
    expect(desdeCero.proximaRevision.getTime() - ahora.getTime()).toBe(10 * 60 * 1000);
  });

  it('normaliza niveles fuera de rango', () => {
    expect(calcularSiguienteRevision(-4, true, ahora).nivel).toBe(1);
    expect(calcularSiguienteRevision(99, true, ahora).nivel).toBe(NIVEL_MAXIMO);
  });
});
