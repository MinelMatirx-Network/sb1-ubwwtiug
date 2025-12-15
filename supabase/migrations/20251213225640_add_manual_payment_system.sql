/*
  # Sistema de Pagos Manuales

  1. Nuevas Tablas
    - `payment_requests` - Solicitudes de pago pendientes
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `payment_method` (text) - 'paypal' o 'qr'
      - `payment_type` (text) - 'coins' o 'vip'
      - `amount` (integer) - cantidad de coins o días VIP
      - `price` (numeric) - precio pagado
      - `payment_id` (text) - ID de pago de PayPal o nota
      - `proof_url` (text) - URL del comprobante si es QR
      - `status` (text) - 'pending', 'approved', 'rejected'
      - `rejection_reason` (text) - razón de rechazo
      - `created_at` (timestamptz)
      - `processed_at` (timestamptz)
      - `processed_by` (uuid) - admin que procesó
    
    - `admin_qr_config` - Configuración del QR del admin
      - `id` (uuid, primary key)
      - `qr_image_url` (text) - URL de la imagen del QR
      - `instructions` (text) - instrucciones adicionales
      - `updated_at` (timestamptz)
      - `updated_by` (uuid) - admin que actualizó

  2. Seguridad
    - RLS habilitado en todas las tablas
    - Usuarios pueden ver sus propias solicitudes
    - Usuarios pueden crear solicitudes
    - Solo admins pueden aprobar/rechazar
    - Solo admins pueden configurar QR
*/

-- Tabla de solicitudes de pago
CREATE TABLE IF NOT EXISTS payment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('paypal', 'qr')),
  payment_type text NOT NULL CHECK (payment_type IN ('coins', 'vip')),
  amount integer NOT NULL,
  price numeric NOT NULL,
  payment_id text,
  proof_url text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason text,
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  processed_by uuid REFERENCES profiles(id)
);

ALTER TABLE payment_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payment requests"
  ON payment_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all payment requests"
  ON payment_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Users can create payment requests"
  ON payment_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update payment requests"
  ON payment_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Tabla de configuración de QR
CREATE TABLE IF NOT EXISTS admin_qr_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  qr_image_url text NOT NULL,
  instructions text DEFAULT '',
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES profiles(id) NOT NULL
);

ALTER TABLE admin_qr_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view QR config"
  ON admin_qr_config FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert QR config"
  ON admin_qr_config FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update QR config"
  ON admin_qr_config FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_payment_requests_user_id ON payment_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_requests_status ON payment_requests(status);
CREATE INDEX IF NOT EXISTS idx_payment_requests_created_at ON payment_requests(created_at DESC);
