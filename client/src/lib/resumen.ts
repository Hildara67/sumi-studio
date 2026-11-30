/** Construye el texto que se guardará como documento de dictado a partir del resumen. */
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
