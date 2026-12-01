import type { Preferencias } from '../types';

interface Props {
  preferencias: Preferencias;
  voces: SpeechSynthesisVoice[];
  onChange: (cambios: Partial<Preferencias>) => void;
}

export function ControlesVoz({ preferencias, voces, onChange }: Props) {
  const vocesFiltradas = voces.filter((voz) =>
    voz.lang.toLowerCase().startsWith(preferencias.idioma.slice(0, 2)),
  );
  const lista = vocesFiltradas.length ? vocesFiltradas : voces;

  return (
    <div className="tarjeta space-y-4">
      <h3 className="font-bold text-lavanda-700">Ajustes de voz</h3>

      <div className="space-y-2">
        <label className="block text-sm">
          <span className="flex justify-between font-semibold">
            Velocidad <span>{preferencias.velocidad.toFixed(1)}×</span>
          </span>
          <input
            className="rango mt-1"
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={preferencias.velocidad}
            onChange={(evento) => onChange({ velocidad: Number(evento.target.value) })}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-secundario !px-3 !py-1 text-xs"
            onClick={() => onChange({ velocidad: 0.7, pausaPalabras: 0.8 })}
          >
            Modo libreta
          </button>
          <button
            type="button"
            className="btn-secundario !px-3 !py-1 text-xs"
            onClick={() => onChange({ velocidad: 1, pausaPalabras: 0 })}
          >
            Normal
          </button>
        </div>
      </div>

      <label className="block text-sm">
        <span className="flex justify-between font-semibold">
          Pausa entre palabras <span>{preferencias.pausaPalabras.toFixed(1)}s</span>
        </span>
        <input
          className="rango mt-1"
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={preferencias.pausaPalabras}
          onChange={(evento) => onChange({ pausaPalabras: Number(evento.target.value) })}
        />
        <span className="mt-1 block text-xs text-tinta/55">Útil para dictado en libreta: da tiempo para escribir.</span>
      </label>

      <label className="block text-sm">
        <span className="flex justify-between font-semibold">
          Tono <span>{preferencias.tono.toFixed(1)}</span>
        </span>
        <input
          className="rango mt-1"
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={preferencias.tono}
          onChange={(evento) => onChange({ tono: Number(evento.target.value) })}
        />
      </label>

      <label className="block text-sm">
        <span className="flex justify-between font-semibold">
          Volumen <span>{Math.round(preferencias.volumen * 100)}%</span>
        </span>
        <input
          className="rango mt-1"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={preferencias.volumen}
          onChange={(evento) => onChange({ volumen: Number(evento.target.value) })}
        />
      </label>

      <label className="block text-sm">
        <span className="font-semibold">Voz</span>
        <select
          className="input mt-1"
          value={preferencias.voz}
          onChange={(evento) => onChange({ voz: evento.target.value })}
        >
          <option value="">Voz predeterminada del navegador</option>
          {lista.map((voz) => (
            <option key={voz.voiceURI} value={voz.voiceURI}>
              {voz.name} · {voz.lang}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
