import { Link } from 'react-router-dom';

const metodos = [
  {
    icono: '🌸',
    nombre: 'Repetición espaciada',
    descripcion:
      'Consiste en repasar la información en intervalos cada vez más largos en lugar de estudiarlo todo de una sola vez. El cerebro recuerda mejor cuando tiene que “recuperar” la información justo antes de olvidarla.',
    porQueFunciona:
      'Cada repaso en el momento adecuado refuerza la memoria a largo plazo y evita la curva del olvido.',
    enSumi:
      'En el módulo de Memorizar puedes usar las flashcards con repetición espaciada: si aciertas, la tarjeta vuelve más tarde; si fallas, vuelve antes.',
    consejo: 'Estudia en sesiones cortas durante varios días. 15 minutos hoy valen más que 2 horas la noche anterior.',
    ruta: '/memorizar',
    etiquetaRuta: 'Ir a Memorizar',
  },
  {
    icono: '🧠',
    nombre: 'Repaso activo',
    descripcion:
      'En lugar de releer pasivamente, intentas recordar la respuesta antes de verla. Este esfuerzo de recuperación hace que el aprendizaje sea mucho más profundo.',
    porQueFunciona:
      'Obliga a tu cerebro a buscar la información, lo que fortalece las conexiones de memoria mucho más que solo reconocerla.',
    enSumi:
      'Oculta palabras clave en Memorizar, completa los huecos en Dictado o responde el quiz en Práctica. En todos los casos intentas recordar antes de comprobar.',
    consejo: 'Si te equivocas, no pasa nada: el error también enseña. Lo importante es intentar recordar primero.',
    ruta: '/memorizar',
    etiquetaRuta: 'Ir a Memorizar',
  },
  {
    icono: '🎧',
    nombre: 'Shadowing',
    descripcion:
      'Es una técnica muy usada para idiomas: escuchas una frase y la repites en voz alta casi al mismo tiempo, imitando ritmo, entonación y pronunciación.',
    porQueFunciona:
      'Conecta la escucha con la producción oral. Ayuda a mejorar pronunciación, fluidez y memoria auditiva.',
    enSumi:
      'Usa el módulo de Dictado para escuchar el texto con la voz que prefieras. Repite cada frase en voz alta mientras el resaltado te guía. Puedes bajar la velocidad si lo necesitas.',
    consejo: 'Empieza lento. Primero entiende el ritmo, luego intenta imitarlo con naturalidad.',
    ruta: '/app',
    etiquetaRuta: 'Ir a Dictado',
  },
  {
    icono: '📖',
    nombre: 'Lectura en voz alta',
    descripcion:
      'Leer un texto en voz alta, o escucharlo mientras lo sigues con la vista, activa más sentidos al mismo tiempo. Eso hace que el contenido sea más fácil de recordar.',
    porQueFunciona:
      'Combina estímulos visuales y auditivos, lo que crea más “pistas” para recuperar la información después.',
    enSumi:
      'En Dictado, el texto se resalta palabra por palabra mientras se reproduce. Puedes ajustar velocidad, tono, volumen e idioma para que la lectura se adapte a ti.',
    consejo: 'Si el texto es difícil, reduce la velocidad y escucha el mismo fragmento dos o tres veces.',
    ruta: '/app',
    etiquetaRuta: 'Ir a Dictado',
  },
  {
    icono: '💡',
    nombre: 'Método Feynman',
    descripcion:
      'La idea es simple: si puedes explicar algo con palabras sencillas, es que realmente lo entiendes. Si te trabas, ahí hay algo que necesitas repasar.',
    porQueFunciona:
      'Te obliga a transformar la información en tu propio lenguaje, revelando huecos en tu comprensión.',
    enSumi:
      'Después de escuchar o leer un texto, usa Práctica para escribir lo que recuerdas, o conversa con el asistente sobre el PDF para explicar ideas con tus propias palabras.',
    consejo: 'Intenta explicarlo como si se lo contaras a alguien que no conoce el tema. Si usas palabras muy técnicas, simplifica.',
    ruta: '/practica',
    etiquetaRuta: 'Ir a Práctica',
  },
  {
    icono: '🍅',
    nombre: 'Pomodoro',
    descripcion:
      'Divide el estudio en bloques cortos y enfocados, normalmente 25 minutos, seguidos de una pausa breve. Después de varios bloques, tomas una pausa más larga.',
    porQueFunciona:
      'Reduce la fatiga mental, mejora la concentración y hace que empezar a estudiar se sienta más fácil.',
    enSumi:
      'Puedes organizar tus sesiones alternando módulos: un bloque en Dictado, otro en Memorizar y otro en Práctica. Así cambias de actividad sin perder el foco.',
    consejo: 'Durante el bloque, evita distracciones. En la pausa, levántate, toma agua o estira un poco.',
    ruta: '/app',
    etiquetaRuta: 'Empezar en Dictado',
  },
];

