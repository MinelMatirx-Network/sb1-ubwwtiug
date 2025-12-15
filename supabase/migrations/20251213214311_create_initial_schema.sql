/*
  # Schema Inicial para Plataforma de Contenido para Adultos

  1. Nuevas Tablas
    - `profiles`
      - `id` (uuid, FK a auth.users)
      - `email` (text)
      - `display_name` (text)
      - `phone` (text) - número de WhatsApp/llamada
      - `coins` (integer) - monedas disponibles
      - `free_post_used` (boolean) - si ya usó su publicación gratis
      - `is_admin` (boolean) - si es administrador
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `posts`
      - `id` (uuid, PK)
      - `user_id` (uuid, FK a profiles)
      - `title` (text) - título del anuncio
      - `description` (text) - descripción
      - `media_urls` (text[]) - URLs de fotos/videos
      - `contact_number` (text) - número de contacto
      - `is_featured` (boolean) - si está en portada (pagado)
      - `is_active` (boolean) - si está activo
      - `removal_reason` (text) - motivo si fue removido
      - `created_at` (timestamp)
      - `featured_until` (timestamp) - hasta cuándo está destacado
    
    - `coin_transactions`
      - `id` (uuid, PK)
      - `user_id` (uuid, FK a profiles)
      - `amount` (integer) - cantidad de coins
      - `type` (text) - 'purchase', 'spent', 'admin_grant'
      - `description` (text)
      - `created_at` (timestamp)
    
    - `payments`
      - `id` (uuid, PK)
      - `user_id` (uuid, FK a profiles)
      - `amount` (numeric) - monto en dinero real
      - `coins` (integer) - coins a otorgar
      - `payment_method` (text) - 'paypal', 'qr_bolivia', 'bank_transfer', etc.
      - `payment_reference` (text) - ID de PayPal, número de transacción, etc.
      - `payment_proof_url` (text) - URL del comprobante/captura
      - `status` (text) - 'pending', 'approved', 'rejected'
      - `rejection_reason` (text)
      - `created_at` (timestamp)
      - `processed_at` (timestamp)
      - `processed_by` (uuid, FK a profiles)
    
    - `admin_settings`
      - `id` (uuid, PK)
      - `setting_key` (text, unique) - clave de configuración
      - `setting_value` (jsonb) - valor (flexible para QR, cuentas, etc.)
      - `updated_at` (timestamp)
      - `updated_by` (uuid, FK a profiles)
    
    - `change_requests`
      - `id` (uuid, PK)
      - `user_id` (uuid, FK a profiles)
      - `request_type` (text) - 'password', 'email'
      - `current_value` (text)
      - `new_value` (text)
      - `reason` (text)
      - `status` (text) - 'pending', 'approved', 'rejected'
      - `created_at` (timestamp)
      - `processed_at` (timestamp)
      - `processed_by` (uuid, FK a profiles)

  2. Security
    - Enable RLS en todas las tablas
    - Políticas apropiadas para usuarios y admins
*/

-- Crear tabla de perfiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  phone text,
  coins integer DEFAULT 0,
  free_post_used boolean DEFAULT false,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Crear tabla de publicaciones
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  media_urls text[] DEFAULT '{}',
  contact_number text NOT NULL,
  is_featured boolean DEFAULT false,
  is_active boolean DEFAULT true,
  removal_reason text,
  created_at timestamptz DEFAULT now(),
  featured_until timestamptz
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Políticas para posts
CREATE POLICY "Anyone can view active posts"
  ON posts FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Users can view own posts"
  ON posts FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create own posts"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can update any post"
  ON posts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can delete any post"
  ON posts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Crear tabla de transacciones de coins
CREATE TABLE IF NOT EXISTS coin_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  type text NOT NULL CHECK (type IN ('purchase', 'spent', 'admin_grant')),
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE coin_transactions ENABLE ROW LEVEL SECURITY;

-- Políticas para coin_transactions
CREATE POLICY "Users can view own transactions"
  ON coin_transactions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all transactions"
  ON coin_transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "System can insert transactions"
  ON coin_transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Crear tabla de pagos
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  coins integer NOT NULL,
  payment_method text NOT NULL,
  payment_reference text NOT NULL,
  payment_proof_url text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason text,
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  processed_by uuid REFERENCES profiles(id)
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Políticas para payments
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all payments"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "Users can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can update payments"
  ON payments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Crear tabla de configuración de admin
CREATE TABLE IF NOT EXISTS admin_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb NOT NULL,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES profiles(id)
);

ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- Políticas para admin_settings
CREATE POLICY "Anyone can view settings"
  ON admin_settings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert settings"
  ON admin_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update settings"
  ON admin_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Crear tabla de solicitudes de cambios
CREATE TABLE IF NOT EXISTS change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  request_type text NOT NULL CHECK (request_type IN ('password', 'email')),
  current_value text,
  new_value text NOT NULL,
  reason text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  processed_by uuid REFERENCES profiles(id)
);

ALTER TABLE change_requests ENABLE ROW LEVEL SECURITY;

-- Políticas para change_requests
CREATE POLICY "Users can view own requests"
  ON change_requests FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all requests"
  ON change_requests FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

CREATE POLICY "Users can create requests"
  ON change_requests FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can update requests"
  ON change_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Crear índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_posts_featured ON posts(is_featured, featured_until) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_change_requests_status ON change_requests(status);

-- Función para crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, is_admin)
  VALUES (
    new.id,
    new.email,
    new.email IN ('minelmatrix.network@gmail.com', 'akilezfashion@gmail.com')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para crear perfil automáticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
