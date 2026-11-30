export function normalizarRespuesta(valor: string): string {
  return valor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function esTextoValido(texto: string): boolean {
  const contenido = texto.trim();
  return contenido.length >= 1 && contenido.length <= 20000;
}

export function esTituloValido(titulo: string): boolean {
  const valor = titulo.trim();
  return valor.length >= 1 && valor.length <= 80;
}
