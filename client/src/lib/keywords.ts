import type { PalabraClave } from '../types';

const STOPWORDS_ES = new Set(
  `a al algo algunas algunos ante antes como con contra de del desde donde dos el ella ellos en entre era eres es esta este estos fue fueron ha han has hay la las lo los me mi mis mucho muy no nos nosotros o os otra otro para peor pero poco por porque que quien quienes se ser si sin sobre solo son soy su sus sus también te ti tu tus un una uno unos uos ya yo`.split(' '),
);

const STOPWORDS_EN = new Set(
  `a an and are as at be been but by can do does for from had has have he her here hers him his how i if in into is it its me my no not of on or our out she so than that the their them then there these they this those to too us was we were what when where which who why will with you your yours`.split(' '),
);

export interface Token {
  texto: string;
  inicio: number;
  fin: number;
}

/** Tokeniza conservando la posición en el texto original. */
export function tokenizarConPosiciones(texto: string): Token[] {
  const tokens: Token[] = [];
  const expresion = /[\p{L}\p{N}]+/gu;
  for (const coincidencia of texto.matchAll(expresion)) {
    const inicio = coincidencia.index ?? 0;
    tokens.push({
      texto: coincidencia[0],
      inicio,
      fin: inicio + coincidencia[0].length,
    });
  }
  return tokens;
}

export function tokenizar(texto: string): string[] {
  return tokenizarConPosiciones(texto).map((token) => token.texto);
}

function stopwordsPara(idioma: string): Set<string> {
  return idioma.toLowerCase().startsWith('en') ? STOPWORDS_EN : STOPWORDS_ES;
}

/** Heurística sencilla: descarta stopwords y palabras muy cortas. */
export function detectarPalabrasClave(texto: string, idioma = 'es'): PalabraClave[] {
  const stopwords = stopwordsPara(idioma);
  return tokenizarConPosiciones(texto)
    .map((token, indice) => ({ token, indice }))
    .filter(({ token }) => {
      const palabra = token.texto.toLowerCase();
      return palabra.length > 2 && !stopwords.has(palabra) && !/^\d+$/.test(palabra);
    })
    .map(({ token, indice }) => ({ texto: token.texto, posicion: indice }));
}

/** Convierte posiciones de token a índices reales del array de tokens. */
export function indicesDePalabrasClave(
  tokens: Token[],
  palabras: PalabraClave[],
): Set<number> {
  const resultados = new Set<number>();
  const restantes = [...palabras];
  tokens.forEach((token, indice) => {
    const encontrada = restantes.findIndex(
      (palabra) => palabra.texto.toLowerCase() === token.texto.toLowerCase(),
    );
    if (encontrada >= 0) {
      resultados.add(indice);
      restantes.splice(encontrada, 1);
    }
  });
  return resultados;
}
