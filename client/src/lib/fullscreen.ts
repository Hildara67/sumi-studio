export async function activarPantallaCompleta(id: string): Promise<void> {
  const elemento = document.getElementById(id);
  if (!elemento) return;
  if (!document.fullscreenElement) await elemento.requestFullscreen();
}

export async function salirPantallaCompleta(): Promise<void> {
  if (document.fullscreenElement) await document.exitFullscreen();
}

export function estaPantallaCompleta(): boolean {
  return Boolean(document.fullscreenElement);
}
