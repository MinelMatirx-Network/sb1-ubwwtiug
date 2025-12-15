/*
  # Sistema de Historial y Eliminación de Publicaciones

  1. Modificaciones a la tabla `posts`
    - `deleted_at` (timestamptz, nullable) - Fecha de eliminación
    - `deleted_by` (uuid, nullable) - ID del admin que eliminó
    - `deletion_reason` (text, nullable) - Motivo de la eliminación
    - `can_appeal` (boolean) - Si puede apelar la eliminación
    - `appealed` (boolean) - Si ya apeló

  2. Nueva tabla `post_appeals`
    - `id` (uuid, primary key)
    - `post_id` (uuid, foreign key to posts)
    - `user_id` (uuid, foreign key to profiles)
    - `ticket_id` (uuid, nullable, foreign key to support_tickets)
    - `appeal_message` (text)
    - `status` (text) - pending, approved, rejected
    - `admin_response` (text, nullable)
    - `created_at` (timestamptz)
    - `resolved_at` (timestamptz, nullable)

  3. Seguridad
    - Habilitar RLS en `post_appeals`
    - Políticas para usuarios y admins
*/

-- Agregar campos a la tabla posts
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'deleted_at'
  ) THEN
    ALTER TABLE posts ADD COLUMN deleted_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'deleted_by'
  ) THEN
    ALTER TABLE posts ADD COLUMN deleted_by uuid REFERENCES profiles(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'deletion_reason'
  ) THEN
    ALTER TABLE posts ADD COLUMN deletion_reason text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'can_appeal'
  ) THEN
    ALTER TABLE posts ADD COLUMN can_appeal boolean DEFAULT true;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'appealed'
  ) THEN
    ALTER TABLE posts ADD COLUMN appealed boolean DEFAULT false;
  END IF;
END $$;

-- Crear tabla de apelaciones
CREATE TABLE IF NOT EXISTS post_appeals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  ticket_id uuid REFERENCES support_tickets(id) ON DELETE SET NULL,
  appeal_message text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_response text,
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  UNIQUE(post_id)
);

-- Habilitar RLS en post_appeals
ALTER TABLE post_appeals ENABLE ROW LEVEL SECURITY;

-- Política: Los usuarios pueden ver sus propias apelaciones
CREATE POLICY "Users can view own appeals"
  ON post_appeals
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Política: Los usuarios pueden crear apelaciones
CREATE POLICY "Users can create appeals"
  ON post_appeals
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Política: Los admins pueden ver todas las apelaciones
CREATE POLICY "Admins can view all appeals"
  ON post_appeals
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Política: Los admins pueden actualizar apelaciones
CREATE POLICY "Admins can update appeals"
  ON post_appeals
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_posts_deleted_at ON posts(deleted_at);
CREATE INDEX IF NOT EXISTS idx_posts_user_deleted ON posts(user_id, deleted_at);
CREATE INDEX IF NOT EXISTS idx_post_appeals_status ON post_appeals(status);
CREATE INDEX IF NOT EXISTS idx_post_appeals_user ON post_appeals(user_id);