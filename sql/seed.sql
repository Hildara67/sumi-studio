-- Usuario de demostración (solo desarrollo). Contraseña: demo1234
INSERT INTO usuarios (nombre, email, password_hash)
VALUES ('Ana Demo', 'demo@sumi-studio.local', '__DEMO_HASH__')
ON CONFLICT (email) DO NOTHING;

INSERT INTO preferencias (usuario_id)
SELECT id FROM usuarios WHERE email = 'demo@sumi-studio.local'
ON CONFLICT (usuario_id) DO NOTHING;

INSERT INTO documentos (usuario_id, titulo, contenido, idioma)
SELECT id,
       'Ciclo del agua',
       'El agua circula continuamente entre la atmosfera, la superficie y el subsuelo. La evaporacion eleva el agua a la atmosfera. La condensacion forma nubes. La precipitacion devuelve el agua a la tierra. La escorrentia lleva el agua hacia los rios y los mares.',
       'es'
FROM usuarios u
WHERE u.email = 'demo@sumi-studio.local'
  AND NOT EXISTS (
    SELECT 1 FROM documentos d
    WHERE d.usuario_id = u.id AND d.titulo = 'Ciclo del agua'
  );

INSERT INTO palabras_clave (documento_id, texto, posicion)
SELECT d.id, k.texto, k.posicion
FROM documentos d
CROSS JOIN (VALUES
  ('evaporacion', 8),
  ('condensacion', 14),
  ('precipitacion', 19),
  ('escorrentia', 25)
) AS k(texto, posicion)
WHERE d.titulo = 'Ciclo del agua'
ON CONFLICT (documento_id, posicion) DO NOTHING;
