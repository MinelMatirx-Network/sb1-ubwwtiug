/*
  # Crear Tabla de Plantillas de Email

  1. Nueva Tabla
    - `email_templates` - Plantillas de email personalizables
      - `id` (uuid, primary key)
      - `template_type` (text, unique) - Tipo de plantilla
      - `subject` (text) - Asunto del email
      - `html_content` (text) - Contenido HTML
      - `text_content` (text) - Contenido texto plano
      - `variables` (jsonb) - Variables disponibles
      - `is_active` (boolean) - Si está activa
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Seguridad
    - Enable RLS
    - Solo admins pueden ver y editar plantillas
*/

-- Crear tabla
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

-- Enable RLS
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

-- Políticas para admins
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

-- Índice
CREATE INDEX IF NOT EXISTS idx_email_templates_type ON email_templates(template_type);