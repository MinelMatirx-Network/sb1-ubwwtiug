/*
  # Optimizar Queries de Perfiles

  1. Índices Adicionales
    - Índice compuesto en (id, vip_tier) para búsquedas más rápidas
    - Índice en daily_posts_count para reportes
    - Índice en is_admin para verificaciones de permisos
    - Índice en created_at para ordenamientos
  
  2. Beneficios
    - Reduce el tiempo de carga del perfil
    - Acelera las verificaciones de permisos
    - Mejora el rendimiento de queries de administración
*/

-- Índice compuesto para consultas frecuentes de perfil
CREATE INDEX IF NOT EXISTS idx_profiles_id_vip ON profiles(id, vip_tier);

-- Índice para verificaciones de admin
CREATE INDEX IF NOT EXISTS idx_profiles_is_admin ON profiles(is_admin) WHERE is_admin = true;

-- Índice para consultas de posts diarios
CREATE INDEX IF NOT EXISTS idx_profiles_daily_posts ON profiles(daily_posts_count) WHERE daily_posts_count > 0;

-- Índice para ordenamiento por fecha de creación
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at);

-- Optimizar la query de coins
CREATE INDEX IF NOT EXISTS idx_profiles_coins ON profiles(coins) WHERE coins > 0;
