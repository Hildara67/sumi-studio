import { Link } from 'react-router-dom';

const beneficios = [
  ['🎧 Escucha a tu ritmo', 'Ajusta velocidad, tono y volumen hasta encontrar tu punto ideal.'],
  ['🌸 Sigue cada palabra', 'El texto se resalta mientras se lee para que no pierdas el hilo.'],
  ['📝 Aprende haciendo', 'Guarda tus textos, memorízalos y practica escribiendo lo que oyes.'],
];

const pasos = [
  ['Escribe o pega tu texto', 'Trae tus apuntes, un párrafo en otro idioma o un poema.'],
  ['Ajusta la voz', 'Elige idioma, velocidad, tono y volumen.'],
  ['Escucha y repite', 'Observa el resaltado y practica las palabras clave.'],
];

export function Home() {
  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-[2.5rem] border border-cerezo-200/70 bg-gradient-to-br from-white/95 via-cerezo-50/80 to-lavanda-100/80 px-6 py-16 text-center shadow-cute backdrop-blur-sm sm:px-10 sm:py-20">
        <div className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rounded-full bg-cerezo-200/40 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-10 right-0 h-40 w-40 rounded-full bg-lavanda-200/40 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute right-8 top-8 hidden text-5xl opacity-60 sm:block" aria-hidden="true">🌸</div>
        <div className="pointer-events-none absolute bottom-8 left-8 hidden text-4xl opacity-50 sm:block" aria-hidden="true">✨</div>

        <span className="kawaii-badge mx-auto mb-5">
          <span aria-hidden="true">✿</span> tu rinconcito de estudio
        </span>

        <h1 className="mx-auto max-w-3xl font-display text-4xl tracking-tight text-lavanda-700 sm:text-5xl lg:text-6xl">
          Aprende a memorizar <span className="text-cerezo-500">escuchando</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-tinta/75">
          Sumi Studio convierte tus textos en dictados personalizados con resaltado palabra por palabra, para que estudies con la voz a tu ritmo desde cualquier navegador.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/registro" className="btn-primary">🌷 Empezar a dictar</Link>
          <Link to="/metodos" className="btn-secundario">Ver métodos de estudio</Link>
        </div>
        <p className="mt-6 text-sm font-bold text-lavanda-400">小さな一歩、毎日。 <span className="font-sans font-medium text-tinta/50">— Un pequeño paso cada día.</span></p>
      </section>

      <section>
        <div className="text-center">
          <p className="etiqueta mx-auto">Por qué te va a gustar</p>
          <h2 className="titulo mt-3">Beneficios</h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {beneficios.map(([titulo, texto], indice) => (
            <article key={titulo} className={indice % 2 === 0 ? 'tarjeta-lavanda' : 'tarjeta-cerezo'}>
              <h3 className="font-display text-lg text-lavanda-700">{titulo}</h3>
              <p className="mt-3 text-sm leading-relaxed text-tinta/75">{texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <div className="text-center">
          <p className="etiqueta mx-auto">Muy fácil</p>
          <h2 className="titulo mt-3">Cómo funciona</h2>
        </div>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {pasos.map(([titulo, texto], indice) => (
            <li key={titulo} className={indice % 2 === 0 ? 'tarjeta-cerezo' : 'tarjeta-lavanda'}>
              <span className="mb-4 inline-grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cerezo-300 to-lavanda-300 text-lg font-extrabold text-white shadow-cute">
                {indice + 1}
              </span>
              <h3 className="font-display text-lg text-lavanda-700">{titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-tinta/75">{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative overflow-hidden rounded-[2.5rem] border border-lavanda-300/40 bg-gradient-to-br from-lavanda-600 via-lavanda-500 to-cerezo-500 px-6 py-14 text-center text-white shadow-cute">
        <div className="pointer-events-none absolute -top-6 right-10 text-6xl opacity-20" aria-hidden="true">🌸</div>
        <div className="pointer-events-none absolute -bottom-4 left-8 text-5xl opacity-20" aria-hidden="true">✿</div>
        <h2 className="font-display text-3xl sm:text-4xl">¿Listo para estudiar escuchando?</h2>
        <p className="mt-3 text-lavanda-100">Crea tu cuenta y guarda tu primer texto hoy.</p>
        <Link to="/registro" className="btn mt-7 bg-white text-lavanda-700 shadow-lg hover:bg-cerezo-50">Crear cuenta gratis</Link>
      </section>
    </div>
  );
}
