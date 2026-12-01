export interface EnlaceMenu {
  ruta: string;
  texto: string;
  privado?: boolean;
}

/** Orden de la barra: Inicio, Métodos, Dictado, Memorizar, Práctica,
 * Mis textos, Proyecto, Ayuda. Preferencias queda fuera del menú. */
export const enlacesMenu: readonly EnlaceMenu[] = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/metodos', texto: 'Métodos' },
  { ruta: '/app', texto: 'Dictado', privado: true },
  { ruta: '/memorizar', texto: 'Memorizar', privado: true },
  { ruta: '/practica', texto: 'Práctica', privado: true },
  { ruta: '/documentos', texto: 'Mis textos', privado: true },
  { ruta: '/proyecto', texto: 'Proyecto' },
  { ruta: '/ayuda', texto: 'Ayuda' },
];
