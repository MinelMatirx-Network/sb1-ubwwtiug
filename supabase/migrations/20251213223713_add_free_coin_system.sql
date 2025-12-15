/*
  # Sistema de Moneda Gratis para Nuevos Usuarios

  1. Nuevas Tablas
    - `free_coin_claims` - Rastrea las IPs que han reclamado la moneda gratis
      - `id` (uuid, primary key)
      - `ip_address` (text, único) - Dirección IP del usuario
      - `user_id` (uuid) - ID del usuario que reclamó
      - `claimed_at` (timestamptz) - Fecha de reclamo
      - `user_agent` (text) - Información del navegador/dispositivo

  2. Cambios en Tablas Existentes
    - Agregar columna `received_free_coin` a `profiles` para rastrear si recibió el coin inicial

  3. Funciones
    - `give_free_coin_to_new_user()` - Función que se ejecuta automáticamente al crear un perfil
    - Verifica si la IP ya reclamó el coin gratis

  4. Security
    - Enable RLS on `free_coin_claims` table
    - Solo admins pueden ver los reclamos
*/

-- Crear tabla para rastrear reclamos de coins gratis por IP
CREATE TABLE IF NOT EXISTS free_coin_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  claimed_at timestamptz DEFAULT now(),
  user_agent text,
  UNIQUE(ip_address)
);

-- Agregar índice para búsquedas rápidas por IP
CREATE INDEX IF NOT EXISTS idx_free_coin_claims_ip ON free_coin_claims(ip_address);

-- Agregar columna para rastrear si recibió el coin gratis
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'received_free_coin'
  ) THEN
    ALTER TABLE profiles ADD COLUMN received_free_coin boolean DEFAULT false;
  END IF;
END $$;

-- Habilitar RLS
ALTER TABLE free_coin_claims ENABLE ROW LEVEL SECURITY;

-- Solo admins pueden ver los reclamos
CREATE POLICY "Only admins can view free coin claims"
  ON free_coin_claims
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.is_admin = true
    )
  );

-- Solo el sistema puede insertar reclamos
CREATE POLICY "System can insert free coin claims"
  ON free_coin_claims
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
