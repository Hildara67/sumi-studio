import { useState } from 'react';
import { ControlesVoz } from '../../components/ControlesVoz';
import { DiagnosticoVoz } from '../../components/DiagnosticoVoz';
import { usePreferencias } from '../../hooks/usePreferencias';
import { useSpeech } from '../../lib/speech';

export function Preferencias() {
  const { preferencias, cargando, actualizar, guardar } = usePreferencias();
  const { voces, soportado, conVoz } = useSpeech();
  const [aviso, setAviso] = useState('');

  if (cargando) return <p className="text-lavanda-500">Cargando preferencias…</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="panel-cute">
        <p className="etiqueta">Configuración</p>
        <h1 className="titulo mt-3">Preferencias de voz</h1>
        <p className="mt-3 text-sm leading-relaxed text-tinta/75">
          Ajusta cómo quieres escuchar tus textos. Estos cambios se guardan en tu cuenta y te acompañan en cada sesión.
        </p>
      </div>

      <DiagnosticoVoz soportado={soportado} conVoz={conVoz} cantidad={voces.length} />

      <ControlesVoz preferencias={preferencias} voces={voces} onChange={actualizar} />

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="btn-primary"
          onClick={async () => {
            try {
              await guardar();
              setAviso('Preferencias guardadas correctamente.');
            } catch {
              setAviso('No se pudieron guardar las preferencias.');
            }
          }}
        >
          Guardar preferencias
        </button>
        {aviso && <span className="text-sm text-cerezo-500">{aviso}</span>}
      </div>
    </div>
  );
}
