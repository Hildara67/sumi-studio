import { Link } from 'react-router-dom';

const pasos = [
  ['1. Crea tu cuenta', 'Regístrate con tu correo y contraseña. Tu contraseña se guarda hasheada, nunca en texto plano.'],
  ['2. Escribe un texto', 'En “Mis textos” crea un documento con título, contenido e idioma.'],
  ['3. Ajusta la voz', 'Elige velocidad, tono, volumen y voz. Guarda tus preferencias para no repetirlo.'],
  ['4. Elige un módulo', 'Dictado para escuchar, Memorizar para ver palabras clave u Práctica para escribir lo que oyes.'],
];

export function Ayuda() {
  return (
    <div>
      <p className="etiqueta">Guía de uso</p>
      <h1 className="titulo">Cómo usar Sumi Studio</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {pasos.map(([titulo, texto], indice) => (
          <article key={titulo} className={indice % 2 === 0 ? 'tarjeta-lavanda' : 'tarjeta-cerezo'}>
            <h2 className="font-bold text-lavanda-600">{titulo}</h2>
            <p className="mt-2 text-sm text-tinta/75">{texto}</p>
          </article>
        ))}
      </div>

      <section className="tarjeta-cerezo mt-8">
        <h2 className="text-xl font-bold text-lavanda-600">Voces y compatibilidad</h2>
        <p className="mt-2 text-sm text-tinta/75">
          Sumi Studio usa las voces instaladas en tu navegador. Funciona mejor en Chrome. Si el equipo no tiene voces, la herramienta lo avisa y mantiene el resaltado palabra por palabra con tiempos estimados (modo sin voz). En Linux con Chrome puede aparecer una voz sintética tipo espeak; es normal.
        </p>
      </section>

      <section className="tarjeta-lavanda mt-4">
        <h2 className="text-xl font-bold text-lavanda-600">Preguntas frecuentes</h2>
        <dl className="mt-3 space-y-3 text-sm">
          <div>
            <dt className="font-bold text-cerezo-500">¿Puedo exportar audio?</dt>
            <dd className="text-tinta/75">No. La síntesis de voz del navegador no permite descargar archivos de audio.</dd>
          </div>
          <div>
            <dt className="font-bold text-cerezo-500">¿Mis textos se comparten?</dt>
            <dd className="text-tinta/75">No. Cada documento pertenece a tu cuenta y solo tú puedes verlo.</dd>
          </div>
          <div>
            <dt className="font-bold text-cerezo-500">¿Necesito instalar algo?</dt>
            <dd className="text-tinta/75">No. Es una web: abre el enlace en tu navegador. Para desarrollar, consulta el README.</dd>
          </div>
        </dl>
        <Link to="/metodos" className="enlace mt-4 inline-block text-sm">Ver métodos de estudio →</Link>
      </section>
    </div>
  );
}
