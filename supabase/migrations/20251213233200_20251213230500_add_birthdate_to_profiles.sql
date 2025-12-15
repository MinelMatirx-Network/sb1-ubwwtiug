/*
  # Agregar Fecha de Nacimiento al Perfil

  1. Modificaciones a la tabla profiles
    - `birth_date` (date) - Fecha de nacimiento del usuario

  2. Notas
    - Campo opcional para que los usuarios puedan agregar su fecha de nacimiento
    - Útil para verificación de edad y estadísticas
*/

-- Agregar columna de fecha de nacimiento
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'birth_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN birth_date date;
  END IF;
END $$;

-- Crear índice para consultas por edad
CREATE INDEX IF NOT EXISTS idx_profiles_birth_date ON profiles(birth_date) WHERE birth_date IS NOT NULL;