export function Metodos() {
  return (
    <div className="space-y-10">
      <div className="panel-cute">
        <p className="etiqueta">Métodos de estudio</p>
        <h1 className="titulo mt-3">Técnicas que hacen que estudiar se sienta más fácil</h1>
        <p className="mt-4 max-w-3xl text-tinta/75 leading-relaxed">
          Estas seis técnicas son la base de Sumi Studio. No son trucos mágicos: son formas sencillas y probadas de
          estudiar mejor. Aquí te explicamos en qué consiste cada una, por qué funciona y cómo puedes aplicarla dentro
          de la app.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="kawaii-badge">🌸 Aprende a tu ritmo</span>
          <span className="kawaii-badge">✨ Pasos pequeños</span>
          <span className="kawaii-badge">📚 Estudio activo</span>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {metodos.map((metodo, indice) => (
          <article key={metodo.nombre} className={`${indice % 2 === 0 ? 'tarjeta-lavanda' : 'tarjeta-cerezo'} flex flex-col`}>
            <div className="flex items-start gap-3">
              <span className="inline-grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/80 text-2xl shadow-sm" aria-hidden="true">
                {metodo.icono}
              </span>
              <div>
                <h2 className="font-display text-xl text-lavanda-700">{metodo.nombre}</h2>
                <p className="mt-1 text-sm leading-relaxed text-tinta/75">{metodo.descripcion}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-2xl bg-white/70 px-4 py-3">
                <p className="font-bold text-lavanda-600">Por qué funciona</p>
                <p className="mt-1 text-tinta/75">{metodo.porQueFunciona}</p>
              </div>
              <div className="rounded-2xl bg-cerezo-50/70 px-4 py-3">
                <p className="font-bold text-cerezo-500">Cómo usarlo en Sumi Studio</p>
                <p className="mt-1 text-tinta/75">{metodo.enSumi}</p>
              </div>
              <div className="rounded-2xl bg-lavanda-50/70 px-4 py-3">
                <p className="font-bold text-lavanda-600">Consejo cute</p>
                <p className="mt-1 text-tinta/75">{metodo.consejo}</p>
              </div>
            </div>

            <Link to={metodo.ruta} className="btn-secundario mt-5 self-start !px-4 !py-2 !text-sm">
              {metodo.etiquetaRuta} →
            </Link>
          </article>
        ))}
      </div>

      <section className="tarjeta-cerezo">
        <h2 className="font-display text-2xl text-lavanda-700">¿Por dónde empiezo?</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-tinta/75">
          Si no sabes qué método elegir, empieza simple: usa <strong>Lectura en voz alta</strong> en Dictado, luego
          marca palabras clave con <strong>Repaso activo</strong> en Memorizar y termina con una ronda de{' '}
          <strong>Práctica</strong>. Con eso ya estás combinando escuchar, ver, recordar y escribir.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/app" className="btn-primary !px-4 !py-2 !text-sm">Empezar con Dictado</Link>
          <Link to="/memorizar" className="btn-secundario !px-4 !py-2 !text-sm">Ir a Memorizar</Link>
          <Link to="/practica" className="btn-secundario !px-4 !py-2 !text-sm">Ir a Práctica</Link>
        </div>
      </section>
    </div>
  );
}
