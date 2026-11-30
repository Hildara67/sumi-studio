import { describe, expect, it } from 'vitest';
import { esPdfValido, textoResumenParaDictado, tituloDesdeNombre } from '../server/src/utils/pdf';

describe('validación de PDF', () => {
  it('acepta la firma de un PDF real', () => {
    expect(esPdfValido(Buffer.from('%PDF-1.7\ncontenido'))).toBe(true);
  });

  it('rechaza archivos vacíos o con otra firma', () => {
    expect(esPdfValido(Buffer.alloc(0))).toBe(false);
    expect(esPdfValido(Buffer.from('<html>no es un pdf</html>'))).toBe(false);
  });
});

describe('títulos de archivos', () => {
  it('quita la extensión, normaliza separadores y recorta', () => {
    expect(tituloDesdeNombre('mi_apunte-final.PDF')).toBe('mi apunte final');
    expect(tituloDesdeNombre('   ')).toBe('Documento PDF');
    expect(tituloDesdeNombre(`${'a'.repeat(200)}.pdf`)).toHaveLength(160);
  });
});

describe('resumen para dictado', () => {
  it('incluye resumen, puntos y preguntas sin superar el límite', () => {
    const texto = textoResumenParaDictado('Un resumen breve.', ['Idea uno', 'Idea dos'], ['¿Qué es?']);
    expect(texto).toContain('Un resumen breve.');
    expect(texto).toContain('Puntos clave:');
    expect(texto).toContain('- Idea uno');
    expect(texto).toContain('Preguntas de estudio:');
    expect(texto).toContain('- ¿Qué es?');
    expect(texto.length).toBeLessThanOrEqual(20000);
  });
});
