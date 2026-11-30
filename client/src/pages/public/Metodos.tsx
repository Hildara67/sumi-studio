import { Link } from 'react-router-dom';

const metodos = [
  {
    nombre: 'Repetición espaciada',
    descripcion: 'Repasa el contenido en intervalos cada vez más largos para fijarlo en la memoria.',
    aplicacion: 'Vuelve a abrir tus textos guardados en días distintos.',
    ruta: '/memorizar',
  },
  {
    nombre: 'Repaso activo',
    descripcion: 'Intenta recordar sin mirar la respuesta antes de comprobarla.',
    aplicacion: 'Oculta las palabras clave y revélalas al hacer clic.',
    ruta: '/memorizar',
  },
  {
    nombre: 'Shadowing',
    descripcion: 'Escucha una frase y repítela en voz alta imitando ritmo y pronunciación.',
    aplicacion: 'Usa el dictado y repite cada frase en voz alta.',
    ruta: '/app',
  },
  {
    nombre: 'Lectura en voz alta',
    descripcion: 'Leer en voz alta mejora la retención y el sentido del ritmo del texto.',
    aplicacion: 'Ajusta la velocidad del dictado hasta que te resulte cómodo.',
    ruta: '/app',
  },
  {
    nombre: 'Método Feynman',
    descripcion: 'Explica lo aprendido con palabras sencillas, como si se lo enseñaras a alguien más.',
    aplicacion: 'Escribe con tus propias palabras lo que acabas de escuchar.',
    ruta: '/practica',
  },
  {
    nombre: 'Pomodoro',
    descripcion: 'Estudia en bloques cortos de 25 minutos con pausas breves entre ellos.',
    aplicacion: 'Alterna entre dictado, memorización y práctica en sesiones cortas.',
    ruta: '/app',
  },
];

export function Metodos() {
  return (
    <div>
      <p className="etiqueta">Información</p>
      <h1 className="titulo">Métodos de estudio</h1>
      <p className="mt-3 max-w-2xl text-tinta/75">
        Estas seis técnicas son la base de Sumi Studio. Cada una tiene un módulo de la herramienta pensado para aplicarla.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {metodos.map((metodo, indice) => (
          <article key={metodo.nombre} className={`${indice % 2 === 0 ? 'tarjeta-lavanda' : 'tarjeta-cerezo'} flex flex-col`}>
            <h2 className="text-lg font-bold text-lavanda-600">{metodo.nombre}</h2>
            <p className="mt-2 text-sm text-tinta/75">{metodo.descripcion}</p>
            <p className="mt-3 text-sm font-medium text-cerezo-500">En Sumi Studio: {metodo.aplicacion}</p>
            <Link to={metodo.ruta} className="enlace mt-auto pt-4 text-sm">Ir al módulo →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
