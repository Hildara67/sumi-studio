# Justificación del stack y arquitectura

## 1. Frontend — React + Vite + TypeScript + Tailwind

- **React** permite dividir la interfaz en componentes reutilizables (`VisorTexto`, `ControlesVoz`, módulos) y manejar estados interactivos como el resaltado sincronizado.
- **Vite** ofrece arranque rápido, proxy hacia la API en desarrollo y un build estático ligero.
- **TypeScript** agrega tipado estático a modelos, respuestas de API y props, reduciendo errores en una aplicación con varios módulos.
- **Tailwind CSS** acelera una interfaz consistente y responsive; la paleta lavanda/cerezo se define como tokens en `tailwind.config.js`.

No se eligió un framework pesado ni un CMS porque el MVP requiere control total sobre la sincronización voz-texto y una superficie de ataque pequeña.

## 2. Backend — Node.js + Express + TypeScript (ejecutado con tsx)

- Express expone una API REST simple y es suficiente para las operaciones CRUD y de autenticación del MVP.
- El mismo servidor Express **sirve el build del frontend** (`client/dist`), de modo que API e interfaz comparten origen. Esto simplifica el uso de cookies `SameSite` y evita configurar CORS.
- `tsx` permite ejecutar TypeScript directamente en desarrollo y producción, sin una etapa de compilación separada para el servidor.
- La lógica se organiza por módulos (`auth`, `documentos`, `preferencias`), con middleware de autenticación, validación y errores: una arquitectura **MVC-like**.

## 3. Base de datos — PostgreSQL (Neon)

- Los datos son estructurados y relacionales: un usuario posee documentos, cada documento tiene palabras clave y cada usuario tiene una preferencia única.
- PostgreSQL ofrece integridad referencial (foreign keys con `ON DELETE CASCADE`), restricciones `CHECK` y transacciones para reemplazar palabras clave de forma atómica.
- Consultas **parametrizadas** con `pg` (`$1`, `$2`, …) evitan SQL Injection.
- Neon proporciona una capa gratuita administrada con conexión por `DATABASE_URL`, adecuada para un MVP desplegado.

### Modelo Entidad-Relación

```mermaid
erDiagram
    USUARIO ||--o{ DOCUMENTO : posee
    USUARIO ||--|| PREFERENCIA : configura
    DOCUMENTO ||--o{ PALABRA_CLAVE : contiene

    USUARIO {
        uuid id PK
        string nombre
        string email UK
        string password_hash
        timestamp created_at
    }
    DOCUMENTO {
        uuid id PK
        uuid usuario_id FK
        string titulo
        text contenido
        string idioma
        timestamp created_at
        timestamp updated_at
    }
    PREFERENCIA {
        uuid usuario_id PK_FK
        real velocidad
        real tono
        real volumen
        string voz
        string idioma
    }
    PALABRA_CLAVE {
        uuid id PK
        uuid documento_id FK
        string texto
        integer posicion
    }
```

### Optimización de consultas

- Índice único en `usuarios.email`.
- Índice compuesto `documentos(usuario_id, updated_at DESC)` para el listado paginado.
- Índice en `palabras_clave(documento_id)` para cargar las keywords de un documento.
- `SELECT` de columnas necesarias: el listado devuelve `left(contenido, 140)` en lugar del texto completo.
- Paginación con `LIMIT/OFFSET` y `count(*)` para el total.
- Trigger `set_updated_at` mantiene la fecha de modificación sin lógica en el cliente.

## 4. Arquitectura de despliegue

```mermaid
flowchart LR
    U["Estudiante / docente"] -->|HTTPS| S["Render / Railway\nExpress + React dist"]
    S -->|SQL parametrizado| D[("Neon PostgreSQL")]
    S -->|Web Speech API| N["Navegador del usuario\n voces del sistema"]
```

- Un único servicio web expone la interfaz y la API en el mismo dominio.
- La base de datos es externa (Neon); no se usa SQLite local ni XAMPP.
- En desarrollo: Vite en `:5173` con proxy a Express en `:3000`.

## 5. Decisiones descartadas

| Alternativa | Motivo del descarte |
|---|---|
| App solo estática con `localStorage` | La rúbrica penaliza la ausencia de base de datos real y de medidas de seguridad verificables. |
| XAMPP / LAMP local | El proyecto debe desplegarse y ser accesible en red con HTTPS. |
| WordPress / Moodle | Aportan complejidad y superficie de ataque innecesaria para un MVP de dictado; se aprovecha solo la idea de separar contenido, presentación y roles. |
| TTS externo por API | Requiere secretos y coste; la Web Speech API cubre el caso de uso sin backend adicional. |
