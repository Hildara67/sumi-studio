export const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Los PDF reales empiezan por la firma %PDF- (a veces precedida de bytes basura). */
export function esPdfValido(buffer: Buffer): boolean {
  if (!buffer.length) return false;
  return buffer.subarray(0, 5).toString('latin1') === '%PDF-';
}

/** Convierte «mi-apunte (1).PDF» en «mi-apunte (1)» y limita el título. */
export function tituloDesdeNombre(nombre: string): string {
  const limpio = nombre
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (limpio || 'Documento PDF').slice(0, 160);
}

/** Prepara un resumen legible para usarlo como texto de dictado. */
export function textoResumenParaDictado(
  resumen: string,
  puntosClave: string[],
  preguntas: string[],
): string {
  const bloques = [resumen.trim()];
  if (puntosClave.length) {
    bloques.push(['Puntos clave:', ...puntosClave.map((punto) => `- ${punto}`)].join('\n'));
  }
  if (preguntas.length) {
    bloques.push(['Preguntas de estudio:', ...preguntas.map((pregunta) => `- ${pregunta}`)].join('\n'));
  }
  return bloques.filter(Boolean).join('\n\n').slice(0, 20000);
}
