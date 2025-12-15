/*
  # Optimizar Queries de Posts

  1. Índices Adicionales
    - Índice compuesto en (user_id, created_at) para lista de posts por usuario
    - Índice en (category, location) para filtros
    - Índice en is_active para queries de posts activos
    - Índice en deleted_at para posts eliminados
  
  2. Beneficios
    - Acelera la carga de posts en el feed
    - Mejora las búsquedas por categoría y ubicación
    - Optimiza la carga del perfil de usuario con sus posts
*/

-- Índice compuesto para posts de usuario ordenados por fecha
CREATE INDEX IF NOT EXISTS idx_posts_user_created ON posts(user_id, created_at DESC);

-- Índice para filtros de categoría y ubicación
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category) WHERE category IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_location ON posts(location) WHERE location IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_posts_category_location ON posts(category, location) WHERE category IS NOT NULL AND location IS NOT NULL;

-- Índice para posts activos
CREATE INDEX IF NOT EXISTS idx_posts_is_active ON posts(is_active, created_at DESC) WHERE is_active = true;

-- Índice para posts destacados (featured)
CREATE INDEX IF NOT EXISTS idx_posts_featured ON posts(is_featured, created_at DESC) WHERE is_featured = true;

-- Índice para posts eliminados
CREATE INDEX IF NOT EXISTS idx_posts_deleted ON posts(deleted_at) WHERE deleted_at IS NOT NULL;
