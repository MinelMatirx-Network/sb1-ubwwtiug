/*
  # Agregar columnas faltantes a las tablas

  1. Cambios en profiles
    - Agregar columna `mfa_enabled` para 2FA
  
  2. Cambios en posts
    - Agregar columna `deleted_at` para soft delete
    - Agregar columna `deleted_by` para rastrear quién eliminó
    - Agregar columna `deletion_reason` para el motivo
    - Agregar columna `can_appeal` para permitir apelaciones
    - Agregar columna `appealed` para rastrear si ya apeló
*/

-- Agregar columna mfa_enabled a profiles si no existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'mfa_enabled'
  ) THEN
    ALTER TABLE profiles ADD COLUMN mfa_enabled boolean DEFAULT false;
  END IF;
END $$;

-- Agregar columnas de eliminación a posts si no existen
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
    ALTER TABLE posts ADD COLUMN deleted_by uuid REFERENCES auth.users(id);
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
    ALTER TABLE posts ADD COLUMN can_appeal boolean DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'appealed'
  ) THEN
    ALTER TABLE posts ADD COLUMN appealed boolean DEFAULT false;
  END IF;
END $$;