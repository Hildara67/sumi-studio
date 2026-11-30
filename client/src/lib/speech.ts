import { useCallback, useEffect, useRef, useState } from 'react';
import { tokenizarConPosiciones, type Token } from './keywords';

export interface OpcionesVoz {
  idioma: string;
  voz: string;
  velocidad: number;
  tono: number;
  volumen: number;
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
    if (temporizador.current) {
      clearInterval(temporizador.current);
      temporizador.current = null;
    }
    if (soportado) window.speechSynthesis.cancel();
    setHablando(false);
    setIndice(-1);
    callbackRef.current?.(-1);
  }, [soportado]);

  const hablar = useCallback(
    (texto: string, opciones: OpcionesVoz) => {
      detener();
      const tokens = tokenizarConPosiciones(texto);
      tokensRef.current = tokens;

      // Sin voces en el sistema: modo silencioso con resaltado estimado.
      if (!soportado || voces.length === 0) {
        setHablando(true);
        const milisegundos = Math.max(120, Math.round(520 / opciones.velocidad));
        temporizador.current = setInterval(() => {
          setIndice((anterior) => {
            const siguiente = anterior + 1;
            if (siguiente >= tokens.length) {
              if (temporizador.current) clearInterval(temporizador.current);
              temporizador.current = null;
              setHablando(false);
              callbackRef.current?.(-1);
              return -1;
            }
            callbackRef.current?.(siguiente);
            return siguiente;
          });
        }, milisegundos);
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
        setHablando(false);
        setIndice(-1);
        callbackRef.current?.(-1);
      };
      utterance.onend = finalizar;
      utterance.onerror = finalizar;
      setHablando(true);
      window.speechSynthesis.speak(utterance);
    },
    [detener, soportado, voces],
  );

  const pausar = useCallback(() => {
    if (soportado && window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
    }
  }, [soportado]);

  const reanudar = useCallback(() => {
    if (soportado && window.speechSynthesis.paused) window.speechSynthesis.resume();
  }, [soportado]);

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
