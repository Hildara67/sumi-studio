-- Sumi Studio · esquema de base de datos
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS usuarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre varchar(80) NOT NULL CHECK (char_length(nombre) BETWEEN 2 AND 80),
  email varchar(255) NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo varchar(80) NOT NULL CHECK (char_length(titulo) BETWEEN 1 AND 80),
  contenido text NOT NULL CHECK (char_length(contenido) BETWEEN 1 AND 20000),
  idioma varchar(20) NOT NULL DEFAULT 'es',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documentos_usuario_updated
  ON documentos (usuario_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS preferencias (
  usuario_id uuid PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  velocidad real NOT NULL DEFAULT 1 CHECK (velocidad BETWEEN 0.5 AND 2),
  tono real NOT NULL DEFAULT 1 CHECK (tono BETWEEN 0 AND 2),
  volumen real NOT NULL DEFAULT 1 CHECK (volumen BETWEEN 0 AND 1),
  voz text NOT NULL DEFAULT '',
  idioma varchar(20) NOT NULL DEFAULT 'es'
);

CREATE TABLE IF NOT EXISTS palabras_clave (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  documento_id uuid NOT NULL REFERENCES documentos(id) ON DELETE CASCADE,
  texto varchar(120) NOT NULL,
  posicion integer NOT NULL CHECK (posicion >= 0),
  UNIQUE (documento_id, posicion)
);

CREATE INDEX IF NOT EXISTS idx_palabras_clave_documento
  ON palabras_clave (documento_id);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_documentos_updated ON documentos;
CREATE TRIGGER trg_documentos_updated
  BEFORE UPDATE ON documentos
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
