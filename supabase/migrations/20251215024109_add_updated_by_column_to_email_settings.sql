/*
  # Agregar columna updated_by a email_settings

  1. Cambios
    - Agregar columna `updated_by` para rastrear quién actualizó la configuración
    - Tipo: uuid que referencia a auth.users
*/

-- Agregar columna updated_by si no existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_settings' AND column_name = 'updated_by'
  ) THEN
    ALTER TABLE email_settings ADD COLUMN updated_by uuid REFERENCES auth.users(id);
  END IF;
END $$;