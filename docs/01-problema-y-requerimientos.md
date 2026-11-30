# Análisis y requerimientos

## 1. Definición del problema

Muchas personas memorizan mejor cuando **escuchan** un texto mientras lo **ven**. Sin embargo, dependen de otra persona que les dicte o de herramientas que no permiten ajustar la voz ni guardar el material. La página informativa original de Sumi Studio ofrecía consejos, pero no práctica: no había cuentas, persistencia ni síntesis de voz.

**Necesidad:** convertir esa página informativa en una herramienta web donde cualquier estudiante pueda pegar un texto, escucharlo con la voz que prefiera, verlo resaltado y practicar su escritura, con sus datos guardados y accesibles desde cualquier navegador.

**Beneficiarios:** estudiantes que memorizan textos (idiomas, exámenes, oratoria) y el dueño del proyecto, que necesita escalar su página informativa a un producto con usuarios y datos.

## 2. User Personas

### Persona 1 — Ana, estudiante (usuario final)
- Edad: 21 años. Estudia inglés y prepara exámenes.
- Objetivo: memorizar párrafos y vocabulario escuchándolos a distintas velocidades.
- Dificultad: no tiene quién le dicte; cuando lee en voz alta pierde el ritmo.
- Qué espera de Sumi Studio: ajustar velocidad/tono, ver resaltada la palabra hablada y guardar sus textos.

### Persona 2 — Carlos, dueño de Sumi Studio (administrador del proyecto)
- Perfil: estudiante de ingeniería, autor de la página informativa v0.1.
- Objetivo: convertir esa página en un producto escalable con cuentas y base de datos.
- Dificultad: la página estática no guarda información ni permite medir el uso.
- Qué espera: arquitectura MVC, seguridad básica y despliegue accesible en red.

## 3. Historias de usuario (10)

| # | Historia | Criterios de aceptación |
|---|---|---|
| 1 | Como visitante, quiero registrarme para tener mi espacio de estudio. | Correo único validado; contraseña ≥ 8 caracteres hasheada con bcrypt; mensaje claro si el correo ya existe; cookie de sesión segura al crear la cuenta. |
| 2 | Como usuario, quiero iniciar y cerrar sesión. | Credenciales válidas devuelven cookie `httpOnly`; credenciales inválidas responden 401; el logout elimina la cookie. |
| 3 | Como usuario, quiero crear un texto con título, contenido e idioma. | Título de 1–80 caracteres; contenido de 1–20 000; idioma con formato `xx` o `xx-XX`; el texto aparece en el listado. |
| 4 | Como usuario, quiero listar y buscar mis textos. | Listado paginado ordenado por `updated_at`; búsqueda por título; estado vacío amigable. |
| 5 | Como usuario, quiero editar un texto. | Solo el dueño puede modificarlo; se actualiza `updated_at`; un id ajeno o inexistente responde 404. |
| 6 | Como usuario, quiero eliminar un texto. | Confirmación previa; solo el dueño; el registro desaparece del listado y sus palabras clave se borran por cascada. |
| 7 | Como usuario, quiero dictar mi texto con controles de voz. | Reproducir, pausar, reanudar y detener; velocidad 0.5–2; tono 0–2; volumen 0–1; selección de voz del dispositivo. |
| 8 | Como usuario, quiero ver el texto resaltado palabra por palabra. | La palabra activa cambia durante la reproducción; si no hay voces, el resaltado usa tiempos estimados (modo sin voz). |
| 9 | Como usuario, quiero marcar palabras clave y ocultarlas para memorizar. | Detección automática por stopwords; marcado manual por clic; ocultar/revelar; guardado en la tabla `palabras_clave`. |
| 10 | Como usuario, quiero practicar escribiendo lo que oigo. | Modo guiado: la voz dice una palabra, el usuario la escribe, se normaliza mayúsculas/tildes/puntuación, se muestra acierto o error y se avanza; puntaje final sin persistencia; opción de pantalla completa. |

Además, como requerimiento informativo: **consultar métodos de estudio y recursos gratuitos** desde `/metodos` y `/recursos`, sin necesidad de iniciar sesión.

## 4. Alcance del MVP

### Incluido
- Autenticación con contraseñas hasheadas y cookies seguras.
- CRUD de documentos con validación y manejo de errores.
- Preferencias de voz persistidas en base de datos.
- Tres módulos: dictado, memorización visual y práctica guiada.
- Palabras clave automáticas y manuales.
- Modo sin voz y diagnóstico de voces.
- Páginas públicas informativas: inicio, métodos, recursos, proyecto y ayuda.
- Diseño responsive con paleta lavanda / flor de cerezo.
- Despliegue con HTTPS y repositorio con README.

### Excluido
- Quiz con preguntas de comprensión.
- Shadowing con micrófono y reconocimiento de voz.
- Exportación de audio a MP3.
- Cursos propios, progreso de cursos o CMS.
- Roles administrativos, pagos y notificaciones.
- Historial de sesiones de estudio (el puntaje se muestra, no se guarda).
