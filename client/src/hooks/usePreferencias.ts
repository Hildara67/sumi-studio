import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Preferencias } from '../types';

export const PREFERENCIAS_INICIALES: Preferencias = {
  velocidad: 1,
  tono: 1,
  volumen: 1,
  voz: '',
  idioma: 'es',
  pausaPalabras: 0,
};

export function usePreferencias() {
  const [preferencias, setPreferencias] = useState<Preferencias>(PREFERENCIAS_INICIALES);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api
      .obtenerPreferencias()
      .then(({ preferencias: actuales }) => setPreferencias(actuales))
      .catch(() => setPreferencias(PREFERENCIAS_INICIALES))
      .finally(() => setCargando(false));
  }, []);

  const actualizar = useCallback((cambios: Partial<Preferencias>) => {
    setPreferencias((anterior) => ({ ...anterior, ...cambios }));
  }, []);

  const guardar = useCallback(async (valor?: Preferencias) => {
    const destino = valor ?? preferencias;
    await api.guardarPreferencias(destino);
    setPreferencias(destino);
  }, [preferencias]);

  return { preferencias, cargando, actualizar, guardar };
}
