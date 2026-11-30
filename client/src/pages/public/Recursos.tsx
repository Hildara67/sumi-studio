interface Recurso {
  nombre: string;
  url: string;
  descripcion: string;
}

const categorias: { titulo: string; recursos: Recurso[] }[] = [
  {
    titulo: 'Idiomas',
    recursos: [
      { nombre: 'BBC Learning English', url: 'https://www.bbc.co.uk/learningenglish', descripcion: 'Lecciones y audio en inglés.' },
      { nombre: 'Duolingo', url: 'https://www.duolingo.com', descripcion: 'Práctica diaria de vocabulario.' },
      { nombre: 'Memrise', url: 'https://www.memrise.com', descripcion: 'Aprendizaje con repeticiones.' },
    ],
  },
  {
    titulo: 'Cursos gratuitos',
    recursos: [
      { nombre: 'Khan Academy', url: 'https://www.khanacademy.org', descripcion: 'Cursos de matemáticas, ciencias y más.' },
      { nombre: 'Coursera', url: 'https://www.coursera.org/audit', descripcion: 'Auditoría gratuita de cursos universitarios.' },
      { nombre: 'edX', url: 'https://www.edx.org', descripcion: 'Cursos de universidades de todo el mundo.' },
      { nombre: 'UNED', url: 'https://www.uned.es', descripcion: 'Recursos abiertos de educación superior.' },
    ],
  },
  {
    titulo: 'Lectura',
    recursos: [
      { nombre: 'Project Gutenberg', url: 'https://www.gutenberg.org', descripcion: 'Libros de dominio público.' },
      { nombre: 'Wikisource', url: 'https://es.wikisource.org', descripcion: 'Textos libres en varios idiomas.' },
      { nombre: 'OpenStax', url: 'https://openstax.org', descripcion: 'Libros de texto abiertos.' },
    ],
  },
  {
    titulo: 'Herramientas',
    recursos: [
      { nombre: 'Anki', url: 'https://apps.ankiweb.net', descripcion: 'Tarjetas con repetición espaciada.' },
      { nombre: 'Forvo', url: 'https://forvo.com', descripcion: 'Pronunciación por hablantes nativos.' },
      { nombre: 'Obsidian', url: 'https://obsidian.md', descripcion: 'Notas conectadas para tus apuntes.' },
    ],
  },
];

export function Recursos() {
  return (
    <div>
      <p className="etiqueta">Aprende más</p>
      <h1 className="titulo">Recursos gratuitos</h1>
      <p className="mt-3 max-w-2xl text-tinta/75">
        Enlaces externos seleccionados para complementar tu práctica. Sumi Studio no aloja cursos ni registra tu progreso en estos sitios.
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {categorias.map((categoria, indice) => (
          <section key={categoria.titulo} className={indice % 2 === 0 ? 'tarjeta-lavanda' : 'tarjeta-cerezo'}>
            <h2 className="text-lg font-bold text-lavanda-600">{categoria.titulo}</h2>
            <ul className="mt-3 space-y-3">
              {categoria.recursos.map((recurso) => (
                <li key={recurso.nombre}>
                  <a
                    href={recurso.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="enlace"
                  >
                    {recurso.nombre} ↗
                  </a>
                  <p className="text-sm text-tinta/70">{recurso.descripcion}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
