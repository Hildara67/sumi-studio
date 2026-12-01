import { useState } from 'react';
import { EscrituraGuiada } from '../../components/EscrituraGuiada';
import { QuizComprension } from '../../components/QuizComprension';

export function Practica() {
  const [vista, setVista] = useState<'escritura' | 'comprension'>('escritura');

  return (
    <div className="space-y-6">
      <div className="panel-cute">
        <p className="etiqueta">✦ Módulo 03</p>
        <h1 className="titulo mt-3">{vista === 'comprension' ? 'Práctica de comprensión' : 'Práctica de escritura'}</h1>
        <p className="mt-3 text-sm leading-relaxed text-tinta/75">
          {vista === 'comprension'
            ? 'Responde preguntas generadas a partir de tus textos para comprobar cuánto has entendido. Cada intento te ayuda a aprender.'
            : 'Transcribe el texto mientras lo escuchas. El audio avanza contigo palabra por palabra para ayudarte a memorizar.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={vista === 'escritura' ? 'btn-primary !py-2' : 'btn-secundario !py-2'}
          onClick={() => setVista('escritura')}
        >
          Escritura guiada
        </button>
        <button
          type="button"
          className={vista === 'comprension' ? 'btn-primary !py-2' : 'btn-secundario !py-2'}
          onClick={() => setVista('comprension')}
        >
          Quiz de comprensión
        </button>
      </div>

      {vista === 'comprension' ? <QuizComprension /> : <EscrituraGuiada />}
    </div>
  );
}
