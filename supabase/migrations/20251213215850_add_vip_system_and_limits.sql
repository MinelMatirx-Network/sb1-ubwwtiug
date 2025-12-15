/*
  # Sistema VIP y Límites de Publicación

  1. Modificaciones a Tabla profiles
    - `vip_tier` (text) - 'none', 'vip', 'vip_plus'
    - `vip_expires_at` (timestamptz) - cuando expira el VIP
    - `daily_posts_count` (integer) - contador de posts hoy
    - `last_post_date` (date) - última fecha de publicación
    - `posts_reset_at` (timestamptz) - cuándo se resetean los posts

  2. Modificaciones a Tabla change_requests
    - Añadir campos para el nuevo correo solicitado

  3. Nueva Tabla vip_purchases
    - Historial de compras VIP
    - Usado para tracking y renovaciones

  4. Funciones
    - Función para resetear contador diario automáticamente
*/

-- Agregar columnas VIP a profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'vip_tier'
  ) THEN
    ALTER TABLE profiles ADD COLUMN vip_tier text DEFAULT 'none' CHECK (vip_tier IN ('none', 'vip', 'vip_plus'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'vip_expires_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN vip_expires_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'daily_posts_count'
  ) THEN
    ALTER TABLE profiles ADD COLUMN daily_posts_count integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'last_post_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN last_post_date date;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'posts_reset_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN posts_reset_at timestamptz;
  END IF;
END $$;

-- Crear tabla de compras VIP
CREATE TABLE IF NOT EXISTS vip_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  vip_tier text NOT NULL CHECK (vip_tier IN ('vip', 'vip_plus')),
  amount numeric NOT NULL,
  payment_method text NOT NULL,
  payment_reference text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  duration_days integer DEFAULT 30,
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  processed_by uuid REFERENCES profiles(id)
);

ALTER TABLE vip_purchases ENABLE ROW LEVEL SECURITY;

-- Políticas para vip_purchases
CREATE POLICY "Users can view own vip purchases"
  ON vip_purchases FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all vip purchases"
  ON vip_purchases FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "Users can create vip purchases"
  ON vip_purchases FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can update vip purchases"
  ON vip_purchases FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_profiles_vip_tier ON profiles(vip_tier) WHERE vip_tier != 'none';
CREATE INDEX IF NOT EXISTS idx_profiles_vip_expires ON profiles(vip_expires_at) WHERE vip_expires_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_vip_purchases_status ON vip_purchases(status);
CREATE INDEX IF NOT EXISTS idx_vip_purchases_user ON vip_purchases(user_id);

-- Función para verificar y resetear límites diarios
CREATE OR REPLACE FUNCTION check_and_reset_daily_posts()
RETURNS trigger AS $$
BEGIN
  -- Si es un nuevo día, resetear el contador
  IF NEW.last_post_date IS NULL OR NEW.last_post_date < CURRENT_DATE THEN
    NEW.daily_posts_count := 0;
    NEW.last_post_date := CURRENT_DATE;
    NEW.posts_reset_at := (CURRENT_DATE + INTERVAL '1 day')::timestamptz;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para verificar límites antes de actualizar
DROP TRIGGER IF EXISTS check_daily_posts_trigger ON profiles;
CREATE TRIGGER check_daily_posts_trigger
  BEFORE UPDATE OF daily_posts_count ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION check_and_reset_daily_posts();

-- Función para verificar VIP expirado y removerlo
CREATE OR REPLACE FUNCTION check_expired_vip()
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET vip_tier = 'none',
      vip_expires_at = NULL
  WHERE vip_expires_at IS NOT NULL 
    AND vip_expires_at < now()
    AND vip_tier != 'none';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
