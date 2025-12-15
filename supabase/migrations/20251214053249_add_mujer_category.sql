/*
  # Agregar categoría "mujer" a posts

  1. Cambios en la tabla `posts`
    - Actualizar el CHECK constraint de la columna `category` para incluir 'mujer'
    - Categorías disponibles: 'heterosexual', 'gay', 'lesbiana', 'trans', 'bisexual', 'mujer'

  2. Notas
    - Se elimina el constraint anterior y se crea uno nuevo con la categoría adicional
    - Las publicaciones existentes no se ven afectadas
*/

-- Eliminar el constraint anterior si existe
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.constraint_column_usage
    WHERE table_name = 'posts' AND column_name = 'category'
  ) THEN
    ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_category_check;
  END IF;
END $$;

-- Agregar nuevo constraint con 'mujer' incluida
ALTER TABLE posts ADD CONSTRAINT posts_category_check 
  CHECK (category IN ('heterosexual', 'gay', 'lesbiana', 'trans', 'bisexual', 'mujer'));