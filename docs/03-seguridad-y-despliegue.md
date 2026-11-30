# Seguridad y despliegue

## 1. Medidas de seguridad implementadas

| Riesgo | Medida |
|---|---|
| Contraseñas en claro | Hash con **bcrypt** (coste 12). La contraseña nunca se almacena ni se devuelve al cliente. |
| SQL Injection | Todas las consultas usan parámetros `$1, $2, …` con `pg`. No se concatena entrada del usuario en SQL. |
| XSS | React escapa el texto por defecto; no se usa `innerHTML`. Helmet añade una **Content-Security-Policy** que restringe scripts, estilos y conexiones al mismo origen. |
| Robo de sesión | JWT en cookie `httpOnly`, `SameSite=Lax` y `Secure` en producción. No se guarda el token en `localStorage`. |
| Fuerza bruta | `express-rate-limit` limita las peticiones a `/api` (80 cada 15 minutos). |
| Entradas inválidas | Validación con **Zod** en registro, login, documentos, palabras clave y preferencias. Límites de longitud y formatos. |
| Acceso a datos ajenos | Cada consulta de documento filtra por `usuario_id`; un id ajeno devuelve 404. |
| Secretos expuestos | `DATABASE_URL` y `JWT_SECRET` se leen de variables de entorno; `.env` está en `.gitignore` y se entrega `.env.example`. |
| Errores verbosos | Middleware centralizado devuelve mensajes genéricos para errores 500 y detalles controlados para errores 400. |

La autenticación usa mismo origen (API y frontend en el mismo dominio), por lo que `SameSite=Lax` aporta protección CSRF adicional para las peticiones de escritura.

## 2. Variables de entorno

Copia `.env.example` a `.env`:

```env
DATABASE_URL=postgres://usuario:password@host:5432/sumi_studio
JWT_SECRET=frase-larga-y-aleatoria
PORT=3000
NODE_ENV=development
```

En producción `NODE_ENV=production` activa la cookie `Secure` y SSL hacia Neon.

## 3. Ejecución local (sin XAMPP)

```bash
npm install
cp .env.example .env      # y edita los valores
npm run migrate           # crea tablas e índices; siembra usuario demo
npm run dev               # Vite :5173 + Express :3000
```

Usuario de demostración: `demo@sumi-studio.local` / `demo1234`. `SEED_DEMO=false` desactiva el usuario demo.

## 4. Despliegue

1. **GitHub:** sube el repositorio. El código fuente se solicita mediante este enlace.
2. **Neon:** crea un proyecto PostgreSQL gratuito y copia la cadena de conexión a `DATABASE_URL`.
3. **Render/Railway:** crea un Web Service apuntando al repositorio.
   - Build: `npm install && npm run build`
   - Start: `npm start`
   - Variables: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`.
4. Ejecuta `npm run migrate` una vez contra la BD de producción (por ejemplo desde tu máquina con la misma `DATABASE_URL`).
5. La URL pública tendrá HTTPS, por ejemplo `https://sumi-studio.onrender.com`.

### Recomendaciones operativas

- Los planes gratuitos pueden dormir el servicio tras la inactividad; abre la URL unos minutos antes de la demo o usa un ping gratuito (UptimeRobot).
- Si Render/Railway pide verificación, la alternativa equivalente es Vercel + Supabase manteniendo la misma arquitectura.
- Para la defensa, usa Chrome: es donde mejor funcionan `speechSynthesis` y el evento `onboundary`.

## 5. Compatibilidad en Linux

El sitio es independiente del sistema operativo: el docente solo necesita un navegador. Las voces dependen del equipo:

- Chrome en Linux suele usar voces `espeak` (sonido sintético). Es esperable.
- Firefox en Linux tiene soporte limitado de síntesis de voz.
- Si no hay voces, la app muestra un aviso y activa el **modo sin voz**: el resaltado palabra por palabra continúa con tiempos estimados, de modo que la demostración visual sigue siendo válida.
- Se prepara un video de respaldo por si falla la conexión a internet, tal como permite la rúbrica.
