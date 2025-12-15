/*
  # Agregar soporte para Resend API Key

  1. Cambios
    - Agregar columna `resend_api_key` a email_settings
    - Esta clave se usará como alternativa a SMTP para envío más confiable
    
  2. Notas
    - Resend es gratis hasta 3,000 emails/mes
    - Es más confiable que SMTP directo desde Edge Functions
*/

-- Agregar columna para Resend API key
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'email_settings' AND column_name = 'resend_api_key'
  ) THEN
    ALTER TABLE email_settings ADD COLUMN resend_api_key text;
  END IF;
END $$;
