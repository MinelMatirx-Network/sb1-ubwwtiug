/*
  # Agregar Username y Fotos de Perfil/Banner

  1. Modificaciones a Tabla profiles
    - `username` (text, unique) - nombre de usuario único para login
    - `avatar_url` (text) - URL de foto de perfil
    - `banner_url` (text) - URL de foto de banner

  2. Índices
    - Índice único en username para búsquedas rápidas
    
  3. Políticas
    - Usuarios pueden actualizar su propio username, avatar y banner
*/

-- Agregar columnas de username y fotos
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'username'
  ) THEN
    ALTER TABLE profiles ADD COLUMN username text UNIQUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN avatar_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'banner_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN banner_url text;
  END IF;
END $$;

-- Crear índice en username para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username) WHERE username IS NOT NULL;

-- Función para buscar usuario por username o email (para login)
CREATE OR REPLACE FUNCTION find_user_by_username_or_email(identifier text)
RETURNS TABLE (
  user_id uuid,
  user_email text
) AS $$
BEGIN
  RETURN QUERY
  SELECT id, email
  FROM profiles
  WHERE username = identifier OR email = identifier
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
