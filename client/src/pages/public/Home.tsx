import { Link } from 'react-router-dom';

const beneficios = [
  ['Escucha a tu ritmo', 'Ajusta velocidad, tono y volumen hasta encontrar tu punto ideal.'],
  ['Sigue cada palabra', 'El texto se resalta mientras se lee para que no pierdas el hilo.'],
  ['Aprende haciendo', 'Guarda tus textos, memorízalos y practica escribiendo lo que oyes.'],
];

const pasos = [
  ['Escribe o pega tu texto', 'Trae tus apuntes, un párrafo en otro idioma o un poema.'],
  ['Ajusta la voz', 'Elige idioma, velocidad, tono y volumen.'],
  ['Escucha y repite', 'Observa el resaltado y practica las palabras clave.'],
];

export function Home() {
  return (
    <div className="space-y-16">
      <section className="rounded-3xl border border-cerezo-100 bg-gradient-to-br from-white/90 via-cerezo-50/80 to-lavanda-100/80 px-6 py-16 text-center shadow-suave backdrop-blur-sm">
        <p className="etiqueta">Proyecto integrador · Soluciones Web de Impacto Real</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-lavanda-700 sm:text-5xl">
          Aprende a memorizar <span className="text-cerezo-400">escuchando</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-tinta/80">
          Sumi Studio convierte tus textos en dictados personalizados con resaltado palabra por palabra, para que estudies con la voz a tu ritmo desde cualquier navegador.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/registro" className="btn-primary">Empezar a dictar</Link>
          <Link to="/metodos" className="btn-secundario">Ver métodos de estudio</Link>
        </div>
      </section>

      <section>
        <h2 className="titulo">Beneficios</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {beneficios.map(([titulo, texto], indice) => (
            <article key={titulo} className={indice % 2 === 0 ? 'tarjeta-lavanda' : 'tarjeta-cerezo'}>
              <h3 className="font-bold text-lavanda-600">{titulo}</h3>
              <p className="mt-2 text-sm text-tinta/75">{texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="titulo">Cómo funciona</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {pasos.map(([titulo, texto], indice) => (
            <li key={titulo} className={indice % 2 === 0 ? 'tarjeta-cerezo' : 'tarjeta-lavanda'}>
              <span className="mb-3 inline-grid h-9 w-9 place-items-center rounded-full bg-cerezo-300 font-bold text-white">{indice + 1}</span>
              <h3 className="font-bold text-lavanda-600">{titulo}</h3>
              <p className="mt-1 text-sm text-tinta/75">{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl border border-lavanda-500/40 bg-lavanda-600/90 px-6 py-12 text-center text-white shadow-suave backdrop-blur-sm">
        <h2 className="text-3xl font-bold">¿Listo para estudiar escuchando?</h2>
        <p className="mt-2 text-lavanda-100">Crea tu cuenta y guarda tu primer texto hoy.</p>
        <Link to="/registro" className="btn mt-6 bg-white text-lavanda-700 hover:bg-cerezo-100">Crear cuenta gratis</Link>
      </section>
    </div>
  );
}
