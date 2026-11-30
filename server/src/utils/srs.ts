/** Intervalos en días para cada nivel de dominio (0 = nueva, 6 = dominada). */
export const INTERVALOS_DIAS = [0, 1, 3, 7, 16, 35, 75] as const;

export const NIVEL_MAXIMO = INTERVALOS_DIAS.length - 1;

export interface SiguienteRevision {
  nivel: number;
  proximaRevision: Date;
}

/**
 * Repetición espaciada sencilla: acertar sube un nivel y alarga el intervalo;
 * fallar baja un nivel y vuelve a programar la tarjeta lo antes posible.
 */
export function calcularSiguienteRevision(
  nivelActual: number,
  acierto: boolean,
  ahora: Date = new Date(),
): SiguienteRevision {
  const nivel = Math.min(Math.max(Math.trunc(nivelActual), 0), NIVEL_MAXIMO);
  const siguienteNivel = acierto ? Math.min(nivel + 1, NIVEL_MAXIMO) : Math.max(nivel - 1, 0);
  const dias = INTERVALOS_DIAS[siguienteNivel] ?? 0;
  const milisegundos = Math.max(dias * 24 * 60 * 60 * 1000, 10 * 60 * 1000);

  return {
    nivel: siguienteNivel,
    proximaRevision: new Date(ahora.getTime() + milisegundos),
  };
}
