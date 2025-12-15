/*
  # Agregar Índice de Email en Profiles

  1. Índices
    - Crear índice en email para búsquedas rápidas durante login
    - Esto mejora la performance cuando se busca usuarios por email o username
  
  2. Notas
    - El índice ayuda a acelerar la función find_user_by_username_or_email
    - Mejora el tiempo de carga del perfil durante login
*/

-- Crear índice en email para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
