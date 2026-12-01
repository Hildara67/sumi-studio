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

-- Asistente de PDF: resúmenes generados y conversaciones de seguimiento.
CREATE TABLE IF NOT EXISTS resumenes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo varchar(160) NOT NULL,
  archivo_nombre varchar(255) NOT NULL,
  archivo_uri text,
  resumen text NOT NULL,
  puntos_clave jsonb NOT NULL DEFAULT '[]'::jsonb,
  preguntas jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_resumenes_usuario_created
  ON resumenes (usuario_id, created_at DESC);

CREATE TABLE IF NOT EXISTS conversaciones_ia (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resumen_id uuid NOT NULL REFERENCES resumenes(id) ON DELETE CASCADE,
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  rol varchar(12) NOT NULL CHECK (rol IN ('usuario', 'asistente')),
  contenido text NOT NULL CHECK (char_length(contenido) BETWEEN 1 AND 8000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_conversaciones_resumen_created
  ON conversaciones_ia (resumen_id, created_at ASC);

-- Quiz de comprensión generado a partir de un documento.
CREATE TABLE IF NOT EXISTS cuestionarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  documento_id uuid REFERENCES documentos(id) ON DELETE SET NULL,
  titulo varchar(120) NOT NULL,
  preguntas jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cuestionarios_usuario_created
  ON cuestionarios (usuario_id, created_at DESC);

-- Tarjetas de memoria con repetición espaciada.
CREATE TABLE IF NOT EXISTS tarjetas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  documento_id uuid NOT NULL REFERENCES documentos(id) ON DELETE CASCADE,
  frente varchar(200) NOT NULL,
  dorso varchar(400) NOT NULL,
  nivel integer NOT NULL DEFAULT 0 CHECK (nivel BETWEEN 0 AND 6),
  proxima_revision timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tarjetas_usuario_revision
  ON tarjetas (usuario_id, proxima_revision ASC);

CREATE INDEX IF NOT EXISTS idx_tarjetas_documento
  ON tarjetas (documento_id);

CREATE TABLE IF NOT EXISTS preferencias (
  usuario_id uuid PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  velocidad real NOT NULL DEFAULT 1 CHECK (velocidad BETWEEN 0.5 AND 2),
  tono real NOT NULL DEFAULT 1 CHECK (tono BETWEEN 0 AND 2),
  volumen real NOT NULL DEFAULT 1 CHECK (volumen BETWEEN 0 AND 1),
  voz text NOT NULL DEFAULT '',
  idioma varchar(20) NOT NULL DEFAULT 'es',
  pausa_palabras real NOT NULL DEFAULT 0 CHECK (pausa_palabras BETWEEN 0 AND 3)
);

ALTER TABLE preferencias ADD COLUMN IF NOT EXISTS pausa_palabras real NOT NULL DEFAULT 0;
DO $$ BEGIN
  ALTER TABLE preferencias ADD CONSTRAINT preferencias_pausa_palabras_check CHECK (pausa_palabras BETWEEN 0 AND 3);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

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
