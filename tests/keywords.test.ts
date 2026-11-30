import { describe, expect, it } from 'vitest';
import {
  detectarPalabrasClave,
  indicesDePalabrasClave,
  tokenizarConPosiciones,
} from '../client/src/lib/keywords';

describe('tokenización', () => {
  it('conserva la posición original de cada token', () => {
    const tokens = tokenizarConPosiciones('El agua es vital.');
    expect(tokens.map((token) => token.texto)).toEqual(['El', 'agua', 'es', 'vital']);
    expect(tokens[1].inicio).toBe(3);
  });
});

describe('detección de palabras clave', () => {
  it('descarta stopwords y palabras cortas', () => {
    const palabras = detectarPalabrasClave('El agua es muy vital para la vida', 'es');
    const textos = palabras.map((palabra) => palabra.texto);
    expect(textos).toContain('agua');
    expect(textos).toContain('vital');
    expect(textos).not.toContain('el');
    expect(textos).not.toContain('es');
    expect(textos).not.toContain('la');
  });

  it('usa stopwords en inglés cuando el idioma es en', () => {
    const palabras = detectarPalabrasClave('The water is essential for life', 'en');
    const textos = palabras.map((palabra) => palabra.texto);
    expect(textos).not.toContain('The');
    expect(textos).not.toContain('is');
    expect(textos).toContain('essential');
  });
});

describe('índices de palabras clave', () => {
  it('marca el índice correcto del token', () => {
    const tokens = tokenizarConPosiciones('El agua es vital');
    const indices = indicesDePalabrasClave(tokens, [
      { texto: 'agua', posicion: 1 },
      { texto: 'vital', posicion: 3 },
    ]);
    expect([...indices].sort()).toEqual([1, 3]);
  });
});
