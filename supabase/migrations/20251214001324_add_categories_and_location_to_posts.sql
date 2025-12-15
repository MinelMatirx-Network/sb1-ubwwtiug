/*
  # Agregar Categorías y Ubicación a Posts

  1. Cambios en la tabla `posts`
    - Agregar columna `category` para la categoría sexual del anuncio
      - Valores: 'heterosexual', 'gay', 'lesbiana', 'trans', 'bisexual'
    - Agregar columna `location` para el departamento de Bolivia
      - Valores: 'la_paz', 'santa_cruz', 'cochabamba', 'oruro', 'potosi', 'chuquisaca', 'tarija', 'beni', 'pando'
  
  2. Índices
    - Crear índices para mejorar las consultas con filtros
  
  3. Notas
    - Las publicaciones existentes tendrán valores NULL en estas columnas
    - Se pueden filtrar por categoría y ubicación
*/

-- Agregar columna de categoría
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'category'
  ) THEN
    ALTER TABLE posts ADD COLUMN category text CHECK (category IN ('heterosexual', 'gay', 'lesbiana', 'trans', 'bisexual'));
  END IF;
END $$;

-- Agregar columna de ubicación
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'posts' AND column_name = 'location'
  ) THEN
    ALTER TABLE posts ADD COLUMN location text CHECK (location IN ('la_paz', 'santa_cruz', 'cochabamba', 'oruro', 'potosi', 'chuquisaca', 'tarija', 'beni', 'pando'));
  END IF;
END $$;

-- Crear índices para mejorar rendimiento de filtros
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_posts_location ON posts(location) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_posts_category_location ON posts(category, location) WHERE is_active = true;