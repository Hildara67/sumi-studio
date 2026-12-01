import { useCallback, useEffect, useRef, useState } from 'react';
import { tokenizarConPosiciones, type Token } from './keywords';

export interface OpcionesVoz {
  idioma: string;
  voz: string;
  velocidad: number;
  tono: number;
  volumen: number;
  pausaPalabras?: number;
}

export function indiceDesdeCaracter(tokens: Token[], charIndex: number): number {
  for (let i = tokens.length - 1; i >= 0; i -= 1) {
    if (tokens[i].inicio <= charIndex) return i;
  }
  return 0;
}

export function useSpeech(onIndice?: (indice: number) => void) {
  const soportado = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voces, setVoces] = useState<SpeechSynthesisVoice[]>([]);
  const [hablando, setHablando] = useState(false);
  const [indice, setIndice] = useState(-1);
  const tokensRef = useRef<Token[]>([]);
  const temporizador = useRef<ReturnType<typeof setInterval> | null>(null);
  const pausaTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canceladoRef = useRef(false);
  const pausadoManualRef = useRef(false);
  const colaRef = useRef<{ tokens: Token[]; indice: number; opciones: OpcionesVoz } | null>(null);
  const callbackRef = useRef(onIndice);

  useEffect(() => {
    callbackRef.current = onIndice;
  }, [onIndice]);

  useEffect(() => {
    if (!soportado) return;
    const cargar = () => setVoces(window.speechSynthesis.getVoices());
    cargar();
    window.speechSynthesis.addEventListener('voiceschanged', cargar);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', cargar);
  }, [soportado]);

  useEffect(
    () => () => {
      if (temporizador.current) clearInterval(temporizador.current);
      if (soportado) window.speechSynthesis.cancel();
    },
    [soportado],
  );

  const detener = useCallback(() => {
    canceladoRef.current = true;
    if (temporizador.current) {
      clearInterval(temporizador.current);
      temporizador.current = null;
    }
    if (pausaTimeout.current) {
      clearTimeout(pausaTimeout.current);
      pausaTimeout.current = null;
    }
    colaRef.current = null;
    pausadoManualRef.current = false;
    if (soportado) window.speechSynthesis.cancel();
    setHablando(false);
    setIndice(-1);
    callbackRef.current?.(-1);
  }, [soportado]);

  const hablarPalabra = useCallback((i: number) => {
    const cola = colaRef.current;
    if (!cola || canceladoRef.current) return;
    const { tokens, opciones } = cola;
    if (i >= tokens.length) {
      colaRef.current = null;
      setHablando(false);
      setIndice(-1);
      callbackRef.current?.(-1);
      return;
    }
    cola.indice = i;
    setIndice(i);
    callbackRef.current?.(i);

    if (!soportado || voces.length === 0) {
      const milisegundos = Math.max(120, Math.round(520 / opciones.velocidad)) + Math.round((opciones.pausaPalabras ?? 0) * 1000);
      temporizador.current = setInterval(() => {
        // not used in word mode
      }, milisegundos);
      clearInterval(temporizador.current!);
      temporizador.current = null;
      pausaTimeout.current = setTimeout(() => {
        if (!canceladoRef.current && !pausadoManualRef.current) hablarPalabra(i + 1);
      }, milisegundos);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(tokens[i].texto);
    const voz = voces.find((item) => item.voiceURI === opciones.voz);
    if (voz) utterance.voice = voz;
    utterance.lang = voz?.lang ?? opciones.idioma;
    utterance.rate = opciones.velocidad;
    utterance.pitch = opciones.tono;
    utterance.volume = opciones.volumen;
    const siguiente = () => {
      if (canceladoRef.current || pausadoManualRef.current) {
        if (colaRef.current) colaRef.current.indice = i + 1;
        return;
      }
      if (colaRef.current) colaRef.current.indice = i + 1;
      const pausaMs = Math.round((opciones.pausaPalabras ?? 0) * 1000);
      if (pausaMs > 0) {
        pausaTimeout.current = setTimeout(() => {
          if (!canceladoRef.current && !pausadoManualRef.current) hablarPalabra(i + 1);
        }, pausaMs);
      } else {
        hablarPalabra(i + 1);
      }
    };
    utterance.onend = siguiente;
    utterance.onerror = () => {
      if (!canceladoRef.current && !pausadoManualRef.current) siguiente();
    };
    window.speechSynthesis.speak(utterance);
  }, [soportado, voces]);

  const hablar = useCallback(
    (texto: string, opciones: OpcionesVoz) => {
      detener();
      canceladoRef.current = false;
      const tokens = tokenizarConPosiciones(texto);
      tokensRef.current = tokens;
      if (!tokens.length) return;

      const pausa = opciones.pausaPalabras ?? 0;

      // Sin voces o con pausa entre palabras: modo palabra por palabra.
      if (!soportado || voces.length === 0 || pausa > 0) {
        setHablando(true);
        colaRef.current = { tokens, indice: 0, opciones };
        hablarPalabra(0);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(texto);
      const voz = voces.find((item) => item.voiceURI === opciones.voz);
      if (voz) utterance.voice = voz;
      utterance.lang = voz?.lang ?? opciones.idioma;
      utterance.rate = opciones.velocidad;
      utterance.pitch = opciones.tono;
      utterance.volume = opciones.volumen;
      utterance.onboundary = (evento) => {
        if (evento.name === 'word') {
          const i = indiceDesdeCaracter(tokens, evento.charIndex);
          setIndice(i);
          callbackRef.current?.(i);
        }
      };
      const finalizar = () => {
        if (canceladoRef.current) return;
        setHablando(false);
        setIndice(-1);
        callbackRef.current?.(-1);
      };
      utterance.onend = finalizar;
      utterance.onerror = finalizar;
      setHablando(true);
      window.speechSynthesis.speak(utterance);
    },
    [detener, hablarPalabra, soportado, voces],
  );

  const pausar = useCallback(() => {
    pausadoManualRef.current = true;
    if (pausaTimeout.current) {
      clearTimeout(pausaTimeout.current);
      pausaTimeout.current = null;
    }
    if (soportado && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
    }
  }, [soportado]);

  const reanudar = useCallback(() => {
    if (pausadoManualRef.current) {
      pausadoManualRef.current = false;
      if (soportado && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        return;
      }
      const cola = colaRef.current;
      if (cola && !canceladoRef.current) {
        hablarPalabra(cola.indice);
        return;
      }
    }
    if (soportado && window.speechSynthesis.paused) window.speechSynthesis.resume();
  }, [hablarPalabra, soportado]);

  return {
    voces,
    hablando,
    indice,
    hablar,
    pausar,
    reanudar,
    detener,
    soportado,
    conVoz: soportado && voces.length > 0,
  };
}
