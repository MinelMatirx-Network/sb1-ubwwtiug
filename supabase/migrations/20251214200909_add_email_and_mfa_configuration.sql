/*
  # Sistema de Configuración de Email SMTP y MFA

  1. Nuevas Tablas
    - `email_settings`
      - `id` (uuid, primary key)
      - `smtp_host` (text) - Servidor SMTP (ej: smtp.gmail.com)
      - `smtp_port` (integer) - Puerto SMTP (ej: 587)
      - `smtp_user` (text) - Usuario SMTP
      - `smtp_password` (text, encriptado) - Contraseña SMTP
      - `smtp_from_email` (text) - Email remitente
      - `smtp_from_name` (text) - Nombre del remitente
      - `is_enabled` (boolean) - Si SMTP está activo
      - `provider` (text) - Proveedor (gmail, sendgrid, mailgun, custom)
      - `updated_at` (timestamp)
      - `updated_by` (uuid) - Admin que actualizó

    - `email_templates`
      - `id` (uuid, primary key)
      - `template_type` (text) - Tipo: password_reset, confirmation, etc.
      - `subject` (text) - Asunto del correo
      - `html_content` (text) - Contenido HTML
      - `text_content` (text) - Contenido texto plano
      - `variables` (jsonb) - Variables disponibles
      - `is_active` (boolean) - Si la plantilla está activa
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `mfa_settings`
      - `id` (uuid, primary key)
      - `require_mfa_globally` (boolean) - Forzar 2FA a todos
      - `require_mfa_for_admins` (boolean) - Forzar 2FA a admins
      - `allowed_mfa_methods` (text[]) - Métodos permitidos: totp, sms
      - `backup_codes_enabled` (boolean) - Si códigos de respaldo están activos
      - `updated_at` (timestamp)
      - `updated_by` (uuid)

    - `user_mfa_backup_codes`
      - `id` (uuid, primary key)
      - `user_id` (uuid, fk profiles)
      - `code` (text, encriptado) - Código de respaldo
      - `used` (boolean) - Si el código fue usado
      - `used_at` (timestamp) - Cuándo se usó
      - `created_at` (timestamp)

  2. Seguridad
    - Enable RLS en todas las tablas
    - Solo admins pueden leer/modificar configuraciones
    - Users pueden ver/usar sus propios códigos de respaldo
*/

-- Tabla de configuración SMTP
CREATE TABLE IF NOT EXISTS email_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  smtp_host text,
  smtp_port integer DEFAULT 587,
  smtp_user text,
  smtp_password text,
  smtp_from_email text,
  smtp_from_name text DEFAULT 'InstanSex',
  is_enabled boolean DEFAULT false,
  provider text DEFAULT 'custom',
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES profiles(id)
);

-- Tabla de plantillas de email
CREATE TABLE IF NOT EXISTS email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_type text NOT NULL UNIQUE,
  subject text NOT NULL,
  html_content text NOT NULL,
  text_content text,
  variables jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabla de configuración MFA
CREATE TABLE IF NOT EXISTS mfa_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  require_mfa_globally boolean DEFAULT false,
  require_mfa_for_admins boolean DEFAULT false,
  allowed_mfa_methods text[] DEFAULT ARRAY['totp'],
  backup_codes_enabled boolean DEFAULT true,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES profiles(id)
);

-- Tabla de códigos de respaldo MFA
CREATE TABLE IF NOT EXISTS user_mfa_backup_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code text NOT NULL,
  used boolean DEFAULT false,
  used_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Agregar columna mfa_enabled al perfil
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'mfa_enabled'
  ) THEN
    ALTER TABLE profiles ADD COLUMN mfa_enabled boolean DEFAULT false;
  END IF;
END $$;

-- Insertar configuración por defecto
INSERT INTO email_settings (id, is_enabled)
VALUES (gen_random_uuid(), false)
ON CONFLICT DO NOTHING;

INSERT INTO mfa_settings (id)
VALUES (gen_random_uuid())
ON CONFLICT DO NOTHING;

