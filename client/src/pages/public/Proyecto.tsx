import { Link } from 'react-router-dom';

export function Proyecto() {
  return (
    <div className="space-y-10">
      <div>
        <p className="etiqueta">Ruta A · rescate y escalabilidad</p>
        <h1 className="titulo">El proyecto: de página informativa a herramienta</h1>
        <p className="mt-3 max-w-3xl text-tinta/75">
          Sumi Studio comenzó como una página informativa personal (v0.1) sobre métodos de estudio y recursos gratuitos. En este proyecto integrador se rescató esa versión y se escaló a un MVP con cuentas, base de datos y tres módulos de práctica.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="tarjeta-lavanda">
          <h2 className="font-bold text-lavanda-600">v0.1 · Versión inicial</h2>
          <p className="mt-2 text-sm text-tinta/75">
            Página estática con hero, beneficios, cómo funciona, seis métodos de estudio, recursos externos, sobre el proyecto y contacto. Sin cuentas ni base de datos.
          </p>
          <p className="mt-3 text-xs text-lavanda-500">Conservada en <code>legacy/</code> y en el primer commit del repositorio.</p>
        </article>
        <article className="tarjeta-cerezo">
          <h2 className="font-bold text-cerezo-500">v1.0 · MVP escalado</h2>
          <p className="mt-2 text-sm text-tinta/75">
            Autenticación, CRUD de documentos en PostgreSQL, preferencias guardadas, palabras clave y los módulos de dictado, memorización y práctica. Desplegado con HTTPS.
          </p>
          <p className="mt-3 text-xs text-lavanda-500">Misma identidad visual, ahora con lavanda y flor de cerezo.</p>
        </article>
      </section>

      <section className="tarjeta-lavanda">
        <h2 className="text-xl font-bold text-lavanda-600">Arquitectura</h2>
        <pre className="mt-4 overflow-x-auto rounded-xl bg-lavanda-50 p-4 text-sm text-tinta/80">{`Navegador (React + Vite)
        │  HTTPS / cookies httpOnly
        ▼
Express (API + archivos estáticos)
        │  SQL parametrizado
        ▼
PostgreSQL (usuarios, documentos, preferencias, palabras_clave)`}</pre>
        <Link to="/ayuda" className="enlace mt-4 inline-block text-sm">Cómo usar la herramienta →</Link>
      </section>
    </div>
  );
}
