import { Link } from 'react-router-dom';
import { BotonesCompartir } from '../../components/BotonesCompartir';
import { CONTACTO, CREADORES } from '../../lib/contacto';

export function Contacto() {
  return (
    <div className="space-y-10">
      <div className="panel-cute">
        <p className="etiqueta">Contacto</p>
        <h1 className="titulo mt-3">Hablemos de Sumi Studio</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-tinta/75">
          Detrás de Sumi Studio hay un pequeño equipo que cree en estudiar con calma, con color y con herramientas que
          se sientan bonitas de usar. Si tienes una idea, encontraste un detalle o simplemente quieres saludar, aquí
          estamos. 🌸
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <a className="tarjeta-lavanda block" href={`mailto:${CONTACTO.email}`}>
          <p className="text-xs font-bold uppercase tracking-widest text-lavanda-500">Correo</p>
          <h2 className="mt-2 font-display text-xl text-lavanda-700">Escríbenos</h2>
          <p className="mt-2 break-all text-sm text-tinta/75">{CONTACTO.email}</p>
          <p className="mt-3 text-xs text-lavanda-500">Para dudas, sugerencias o colaboraciones.</p>
        </a>

        <a className="tarjeta-cerezo block" href={CONTACTO.github} target="_blank" rel="noreferrer">
          <p className="text-xs font-bold uppercase tracking-widest text-cerezo-500">Comunidad</p>
          <h2 className="mt-2 font-display text-xl text-lavanda-700">Nuestro espacio</h2>
          <p className="mt-2 text-sm text-tinta/75">Sigue las novedades, ideas y actualizaciones del proyecto.</p>
          <p className="mt-3 text-xs text-lavanda-500">github.com/sumistudio</p>
        </a>

        <a className="tarjeta-cerezo block" href={CONTACTO.incidencias} target="_blank" rel="noreferrer">
          <p className="text-xs font-bold uppercase tracking-widest text-cerezo-500">Soporte</p>
          <h2 className="mt-2 font-display text-xl text-lavanda-700">Reporta un detalle</h2>
          <p className="mt-2 text-sm text-tinta/75">Si algo no funciona como debería, cuéntanos y lo revisamos.</p>
          <p className="mt-3 text-xs text-lavanda-500">Abrir incidencia en GitHub</p>
        </a>
      </section>

      <section className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <article className="tarjeta-lavanda">
          <p className="etiqueta">Los creadores</p>
          <h2 className="mt-3 font-display text-2xl text-lavanda-700">{CREADORES.nombre}</h2>
          <p className="mt-3 text-sm leading-relaxed text-tinta/75">{CREADORES.descripcion}</p>
          <ul className="mt-4 space-y-2">
            {CREADORES.integrantes.map((persona) => (
              <li key={persona} className="rounded-2xl bg-white/70 px-4 py-2 text-sm text-tinta/75">
                <span aria-hidden="true" className="mr-2 text-cerezo-400">✿</span>
                {persona}
              </li>
            ))}
          </ul>
        </article>

        <article className="tarjeta-cerezo">
          <p className="etiqueta">Datos del estudio</p>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="font-bold text-lavanda-700">Correo</dt>
              <dd className="text-tinta/75">{CONTACTO.email}</dd>
            </div>
            <div>
              <dt className="font-bold text-lavanda-700">Ubicación</dt>
              <dd className="text-tinta/75">{CREADORES.ubicacion}</dd>
            </div>
            <div>
              <dt className="font-bold text-lavanda-700">Horario</dt>
              <dd className="text-tinta/75">{CREADORES.horario}</dd>
            </div>
          </dl>
        </article>
      </section>

      <section className="tarjeta-lavanda">
        <h2 className="font-display text-2xl text-lavanda-700">Sobre el proyecto</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-tinta/75">
          Sumi Studio nació como una página informativa y creció hasta convertirse en una herramienta de estudio con
          dictado, memorización visual, práctica de escritura, quizzes, tarjetas con repetición espaciada y un
          asistente de PDF.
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
        <h2 className="font-display text-2xl text-lavanda-700">Comparte Sumi Studio</h2>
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
