import { describe, expect, it } from 'vitest';
import { esTextoValido, esTituloValido, normalizarRespuesta } from '../client/src/lib/validacion';

describe('normalización de respuestas', () => {
  it('ignora mayúsculas, tildes y puntuación', () => {
    expect(normalizarRespuesta('Evaporación.')).toBe('evaporacion');
    expect(normalizarRespuesta('  AGUA, ')).toBe('agua');
  });
});

describe('validación de entradas', () => {
  it('acepta textos no vacíos dentro del límite', () => {
    expect(esTextoValido('Hola mundo')).toBe(true);
    expect(esTextoValido('')).toBe(false);
    expect(esTextoValido('a'.repeat(20001))).toBe(false);
  });

  it('acepta títulos de 1 a 80 caracteres', () => {
    expect(esTituloValido('Ciclo del agua')).toBe(true);
    expect(esTituloValido('   ')).toBe(false);
    expect(esTituloValido('a'.repeat(81))).toBe(false);
  });
});
