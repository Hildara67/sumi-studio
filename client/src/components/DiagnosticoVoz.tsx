interface Props {
  soportado: boolean;
  conVoz: boolean;
  cantidad: number;
}

export function DiagnosticoVoz({ soportado, conVoz, cantidad }: Props) {
  if (!soportado) {
    return (
      <div className="rounded-xl border border-cerezo-200 bg-cerezo-50 px-4 py-3 text-sm text-cerezo-600">
        Tu navegador no soporta síntesis de voz. Se activa el <strong>modo sin voz</strong>: el resaltado funciona con tiempos estimados.
      </div>
    );
  }
  if (!conVoz) {
    return (
      <div className="rounded-xl border border-cerezo-200 bg-cerezo-50 px-4 py-3 text-sm text-cerezo-600">
        No hay voces instaladas en este equipo. Se activa el <strong>modo sin voz</strong>. Prueba con Chrome o instala voces en tu sistema para escuchar el dictado.
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-lavanda-100 bg-lavanda-50 px-4 py-3 text-sm text-lavanda-600">
      ✓ {cantidad} {cantidad === 1 ? 'voz disponible' : 'voces disponibles'} en este navegador.
    </div>
  );
}
