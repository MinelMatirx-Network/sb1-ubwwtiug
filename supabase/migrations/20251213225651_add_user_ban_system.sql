/*
  # Sistema de Baneos de Usuarios

  1. Nueva Tabla
    - `user_bans` - Baneos de usuarios
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `banned_by` (uuid) - admin que baneó
      - `ban_type` (text) - 'permanent' o 'temporary'
      - `reason` (text) - razón del baneo
      - `banned_at` (timestamptz)
      - `expires_at` (timestamptz) - null si es permanente
      - `is_active` (boolean) - si el baneo está activo

  2. Seguridad
    - RLS habilitado
    - Solo admins pueden crear/actualizar baneos
    - Usuarios pueden ver su propio baneo
*/

CREATE TABLE IF NOT EXISTS user_bans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  banned_by uuid REFERENCES profiles(id) NOT NULL,
  ban_type text NOT NULL CHECK (ban_type IN ('permanent', 'temporary')),
  reason text NOT NULL,
  banned_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  is_active boolean DEFAULT true,
  CONSTRAINT valid_temporary_ban CHECK (
    (ban_type = 'permanent' AND expires_at IS NULL) OR
    (ban_type = 'temporary' AND expires_at IS NOT NULL)
  )
);

ALTER TABLE user_bans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own ban"
  ON user_bans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all bans"
  ON user_bans FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can create bans"
  ON user_bans FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update bans"
  ON user_bans FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can delete bans"
  ON user_bans FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Función para verificar si un usuario está baneado
CREATE OR REPLACE FUNCTION is_user_banned(check_user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM user_bans
    WHERE user_id = check_user_id
    AND is_active = true
    AND (ban_type = 'permanent' OR (ban_type = 'temporary' AND expires_at > now()))
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Índices
CREATE INDEX IF NOT EXISTS idx_user_bans_user_id ON user_bans(user_id);
CREATE INDEX IF NOT EXISTS idx_user_bans_is_active ON user_bans(is_active);
CREATE INDEX IF NOT EXISTS idx_user_bans_expires_at ON user_bans(expires_at);