-- Insertar plantillas por defecto
INSERT INTO email_templates (template_type, subject, html_content, text_content, variables)
VALUES 
(
  'password_reset',
  'Restablecer tu contraseña - InstanSex',
  '<html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;"><h1 style="color: white; margin: 0;">InstanSex</h1></div><div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;"><h2 style="color: #1f2937;">Hola {{username}},</h2><p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>InstanSex</strong>.</p><p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Si no realizaste esta solicitud, puedes ignorar este correo de forma segura.</p><div style="text-align: center; margin: 30px 0;"><a href="{{reset_link}}" style="background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%); color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Restablecer Contraseña</a></div><p style="color: #6b7280; font-size: 14px;">Este enlace expirará en 1 hora por seguridad.</p><p style="color: #6b7280; font-size: 14px;">Si tienes problemas con el botón, copia y pega este enlace en tu navegador:</p><p style="color: #3b82f6; font-size: 12px; word-break: break-all;">{{reset_link}}</p></div><div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;"><p>© 2024 InstanSex. Todos los derechos reservados.</p></div></body></html>',
  'Hola {{username}},\n\nRecibimos una solicitud para restablecer la contraseña de tu cuenta en InstanSex.\n\nSi no realizaste esta solicitud, puedes ignorar este correo de forma segura.\n\nPara restablecer tu contraseña, haz clic en el siguiente enlace:\n{{reset_link}}\n\nEste enlace expirará en 1 hora por seguridad.\n\n© 2024 InstanSex. Todos los derechos reservados.',
  '["username", "email", "reset_link", "site_name"]'::jsonb
),
(
  'email_confirmation',
  'Confirma tu email - InstanSex',
  '<html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;"><h1 style="color: white; margin: 0;">¡Bienvenido a InstanSex!</h1></div><div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;"><h2 style="color: #1f2937;">Hola {{username}},</h2><p style="color: #4b5563; font-size: 16px; line-height: 1.6;">Gracias por registrarte en <strong>InstanSex</strong>. Para completar tu registro, confirma tu dirección de correo electrónico.</p><div style="text-align: center; margin: 30px 0;"><a href="{{confirmation_link}}" style="background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%); color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Confirmar Email</a></div><p style="color: #6b7280; font-size: 14px;">Este enlace expirará en 24 horas.</p></div></body></html>',
  'Hola {{username}},\n\nGracias por registrarte en InstanSex. Para completar tu registro, confirma tu dirección de correo electrónico haciendo clic en el siguiente enlace:\n{{confirmation_link}}\n\nEste enlace expirará en 24 horas.',
  '["username", "email", "confirmation_link", "site_name"]'::jsonb
)
ON CONFLICT (template_type) DO NOTHING;

-- Enable RLS
ALTER TABLE email_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE mfa_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_mfa_backup_codes ENABLE ROW LEVEL SECURITY;

-- Políticas para email_settings (solo admins)
CREATE POLICY "Admins can view email settings"
  ON email_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update email settings"
  ON email_settings FOR UPDATE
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

-- Políticas para email_templates (solo admins)
CREATE POLICY "Admins can view email templates"
  ON email_templates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update email templates"
  ON email_templates FOR UPDATE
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

-- Políticas para mfa_settings (solo admins)
CREATE POLICY "Admins can view mfa settings"
  ON mfa_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update mfa settings"
  ON mfa_settings FOR UPDATE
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

-- Políticas para user_mfa_backup_codes
CREATE POLICY "Users can view own backup codes"
  ON user_mfa_backup_codes FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own backup codes"
  ON user_mfa_backup_codes FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own backup codes"
  ON user_mfa_backup_codes FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own backup codes"
  ON user_mfa_backup_codes FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_user_mfa_backup_codes_user_id ON user_mfa_backup_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_user_mfa_backup_codes_code ON user_mfa_backup_codes(code) WHERE used = false;
CREATE INDEX IF NOT EXISTS idx_email_templates_type ON email_templates(template_type);
CREATE INDEX IF NOT EXISTS idx_profiles_mfa_enabled ON profiles(mfa_enabled) WHERE mfa_enabled = true;
