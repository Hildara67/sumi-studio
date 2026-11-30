# Guion de presentación (15–20 minutos)

## 1. Pitch — 3 min

> «Buenos días. Presentamos **Sumi Studio**, una aplicación web para estudiar escuchando. El problema que atendemos es sencillo: quien memoriza un texto necesita oírlo en voz alta y seguirlo visualmente, pero normalmente depende de otra persona que se lo dicte o de herramientas que no dejan ajustar la voz ni guardar el material.
>
> Sumi Studio nació como una página informativa personal con métodos de estudio y recursos gratuitos. En este proyecto la rescatamos y la convertimos en un MVP con cuentas, base de datos y tres módulos: dictado, memorización visual y práctica de escritura. El resultado es una herramienta que funciona en cualquier navegador, con datos persistentes y desplegada con HTTPS.»

Mostrar en pantalla: `/` y luego `/proyecto` (donde se ve la evolución v0.1 → v1.0).

## 2. Requerimientos y diseño — 3 min

- Contexto y problema: 30 s.
- User Personas: Ana (estudiante) y Carlos (dueño del proyecto): 40 s.
- Historias de usuario: mencionar que son 10, con criterios de aceptación realistas: 40 s.
- Alcance: qué entra y qué queda fuera (quiz, micrófono, exportar audio, cursos): 40 s.
- Prototipo/recorrido de páginas: inicio, métodos, recursos, auth, app, memorizar, práctica: 30 s.

## 3. Arquitectura y stack — 4 min

- Justificación: React/Vite/TS/Tailwind, Express/tsx, PostgreSQL/Neon: 1 min.
- Diagrama de arquitectura y mismo origen (API + estáticos): 1 min.
- Diagrama ER: usuarios, documentos, preferencias, palabras_clave: 1 min.
- Optimización SQL (índices, paginación, prepared statements) y seguridad (bcrypt, cookies, Zod, CSP): 1 min.

## 4. Demostración en vivo — 5 min

Guion sugerido (usar la cuenta demo `demo@sumi-studio.local` / `demo1234`):

1. Abrir la URL pública y mostrar `/`.
2. Entrar a `/metodos` y `/recursos` (se observa que la información de la v0.1 se conservó).
3. Hacer login. Mostrar cookie `httpOnly` en DevTools si se quiere reforzar seguridad.
4. `/documentos`: crear un texto nuevo con título e idioma; editarlo; buscarlo; paginar.
5. `/app`: seleccionar el texto, reproducir, pausar, reanudar, detener; cambiar velocidad y tono; resaltado palabra por palabra.
6. `/memorizar`: palabras clave automáticas y manuales; ocultar/revelar; pantalla completa.
7. `/practica`: escribir la palabra que dicta la voz; ver acierto/error; puntaje final.
8. `/preferencias`: guardar ajustes y recargar la página para demostrar persistencia en BD.
9. Cerrar sesión.

Si no hay voz en el equipo, mostrar el aviso y el modo sin voz: el resaltado sigue funcionando.

## 5. Retos y conclusiones — 5 min

- **Lo más difícil:** sincronizar la voz con el resaltado, porque `onboundary` no se comporta igual en todos los navegadores. Solución: cálculo del índice del token por `charIndex` y fallback con temporizador (modo sin voz).
- **Segundo reto:** evitar CORS y proteger la sesión. Solución: Express sirve el frontend y la API en el mismo origen + cookie `httpOnly`/`SameSite`.
- **Tercer reto:** hacer que la información de la v0.1 no se perdiera al escalar. Solución: conservar `legacy/` y convertir sus secciones en `/metodos` y `/recursos`.
- **Seguridad aplicada:** contraseñas bcrypt, consultas parametrizadas, validación Zod, CSP con Helmet, rate limiting.
- **CMS explorados:** al revisar WordPress y Moodle aprendimos que separan el contenido de la presentación y gestionan roles y flujos de usuario. Aplicamos esa idea como separación cliente/servidor y modelo de datos, sin arrastrar la complejidad de un CMS al MVP.
- **Aprendizaje:** priorizar ingeniería y delimitación sobre cantidad de código; documentar decisiones y límites.

## 6. Banco de preguntas probables

| Pregunta | Respuesta sugerida |
|---|---|
| ¿Por qué PostgreSQL y no SQLite? | Porque necesitamos acceso concurrente, integridad referencial y un despliegue en la nube; SQLite es local y no satisface el criterio de accesibilidad en red. |
| ¿Cómo evitan SQL Injection? | Todas las consultas usan parámetros `$1…` con `pg`; ninguna entrada del usuario se concatena al SQL. |
| ¿Cómo evitan XSS? | React escapa el contenido; no usamos `innerHTML`; Helmet añade CSP que limita scripts y conexiones al mismo origen. |
| ¿Dónde se guarda la sesión? | En una cookie JWT `httpOnly`, `SameSite=Lax` y `Secure` en producción; no en `localStorage`. |
| ¿Qué pasa si dos usuarios tienen el mismo correo? | El índice único en `email` lanza 23505 y el middleware responde 409; además se valida antes de insertar. |
| ¿Cómo se sincroniza el resaltado? | Con `SpeechSynthesisUtterance.onboundary`, buscamos el token cuyo rango contiene `charIndex`. Si no hay eventos o voces, usamos un temporizador estimado. |
| ¿Por qué no exportan audio? | La Web Speech API del navegador no expone el audio como archivo. Hacerlo requeriría un TTS externo, secretos y coste; quedó fuera del MVP y está documentado. |
| ¿Qué es MVC aquí? | Modelo = consultas parametrizadas en `server/src/modules`; Vista = componentes React; Controlador = rutas Express con middleware. |
| ¿Cómo demuestran que rescataron un proyecto? | El primer commit contiene `legacy/` con la página informativa v0.1; los commits siguientes muestran la evolución al MVP. |
| ¿Qué aprendieron de los CMS? | Separación contenido/presentación, roles y flujos; aplicado como arquitectura cliente-servidor y modelo ER, sin usar CMS por su complejidad. |
| ¿El proyecto funciona en Linux? | Sí, es una web. Las voces dependen del equipo; por eso añadimos diagnóstico y modo sin voz, y usamos Chrome para la demo. |
| ¿Qué harían como siguiente iteración? | Historial de sesiones, shadowing con micrófono y exportación de audio mediante TTS propio, siempre después de consolidar el MVP. |

## 7. Respaldo

Grabar con OBS una demo previa de 5 minutos. La rúbrica permite video si falla internet durante la presentación.
