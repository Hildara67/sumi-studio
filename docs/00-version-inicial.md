# v0.1 — Versión inicial de Sumi Studio

## Contexto

Sumi Studio es un proyecto personal de apoyo al estudio. Su primera versión (v0.1) es una **página informativa estática** creada al inicio del Proyecto Integrador. Se conserva en `legacy/` y constituye el primer commit del repositorio. A partir de ella se realizó el **rescate y escalabilidad** (Ruta A) que dio lugar al MVP v1.0.

> Important: la v0.1 se creó con fecha real durante el proyecto. No se manipula el historial de Git ni se afirma que existió antes de la asignatura.

## Contenido de la v0.1

| Apartado | Descripción |
|---|---|
| Cabecera | Marca «Sumi Studio» y menú con anclas. |
| Hero | «Aprende a memorizar escuchando» y botón «Conocer la herramienta». |
| Beneficios | Tres tarjetas; una de ellas marca «próximamente» para no prometer funciones aún no implementadas. |
| Cómo funciona | Tres pasos: pegar texto, ajustar la voz, escuchar y repetir. |
| Métodos de estudio | Seis técnicas: repetición espaciada, repaso activo, shadowing, lectura en voz alta, método Feynman y Pomodoro. |
| Aprende más | Enlaces externos a recursos gratuitos de idiomas, cursos, lectura y herramientas. |
| Sobre el proyecto | Explica que esta versión es informativa y que la siguiente será interactiva. |
| Contacto | Enlace `mailto:` y pie de página. |

## Tecnología de la v0.1

HTML + CSS + JavaScript puro, sin dependencias ni backend. Se abre directamente en el navegador o se sirve como archivo estático.

## Evidencia del rescate

1. `legacy/index.html`, `legacy/styles.css` y `legacy/script.js` permanecen en el repositorio final.
2. Primer commit: `feat: página informativa inicial de Sumi Studio (v0.1)`.
3. Commits posteriores añaden backend, base de datos, autenticación y los tres módulos.
4. Este documento describe qué tenía la versión inicial y qué se añadió después.

## Qué se añadió en v1.0

- Cuentas de usuario con contraseñas hasheadas.
- PostgreSQL con documentos, preferencias y palabras clave.
- CRUD validado de textos.
- Módulos `/app` (dictado), `/memorizar` y `/practica`.
- Páginas `/metodos` y `/recursos` derivadas de las secciones originales.
- Despliegue público con HTTPS.
