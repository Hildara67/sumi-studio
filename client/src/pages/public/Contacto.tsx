import { Link } from 'react-router-dom';
import { BotonesCompartir } from '../../components/BotonesCompartir';
import { CONTACTO } from '../../lib/contacto';

export function Contacto() {
  return (
    <div className="space-y-10">
      <div className="panel-cute">
        <p className="etiqueta">Contacto</p>
        <h1 className="titulo mt-3">Hablemos de Sumi Studio</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-tinta/75">
          ¿Tienes una sugerencia, encontraste un error o quieres comentar el proyecto? Estos son los canales directos.
          No hay formularios ni bases de datos de contacto: solo enlaces para escribir o abrir una incidencia. 🌸
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <a className="tarjeta-lavanda block" href={`mailto:${CONTACTO.email}`}>
          <p className="text-xs font-bold uppercase tracking-widest text-lavanda-500">Correo</p>
          <h2 className="mt-2 font-bold text-lavanda-700">Escríbeme</h2>
          <p className="mt-2 break-all text-sm text-tinta/75">{CONTACTO.email}</p>
          <p className="mt-3 text-xs text-lavanda-500">Para dudas, sugerencias o propuestas.</p>
        </a>

        <a className="tarjeta-cerezo block" href={CONTACTO.github} target="_blank" rel="noreferrer">
          <p className="text-xs font-bold uppercase tracking-widest text-cerezo-500">GitHub</p>
          <h2 className="mt-2 font-bold text-lavanda-700">Perfil del autor</h2>
          <p className="mt-2 text-sm text-tinta/75">Repositorios, código y evolución del proyecto.</p>
          <p className="mt-3 text-xs text-lavanda-500">github.com/Hildara67</p>
        </a>

        <a className="tarjeta-cerezo block" href={CONTACTO.incidencias} target="_blank" rel="noreferrer">
          <p className="text-xs font-bold uppercase tracking-widest text-cerezo-500">Incidencias</p>
          <h2 className="mt-2 font-bold text-lavanda-700">Abre un issue</h2>
          <p className="mt-2 text-sm text-tinta/75">La vía más rápida para reportar fallos o pedir mejoras.</p>
          <p className="mt-3 text-xs text-lavanda-500">Repositorio público en GitHub</p>
        </a>
      </section>

      <section className="tarjeta-lavanda">
        <h2 className="text-xl font-bold text-lavanda-600">Sobre el proyecto</h2>
        <p className="mt-2 max-w-3xl text-sm text-tinta/75">
          Sumi Studio nació como una página informativa personal y hoy es una herramienta de estudio con dictado,
          memorización visual, práctica de escritura, quizzes, tarjetas con repetición espaciada y un asistente de PDF.
          Puedes consultar el recorrido completo en la página del proyecto.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link to="/proyecto" className="enlace">Ver el proyecto</Link>
          <Link to="/ayuda" className="enlace">Guía de uso</Link>
          <a href={CONTACTO.repositorio} target="_blank" rel="noreferrer" className="enlace">
            Repositorio
          </a>
        </div>
      </section>

      <section className="tarjeta">
        <h2 className="text-xl font-bold text-lavanda-600">Comparte Sumi Studio</h2>
        <p className="mt-2 text-sm text-tinta/70">
          Si la herramienta te resulta útil, compártela con alguien que esté preparando un examen. Sin registro para
          ver el enlace y sin conexiones con redes sociales.
        </p>
        <div className="mt-4">
          <BotonesCompartir />
        </div>
      </section>
    </div>
  );
}
