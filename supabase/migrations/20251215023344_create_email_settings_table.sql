/*
  # Crear tabla de configuración de email

  1. Nueva tabla
    - `email_settings`
      - `id` (uuid, primary key)
      - `smtp_host` (text) - Host del servidor SMTP
      - `smtp_port` (integer) - Puerto SMTP
      - `smtp_user` (text) - Usuario SMTP
      - `smtp_password` (text) - Contraseña SMTP
      - `smtp_from_email` (text) - Email remitente
      - `smtp_from_name` (text) - Nombre del remitente
      - `resend_api_key` (text, nullable) - API key de Resend
      - `is_enabled` (boolean) - Si el envío de emails está habilitado
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Seguridad
    - Habilitar RLS
    - Solo admins pueden ver y modificar la configuración

  3. Datos iniciales
    - Insertar configuración por defecto deshabilitada
*/

-- Crear tabla
CREATE TABLE IF NOT EXISTS email_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  smtp_host text DEFAULT '',
  smtp_port integer DEFAULT 587,
  smtp_user text DEFAULT '',
  smtp_password text DEFAULT '',
  smtp_from_email text DEFAULT 'noreply@instansex.com',
  smtp_from_name text DEFAULT 'InstanSex',
  resend_api_key text,
  is_enabled boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE email_settings ENABLE ROW LEVEL SECURITY;

-- Políticas: Solo admins
CREATE POLICY "Admins can view email settings"
  ON email_settings
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update email settings"
  ON email_settings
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

CREATE POLICY "Admins can insert email settings"
  ON email_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Insertar configuración por defecto si no existe
INSERT INTO email_settings (smtp_from_email, smtp_from_name, is_enabled)
SELECT 'noreply@instansex.com', 'InstanSex', false
WHERE NOT EXISTS (SELECT 1 FROM email_settings LIMIT 1);