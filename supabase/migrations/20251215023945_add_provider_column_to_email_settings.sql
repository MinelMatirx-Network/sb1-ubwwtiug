/*
  # Agregar columna provider a email_settings

  1. Cambios
    - Agregar columna `provider` para indicar el proveedor de email (resend, gmail, sendgrid, etc.)
    - Valor por defecto: 'resend'
*/

-- Agregar columna provider si no existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_settings' AND column_name = 'provider'
  ) THEN
    ALTER TABLE email_settings ADD COLUMN provider text DEFAULT 'resend';
  END IF;
END $$;

-- Actualizar registros existentes para tener el proveedor por defecto
UPDATE email_settings
SET provider = 'resend'
WHERE provider IS NULL;