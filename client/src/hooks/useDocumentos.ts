import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { Documento } from '../types';

export function useDocumentos() {
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [cargando, setCargando] = useState(true);

  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      const respuesta = await api.listarDocumentos('', 50);
      setDocumentos(respuesta.items);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  return { documentos, cargando, recargar };
}
