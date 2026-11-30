# Sumi Studio

Aplicación web para **aprender a memorizar escuchando**. Convierte un texto en un dictado personalizado con resaltado palabra por palabra, palabras clave y práctica de escritura guiada.

Proyecto integrador «Soluciones Web de Impacto Real» — Ruta A: rescate y escalabilidad de una página informativa personal (v0.1) a un MVP con backend, base de datos y despliegue.

## Características

- Registro e inicio de sesión con contraseñas hasheadas (bcrypt) y cookie JWT `httpOnly`.
- CRUD de documentos validado, con búsqueda y paginación.
- Preferencias de voz (velocidad, tono, volumen, voz, idioma) guardadas en PostgreSQL.
- **Dictado** (`/app`): reproduce el texto con la Web Speech API; controles de reproducción, resaltado sincronizado y modo **Dictado con huecos** para completar palabras.
- **Memorización** (`/memorizar`): palabras clave automáticas y manuales, ocultar/revelar, pantalla completa y **Flashcards con repetición espaciada**.
- **Práctica** (`/practica`): la voz dice una palabra, el usuario la escribe y se corrige; puntaje final y pantalla completa. Incluye **Quiz de comprensión** generado con IA.
- **Asistente de PDF** (botón flotante en todas las páginas): sube un PDF en memoria, obtén resumen, puntos clave y preguntas, conversa sobre el documento y guárdalo como texto de dictado.
- **Contacto** (`/contacto`): datos directos y enlaces de incidencia, sin formulario ni base de datos de mensajes.
- **Compartir**: botones nativos y enlaces a X, WhatsApp y LinkedIn, más metadatos Open Graph. Sin OAuth ni widgets de redes.
- Modo sin voz: si el navegador no tiene voces, el resaltado funciona con tiempos estimados.
- Páginas informativas: inicio, métodos de estudio, recursos gratuitos, proyecto, ayuda y contacto.
- Identidad visual: barra rosa translúcida, paisaje cerezo/lavanda con pétalos animados y tarjetas tematizadas.
- Logotipo PNG propio (flor de cerezo sobre dos trazos morado y rosa en forma de libro abierto), sin fondo, en la barra y como favicon.
- Menú principal en este orden: Inicio, Métodos, Dictado, Memorizar, Práctica, Mis textos, Proyecto, Aprende Más y Ayuda. Preferencias ya no está en el menú; sus ajustes se alcanzan desde «Mi perfil».

Los PNG (`client/public/logo.png` y `client/public/favicon.png`) se generan desde la forma vectorial de `docs/logo.svg`.

## Estructura

```
sumi-studio/
├── legacy/          # v0.1: página informativa original
├── sql/             # schema.sql y seed.sql
├── docs/            # análisis, arquitectura, seguridad y guion de defensa
├── server/src/      # Express, autenticación, módulos y middleware
├── client/src/      # React, páginas, componentes y hooks
└── tests/           # pruebas ligeras (Vitest)
```

## Requisitos

- Node.js 18+ y npm.
- Una base de datos PostgreSQL (Neon en producción; cualquier PostgreSQL local también funciona).

## Instalación y ejecución local

```bash
git clone <URL_DEL_REPOSITORIO> sumi-studio
cd sumi-studio
npm install
cp .env.example .env
```

Edita `.env` con tu `DATABASE_URL` y una `JWT_SECRET` larga y aleatoria. Para activar el asistente de PDF, añade también una `GEMINI_API_KEY` gratuita de Google AI Studio. Luego:

```bash
npm run migrate   # crea tablas, índices y usuario demo
npm run dev       # Vite en http://localhost:5173 y API en :3000
```

Usuario de demostración: **demo@sumi-studio.local** / **demo1234**. Para no sembrarlo: `SEED_DEMO=false npm run migrate`.

## Producción

```bash
npm run build     # genera client/dist
npm start         # Express sirve la API y client/dist en un solo puerto
npm test          # pruebas ligeras
npm run typecheck # revisión de tipos
```

### Despliegue gratuito recomendado

1. Sube el repositorio a **GitHub**.
2. Crea una base de datos gratuita en **Neon** y copia la cadena de conexión.
3. Crea un Web Service en **Render** o **Railway**:
   - Build: `npm install && npm run build`
   - Start: `npm start`
   - Variables de entorno: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production` y `GEMINI_API_KEY`.
4. Ejecuta `npm run migrate` contra la base de datos de producción. La app también verifica y aplica el esquema al arrancar, de forma idempotente.
5. La aplicación queda disponible en una URL HTTPS pública.

No se necesita XAMPP, PHP ni servidor local para la demostración.

## Seguridad

- bcrypt para contraseñas; JWT en cookie `httpOnly`/`SameSite`/`Secure`.
- Consultas SQL parametrizadas; validación con Zod; CSP con Helmet; rate limiting.
- Los secretos se leen de entorno y `.env` no se versiona.

Detalles en [`docs/03-seguridad-y-despliegue.md`](docs/03-seguridad-y-despliegue.md).

## Documentación

| Archivo | Contenido |
|---|---|
| [`docs/00-version-inicial.md`](docs/00-version-inicial.md) | Qué contenía la v0.1 y cómo se rescató. |
| [`docs/01-problema-y-requerimientos.md`](docs/01-problema-y-requerimientos.md) | Problema, 2 personas, 10 historias, alcance. |
| [`docs/02-stack-y-arquitectura.md`](docs/02-stack-y-arquitectura.md) | Justificación, diagramas y ER. |
| [`docs/03-seguridad-y-despliegue.md`](docs/03-seguridad-y-despliegue.md) | Seguridad, entorno y pasos de deploy. |
| [`docs/04-guion-presentacion.md`](docs/04-guion-presentacion.md) | Guion de 15–20 min y banco de preguntas. |

## Notas de compatibilidad

La síntesis de voz usa las voces del navegador del usuario. Funciona mejor en Chrome. En Linux puede aparecer una voz sintética; si no hay voces instaladas, la app lo avisa y activa el modo sin voz.
